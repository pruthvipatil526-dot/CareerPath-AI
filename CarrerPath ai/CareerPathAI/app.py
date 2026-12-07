from pathlib import Path
import os
import re

from flask import Flask, redirect, render_template, request, jsonify, session
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv

from db import get_db
from interview_evaluator import evaluate_answer
from interview_questions import INTERVIEW_QUESTIONS

from career_recommendation import (
    recommend_careers,
    analyze_skill_gap,
    generate_skill_improvement_plan
)
from career_details import CAREER_DETAILS

# ==========================================
# TOPIC-WISE INTERVIEW PRACTICE MAPPING
# ==========================================

QUESTION_TOPICS = {

    "python_001": "Python Fundamentals",
    "python_002": "Lists and Data Structures",
    "python_int_001": "Lists and Tuples",
    "python_int_002": "Exception Handling",
    "python_adv_001": "Decorators",
    "python_adv_002": "Shallow and Deep Copy",
    "python_adv_003": "Generators",
    "python_adv_004": "Global Interpreter Lock",
    "python_adv_005": "Context Managers",

    "java_001": "Java Fundamentals",
    "java_002": "Classes and Objects",
    "java_int_001": "Inheritance",
    "java_int_002": "Abstract Classes and Interfaces",
    "java_adv_001": "Method Overloading and Overriding",
    "java_adv_002": "Collections Framework",
    "java_adv_003": "OOP Principles",
    "java_adv_004": "Multithreading",
    "java_adv_005": "Exception Handling",

    "sql_001": "SQL Fundamentals",
    "sql_002": "DELETE and DROP",
    "sql_int_001": "SQL Joins",
    "sql_int_002": "GROUP BY and Aggregate Functions",
    "sql_adv_001": "Common Table Expressions",
    "sql_adv_002": "Database Indexes",
    "sql_adv_003": "Window Functions",
    "sql_adv_004": "Transactions and ACID",
    "sql_adv_005": "Duplicate Records",

    "dbms_001": "DBMS Fundamentals",
    "dbms_002": "Primary Keys",
    "dbms_int_001": "Database Normalization",
    "dbms_int_002": "Primary and Foreign Keys",
    "dbms_adv_001": "Normal Forms",
    "dbms_adv_002": "Database Deadlocks",
    "dbms_adv_003": "Transaction Serializability",
    "dbms_adv_004": "Database Partitioning",
    "dbms_adv_005": "Database Indexing",

    "dsa_001": "Data Structures Fundamentals",
    "dsa_002": "Arrays",
    "dsa_int_001": "Binary Search",
    "dsa_int_002": "Stacks and Queues",
    "dsa_adv_001": "Merge Sort",
    "dsa_adv_002": "Hash Tables",
    "dsa_adv_003": "Graph Traversal",
    "dsa_adv_004": "Dynamic Programming",
    "dsa_adv_005": "Trees and AVL Trees",

    "network_001": "Network Fundamentals",
    "network_002": "IP Addressing",
    "network_int_001": "TCP and UDP",
    "network_int_002": "HTTP and HTTPS",
    "network_adv_001": "TCP Handshake",
    "network_adv_002": "IPv4 and IPv6",
    "network_adv_003": "DNS Resolution",
    "network_adv_004": "Routers, Switches and Hubs",
    "network_adv_005": "Virtual Private Networks"
}
# =====================================
# PROJECT CONFIGURATION
# =====================================

BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(
    Path(__file__).resolve().parent / ".env",
    override=True
)


# =====================================
# FLASK APPLICATION CONFIGURATION
# =====================================

app = Flask(
    __name__,
    template_folder=str(BASE_DIR / "templates"),
    static_folder=str(BASE_DIR / "static")
)

app.secret_key = os.getenv("FLASK_SECRET_KEY")

if not app.secret_key:
    raise RuntimeError("FLASK_SECRET_KEY is missing from .env")

app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax"
)


# =====================================
# BACKEND AND DATABASE CONNECTION TEST
# =====================================

@app.route("/api/test", methods=["GET"])
def test_backend():

    connection = None
    cursor = None

    try:
        # Connect to MySQL
        connection = get_db()
        cursor = connection.cursor()

        # Verify database connection
        cursor.execute("SELECT 1")
        cursor.fetchone()

        return jsonify({
            "status": "success",
            "success": True,
            "message": "Flask and MySQL connected successfully!"
        }), 200

    except Exception:
        app.logger.exception("BACKEND CONNECTION TEST ERROR")

        return jsonify({
            "status": "error",
            "success": False,
            "message": "Backend or database connection failed."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()

# =====================================
# HOMEPAGE
# =====================================

@app.route("/")
def home():
    return render_template("index.html")


# =====================================
# INTERVIEW PREPARATION PAGE
# =====================================

@app.route("/interview")
def interview_page():

    if "student_id" not in session:
        return redirect("/")

    return render_template("interview.html")

# =====================================
# STUDENT REGISTRATION
# =====================================

@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json(silent=True) or {}

    name = data.get("name", "")
    email = data.get("email", "")
    password = data.get("password", "")

    if not all(
        isinstance(value, str)
        for value in [name, email, password]
    ):
        return jsonify({
            "error": "Invalid registration details."
        }), 400

    name = name.strip()
    email = email.strip().lower()

    if not name or not email or not password:
        return jsonify({
            "error": "All fields are required."
        }), 400

    if len(password) < 8:
        return jsonify({
            "error": "Password must contain at least 8 characters."
        }), 400

    password_hash = generate_password_hash(password)

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO students (name, email, password_hash)
            VALUES (%s, %s, %s)
            """,
            (name, email, password_hash)
        )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Registration successful! Please log in."
        }), 201

    except Exception as error:

        if connection:
            connection.rollback()

        print("REGISTRATION ERROR:", error)

        if getattr(error, "errno", None) == 1062:
            return jsonify({
                "error": "This email is already registered."
            }), 409

        return jsonify({
            "error": "Registration failed. Please try again."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =====================================
# STUDENT LOGIN
# =====================================

@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json(silent=True) or {}

    email = data.get("email", "")
    password = data.get("password", "")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({
            "error": "Invalid login details."
        }), 400

    email = email.strip().lower()

    if not email or not password:
        return jsonify({
            "error": "Email and password are required."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT id, name, email, password_hash
            FROM students
            WHERE email = %s
            """,
            (email,)
        )

        student = cursor.fetchone()

        if not student or not student["password_hash"]:
            return jsonify({
                "error": "Invalid email or password."
            }), 401

        if not check_password_hash(
            student["password_hash"],
            password
        ):
            return jsonify({
                "error": "Invalid email or password."
            }), 401

        session.clear()
        session["student_id"] = student["id"]

        return jsonify({
            "status": "success",
            "message": "Login successful!",
            "student": {
                "id": student["id"],
                "name": student["name"],
                "email": student["email"]
            }
        })

    except Exception as error:
        print("LOGIN ERROR:", error)

        return jsonify({
            "error": "Login failed. Please try again."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =====================================
# GET LOGGED-IN STUDENT
# =====================================

@app.route("/api/me")
def current_student():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "error": "Please log in first."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT id, name, email
            FROM students
            WHERE id = %s
            """,
            (student_id,)
        )

        student = cursor.fetchone()

        if not student:
            session.clear()

            return jsonify({
                "error": "Student not found."
            }), 404

        return jsonify({
            "status": "success",
            "student": student
        })

    except Exception as error:
        print("CURRENT STUDENT ERROR:", error)

        return jsonify({
            "error": "Could not load student details."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =====================================
# SUBMIT SKILLS ASSESSMENT
# =====================================

@app.route("/api/assessment", methods=["POST"])
def submit_assessment():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "error": "Please log in before submitting your assessment."
        }), 401

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Invalid assessment data."
        }), 400

    correct_answers = {
        "q1": "b",
        "q2": "a",
        "q3": "b",
        "q4": "b"
    }

    score = 0

    for question, correct_answer in correct_answers.items():

        answer = data.get(question)

        if answer not in ["a", "b", "c"]:
            return jsonify({
                "error": f"Please answer {question.upper()}."
            }), 400

        if answer == correct_answer:
            score += 1

    rating_fields = [
        "python_rating",
        "java_rating",
        "html_css_rating",
        "javascript_rating",
        "sql_rating",
        "problem_solving_rating"
    ]

    ratings = {}

    for field in rating_fields:

        value = data.get(field)

        if (
            not isinstance(value, int)
            or isinstance(value, bool)
            or value < 1
            or value > 5
        ):
            return jsonify({
                "error": f"Invalid rating for {field}. Select 1 to 5."
            }), 400

        ratings[field] = value

    career_interest = data.get("career_interest")

    allowed_careers = [
        "Software Developer",
        "AI Engineer",
        "Data Analyst",
        "Web Developer"
    ]

    if career_interest not in allowed_careers:
        return jsonify({
            "error": "Please select a valid career interest."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO skill_assessments (
                student_id,
                mcq_score,
                mcq_total,
                python_rating,
                java_rating,
                html_css_rating,
                javascript_rating,
                sql_rating,
                problem_solving_rating,
                career_interest
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                student_id,
                score,
                4,
                ratings["python_rating"],
                ratings["java_rating"],
                ratings["html_css_rating"],
                ratings["javascript_rating"],
                ratings["sql_rating"],
                ratings["problem_solving_rating"],
                career_interest
            )
        )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Assessment saved successfully!",
            "score": score,
            "total": 4,
            "career_interest": career_interest
        }), 201

    except Exception as error:

        if connection:
            connection.rollback()

        print("ASSESSMENT ERROR:", error)

        return jsonify({
            "error": "Could not save your assessment. Please try again."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =====================================
# GET LATEST ASSESSMENT RESULTS
# =====================================

@app.route("/api/assessment/latest")
def latest_assessment():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "error": "Please log in first."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                mcq_score,
                mcq_total,
                python_rating,
                java_rating,
                html_css_rating,
                javascript_rating,
                sql_rating,
                problem_solving_rating,
                career_interest,
                created_at
            FROM skill_assessments
            WHERE student_id = %s
            ORDER BY id DESC
            LIMIT 1
            """,
            (student_id,)
        )

        result = cursor.fetchone()

        if not result:
            return jsonify({
                "status": "empty",
                "message": "You have not submitted an assessment yet."
            })

        if result["created_at"]:
            result["created_at"] = result["created_at"].strftime(
                "%Y-%m-%d %H:%M:%S"
            )

        return jsonify({
            "status": "success",
            "assessment": result
        })

    except Exception as error:
        print("ASSESSMENT RESULTS ERROR:", error)

        return jsonify({
            "error": "Could not load assessment results."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =====================================
# AUTOMATIC CAREER RECOMMENDATIONS
# =====================================

@app.route("/api/career-recommendations", methods=["GET"])
def career_recommendations():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                python_rating,
                java_rating,
                html_css_rating,
                javascript_rating,
                sql_rating,
                problem_solving_rating,
                career_interest
            FROM skill_assessments
            WHERE student_id = %s
            ORDER BY id DESC
            LIMIT 1
            """,
            (student_id,)
        )

        assessment = cursor.fetchone()

        if not assessment:
            return jsonify({
                "status": "empty",
                "message": "Complete your assessment first."
            })

        recommendations = recommend_careers(assessment)

        return jsonify({
            "status": "success",
            "recommendations": recommendations
        })

    except Exception as error:
        print("CAREER RECOMMENDATION ERROR:", error)

        return jsonify({
            "status": "error",
            "message": "Could not generate career recommendations."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =====================================
# SKILL GAP ANALYSIS
# =====================================

@app.route("/api/skill-gap", methods=["GET"])
def skill_gap_analysis():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    career_name = request.args.get("career")

    if not career_name:
        return jsonify({
            "status": "error",
            "message": "Please provide a career name."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                python_rating,
                java_rating,
                html_css_rating,
                javascript_rating,
                sql_rating,
                problem_solving_rating
            FROM skill_assessments
            WHERE student_id = %s
            ORDER BY id DESC
            LIMIT 1
            """,
            (student_id,)
        )

        assessment = cursor.fetchone()

        if not assessment:
            return jsonify({
                "status": "empty",
                "message": "Complete your assessment first."
            })

        analysis = analyze_skill_gap(
            assessment,
            career_name
        )

        
       

        if analysis is None:
            return jsonify({
                "status": "error",
                "message": "Career not found."
            }), 404

        return jsonify({
            "status": "success",
            "analysis": analysis
        })

    except Exception as error:
        print("SKILL GAP ANALYSIS ERROR:", error)

        return jsonify({
            "status": "error",
            "message": "Could not analyze skill gaps."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()

# =====================================
# PERSONALIZED SKILL IMPROVEMENT PLAN
# =====================================

@app.route("/api/skill-improvement-plan", methods=["GET"])
def skill_improvement_plan():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    career_name = request.args.get("career", "").strip()

    if not career_name:
        return jsonify({
            "status": "error",
            "message": "Please select a career."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                python_rating,
                java_rating,
                html_css_rating,
                javascript_rating,
                sql_rating,
                problem_solving_rating
            FROM skill_assessments
            WHERE student_id = %s
            ORDER BY id DESC
            LIMIT 1
            """,
            (student_id,)
        )

        assessment = cursor.fetchone()

        if not assessment:
            return jsonify({
                "status": "empty",
                "message": "Complete your assessment first."
            })

        plan = generate_skill_improvement_plan(
            assessment,
            career_name
        )

        if plan is None:
            return jsonify({
                "status": "error",
                "message": "Career not found."
            }), 404

        return jsonify({
            "status": "success",
            "career": career_name,
            "plan": plan
        })

    except Exception:
        app.logger.exception("SKILL IMPROVEMENT PLAN ERROR")

        return jsonify({
            "status": "error",
            "message": "Could not generate the skill improvement plan."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()
# =====================================
# GET CAREER DETAILS
# =====================================

@app.route("/api/career-details/<path:career_name>", methods=["GET"])
def get_career_details(career_name):

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    career = CAREER_DETAILS.get(career_name)

    if career is None:
        return jsonify({
            "status": "error",
            "message": "Career not found."
        }), 404

    return jsonify({
        "status": "success",
        "career_name": career_name,
        "career": career
    })


# =====================================
# GET CAREER ROADMAP PROGRESS
# =====================================

@app.route("/api/career-progress", methods=["GET"])
def get_career_progress():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    career_name = request.args.get("career")

    if not career_name or career_name not in CAREER_DETAILS:
        return jsonify({
            "status": "error",
            "message": "Please provide a valid career name."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT roadmap_step, is_completed
            FROM career_progress
            WHERE student_id = %s
            AND career_name = %s
            """,
            (student_id, career_name)
        )

        progress = cursor.fetchall()

        return jsonify({
            "status": "success",
            "progress": progress
        })

    except Exception as error:
        print("GET CAREER PROGRESS ERROR:", error)

        return jsonify({
            "status": "error",
            "message": "Could not load career progress."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =====================================
# UPDATE CAREER ROADMAP PROGRESS
# =====================================

@app.route("/api/career-progress", methods=["POST"])
def update_career_progress():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Invalid request data."
        }), 400

    career_name = data.get("career_name")
    roadmap_step = data.get("roadmap_step")
    is_completed = data.get("is_completed")

    if (
        not isinstance(career_name, str)
        or not isinstance(roadmap_step, str)
        or not isinstance(is_completed, bool)
    ):
        return jsonify({
            "status": "error",
            "message": "Invalid progress information."
        }), 400

    if career_name not in CAREER_DETAILS:
        return jsonify({
            "status": "error",
            "message": "Career not found."
        }), 404

    if roadmap_step not in CAREER_DETAILS[career_name]["roadmap"]:
        return jsonify({
            "status": "error",
            "message": "Invalid roadmap step."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO career_progress (
                student_id,
                career_name,
                roadmap_step,
                is_completed
            )
            VALUES (%s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                is_completed = VALUES(is_completed)
            """,
            (
                student_id,
                career_name,
                roadmap_step,
                is_completed
            )
        )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Career progress updated successfully!"
        })

    except Exception as error:

        if connection:
            connection.rollback()

        print("UPDATE CAREER PROGRESS ERROR:", error)

        return jsonify({
            "status": "error",
            "message": "Could not update career progress."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =====================================
# GET PERSONALIZED SKILL PLAN PROGRESS
# =====================================

@app.route("/api/skill-plan-progress", methods=["GET"])
def get_skill_plan_progress():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    career_name = request.args.get("career", "").strip()

    if not career_name:
        return jsonify({
            "status": "error",
            "message": "Please select a career."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        # Get the student's latest assessment
        cursor.execute(
            """
            SELECT
                python_rating,
                java_rating,
                html_css_rating,
                javascript_rating,
                sql_rating,
                problem_solving_rating
            FROM skill_assessments
            WHERE student_id = %s
            ORDER BY id DESC
            LIMIT 1
            """,
            (student_id,)
        )

        assessment = cursor.fetchone()

        if not assessment:
            return jsonify({
                "status": "empty",
                "message": "Complete your assessment first."
            })

        # Generate the valid learning plan
        plan = generate_skill_improvement_plan(
            assessment,
            career_name
        )

        if plan is None:
            return jsonify({
                "status": "error",
                "message": "Career not found."
            }), 404

        # Get previously saved topic progress
        cursor.execute(
            """
            SELECT skill_name, topic_name, is_completed
            FROM skill_plan_progress
            WHERE student_id = %s
            AND career_name = %s
            """,
            (student_id, career_name)
        )

        saved_progress = cursor.fetchall()

        # Create a lookup for completed topics
        completed_topics = {
            (row["skill_name"], row["topic_name"]): bool(
                row["is_completed"]
            )
            for row in saved_progress
        }

        # Add completion status to every learning topic
        for skill in plan:

            skill_name = skill["skill"]

            skill["topics"] = [
                {
                    "topic_name": topic,
                    "is_completed": completed_topics.get(
                        (skill_name, topic),
                        False
                    )
                }
                for topic in skill["topics"]
            ]

        return jsonify({
            "status": "success",
            "career": career_name,
            "plan": plan
        })

    except Exception:
        app.logger.exception("GET SKILL PLAN PROGRESS ERROR")

        return jsonify({
            "status": "error",
            "message": "Could not load learning progress."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =====================================
# UPDATE PERSONALIZED SKILL PLAN PROGRESS
# =====================================

@app.route("/api/skill-plan-progress", methods=["POST"])
def update_skill_plan_progress():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Invalid request data."
        }), 400

    career_name = data.get("career_name")
    skill_name = data.get("skill_name")
    topic_name = data.get("topic_name")
    is_completed = data.get("is_completed")

    if not all(
        isinstance(value, str) and value.strip()
        for value in [career_name, skill_name, topic_name]
    ):
        return jsonify({
            "status": "error",
            "message": "Career, skill and topic are required."
        }), 400

    if not isinstance(is_completed, bool):
        return jsonify({
            "status": "error",
            "message": "Completion status must be true or false."
        }), 400

    career_name = career_name.strip()
    skill_name = skill_name.strip()
    topic_name = topic_name.strip()

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        # Get the latest assessment
        cursor.execute(
            """
            SELECT
                python_rating,
                java_rating,
                html_css_rating,
                javascript_rating,
                sql_rating,
                problem_solving_rating
            FROM skill_assessments
            WHERE student_id = %s
            ORDER BY id DESC
            LIMIT 1
            """,
            (student_id,)
        )

        assessment = cursor.fetchone()

        if not assessment:
            return jsonify({
                "status": "empty",
                "message": "Complete your assessment first."
            }), 400

        # Verify that the career and topic belong to the generated plan
        plan = generate_skill_improvement_plan(
            assessment,
            career_name
        )

        if plan is None:
            return jsonify({
                "status": "error",
                "message": "Career not found."
            }), 404

        valid_topic = any(
            skill["skill"] == skill_name
            and topic_name in skill["topics"]
            for skill in plan
        )

        if not valid_topic:
            return jsonify({
                "status": "error",
                "message": "Invalid skill or learning topic."
            }), 400

        # Save or update progress
        cursor.execute(
            """
            INSERT INTO skill_plan_progress (
                student_id,
                career_name,
                skill_name,
                topic_name,
                is_completed
            )
            VALUES (%s, %s, %s, %s, %s)

            ON DUPLICATE KEY UPDATE
                is_completed = %s
            """,
            (
                student_id,
                career_name,
                skill_name,
                topic_name,
                is_completed,
                is_completed
            )
        )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Learning progress saved successfully!",
            "career": career_name,
            "skill": skill_name,
            "topic": topic_name,
            "is_completed": is_completed
        })

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("UPDATE SKILL PLAN PROGRESS ERROR")

        return jsonify({
            "status": "error",
            "message": "Could not save learning progress."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =====================================
# CAREER LEARNING PROGRESS DASHBOARD
# =====================================

@app.route("/api/learning-dashboard", methods=["GET"])
def learning_dashboard():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    career_name = request.args.get("career", "").strip()

    if not career_name:
        return jsonify({
            "status": "error",
            "message": "Please select a career."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                python_rating,
                java_rating,
                html_css_rating,
                javascript_rating,
                sql_rating,
                problem_solving_rating
            FROM skill_assessments
            WHERE student_id = %s
            ORDER BY id DESC
            LIMIT 1
            """,
            (student_id,)
        )

        assessment = cursor.fetchone()

        if not assessment:
            return jsonify({
                "status": "empty",
                "message": "Complete your assessment first."
            })

        plan = generate_skill_improvement_plan(
            assessment,
            career_name
        )

        if plan is None:
            return jsonify({
                "status": "error",
                "message": "Career not found."
            }), 404

        cursor.execute(
            """
            SELECT skill_name, topic_name, is_completed
            FROM skill_plan_progress
            WHERE student_id = %s
            AND career_name = %s
            """,
            (student_id, career_name)
        )

        saved_progress = cursor.fetchall()

        completed_topics = {
            (row["skill_name"], row["topic_name"]): bool(
                row["is_completed"]
            )
            for row in saved_progress
        }

        skill_progress = []

        total_topics = 0
        completed_count = 0

        for skill in plan:

            skill_name = skill["skill"]
            topics = skill["topics"]

            skill_total = len(topics)
            skill_completed = 0

            for topic in topics:

                is_completed = completed_topics.get(
                    (skill_name, topic),
                    False
                )

                if is_completed:
                    skill_completed += 1

            total_topics += skill_total
            completed_count += skill_completed

            percentage = (
                round((skill_completed / skill_total) * 100)
                if skill_total > 0 else 0
            )

            skill_progress.append({
                "skill_name": skill_name,
                "total_topics": skill_total,
                "completed_topics": skill_completed,
                "remaining_topics": skill_total - skill_completed,
                "percentage": percentage
            })

        remaining_count = total_topics - completed_count

        overall_percentage = (
            round((completed_count / total_topics) * 100)
            if total_topics > 0 else 0
        )

        return jsonify({
            "status": "success",
            "career": career_name,
            "summary": {
                "total_topics": total_topics,
                "completed_topics": completed_count,
                "remaining_topics": remaining_count,
                "overall_percentage": overall_percentage
            },
            "skills": skill_progress
        })

    except Exception:
        app.logger.exception("LEARNING DASHBOARD ERROR")

        return jsonify({
            "status": "error",
            "message": "Could not load learning dashboard."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()



    # ---------------------------------
    # Generate a rule-based response
    # ---------------------------------

    reply = ""
    return jsonify({
        "status": "success",
        "reply": reply
    })


    # 1. Greeting
    if (
    question in ["hi", "hello", "hey"]
    or question.startswith("good morning")
    or question.startswith("good evening")
    ):
        reply = (
            "Hello! Welcome to CareerPath AI. "
            "I can help you explore IT careers, programming skills, "
            "learning roadmaps, internships and interview preparation. "
            "What would you like to learn?"
        )

    # 2. Career recommendations
    elif any(word in question for word in [
    "recommend", "which career", "job options",
    "career options", "suitable career"
]):
        if not assessment:
            reply = (
                "Please complete your Skills Assessment first. "
                "Then I can use your results to help you explore suitable careers."
            )
        else:
            recommendations = recommend_careers(assessment)

            reply = (
                "Based on your latest assessment, your selected career interest is "
                f"{assessment['career_interest']}.\n\n"
                "Here are the results from your career recommendation system:\n\n"
                f"{format_chat_result(recommendations)}"
            )

    # 3. Personalized learning roadmap
    elif any(word in question for word in [
        "roadmap", "learning plan", "study plan",
        "improvement plan", "what should i learn"
    ]):
        if not assessment:
            reply = (
                "Please complete your Skills Assessment first "
                "so I can prepare a learning plan."
            )
        else:
            career_name = assessment["career_interest"]

            plan = generate_skill_improvement_plan(
                assessment,
                career_name
            )

            if not plan:
                reply = "I could not generate your learning plan."
            else:
                reply = (
                    f"Your learning plan for {career_name}:\n\n"
                )

                for skill in plan:
                    reply += f"Skill: {skill['skill']}\n"

                    for topic in skill["topics"]:
                        reply += f"  - {topic}\n"

                    reply += "\n"

    # 4. Skill gap analysis
    elif any(word in question for word in [
        "skill gap", "weak skills", "improve my skills",
        "my strengths", "my weaknesses"
    ]):
        if not assessment:
            reply = (
                "Complete your Skills Assessment first. "
                "Then I can help you understand which skills to improve."
            )
        else:
            career_name = assessment["career_interest"]

            analysis = analyze_skill_gap(
                assessment,
                career_name
            )

            if analysis is None:
                reply = (
                    "I could not find a skill-gap analysis "
                    "for this career."
                )
            else:
                reply = (
                    f"Your skill gap analysis for {career_name}:\n\n"
                    f"{format_chat_result(analysis)}"
                )
    # 5. Python
    elif "python" in question:
        reply = (
            "Python is a beginner-friendly programming language "
            "used in AI, machine learning, automation and web development.\n\n"
            "Start learning these topics:\n"
            "1. Variables and data types\n"
            "2. If/else conditions\n"
            "3. Loops\n"
            "4. Functions\n"
            "5. Lists and dictionaries\n"
            "6. Object-oriented programming\n"
            "7. NumPy and Pandas"
        )

    # 6. Web development
    elif any(word in question for word in [
        "web development", "website", "frontend", "backend"
    ]):
        reply = (
            "To learn web development, follow this order:\n\n"
            "1. HTML - webpage structure\n"
            "2. CSS - webpage design\n"
            "3. JavaScript - webpage functionality\n"
            "4. Python Flask - backend development\n"
            "5. MySQL - database management\n"
            "6. Build and test a complete web project"
        )

    # 7. Artificial intelligence
    elif any(word in question for word in [
        "artificial intelligence", "machine learning",
        "ai engineer", "machine learning engineer"
    ]):
        reply = (
            "To begin learning AI, follow this path:\n\n"
            "1. Learn Python basics\n"
            "2. Study NumPy and Pandas\n"
            "3. Learn basic mathematics and statistics\n"
            "4. Understand machine learning concepts\n"
            "5. Practise with small datasets\n"
            "6. Build beginner-friendly AI projects"
        )

    # 8. Data analytics
    elif any(word in question for word in [
        "data analyst", "data analytics", "data analysis"
    ]):
        reply = (
            "To become a Data Analyst, start with:\n\n"
            "1. Excel\n"
            "2. SQL\n"
            "3. Python\n"
            "4. Pandas and NumPy\n"
            "5. Data visualization\n"
            "6. Power BI\n"
            "7. Practical data analysis projects"
        )

    # 9. Interview preparation
    elif any(word in question for word in [
        "interview", "interview questions", "placement"
    ]):
        reply = (
            "For beginner IT interview preparation, practise:\n\n"
            "1. Python or Java fundamentals\n"
            "2. Data structures and algorithms\n"
            "3. SQL and DBMS\n"
            "4. OOP concepts\n"
            "5. Computer networks\n"
            "6. Operating systems\n"
            "7. Explaining your projects clearly"
        )

    # 10. Internship preparation
    elif "internship" in question:
        reply = (
            "To prepare for a beginner IT internship:\n\n"
            "1. Strengthen Python fundamentals\n"
            "2. Learn SQL\n"
            "3. Practise problem-solving\n"
            "4. Build two or three projects\n"
            "5. Learn Git and GitHub\n"
            "6. Prepare your resume\n"
            "7. Practise explaining your projects"
        )

    # 11. Skills assessment
    elif any(word in question for word in [
        "assessment", "my score", "my skills"
    ]):
        if assessment:
            reply = (
                "Here are your latest assessment ratings "
                "(out of 5):\n\n"
                f"Python: {assessment['python_rating']}/5\n"
                f"Java: {assessment['java_rating']}/5\n"
                f"HTML/CSS: {assessment['html_css_rating']}/5\n"
                f"JavaScript: {assessment['javascript_rating']}/5\n"
                f"SQL: {assessment['sql_rating']}/5\n"
                f"Problem Solving: {assessment['problem_solving_rating']}/5\n\n"
                f"Career Interest: {assessment['career_interest']}"
            )
        else:
            reply = (
                "You have not completed your Skills Assessment yet. "
                "Complete it to receive personalized career guidance."
            )

    # 12. Help
    elif "help" in question:
        reply = (
            "You can ask me questions such as:\n\n"
            "- Recommend a career for me\n"
            "- Show my learning roadmap\n"
            "- Explain my skill gaps\n"
            "- How do I learn Python?\n"
            "- How do I become a Data Analyst?\n"
            "- How do I prepare for interviews?\n"
            "- How do I prepare for internships?"
        )

    # 13. Default response
    else:
        reply = (
            "I can help with career recommendations, Python, "
            "web development, AI, data analytics, skill improvement, "
            "learning roadmaps and interview preparation.\n\n"
            "Try asking: 'How do I learn Python?' or "
            "'Show my learning roadmap'."
        )

    return jsonify({
        "status": "success",
        "reply": reply
    })

# =====================================
# SMART FREE CAREER ASSISTANT CHATBOT
# =====================================

def format_chat_result(value):
    """Convert recommendation data into readable text."""

    if isinstance(value, dict):
        lines = []

        for key, item in value.items():
            label = str(key).replace("_", " ").title()
            lines.append(
                f"{label}: {format_chat_result(item)}"
            )

        return "\n".join(lines)

    if isinstance(value, list):
        return "\n".join(
            f"- {format_chat_result(item)}"
            for item in value
        )

    return str(value)


# Understand different ways of asking questions
def detect_chat_intent(message):

    question = message.lower().strip()

    # Remove unnecessary punctuation
    question = re.sub(r"[^\w\s]", " ", question)
    question = re.sub(r"\s+", " ", question)

    patterns = {

        "greeting": [
            r"^(hi|hello|hey|good morning|good evening|good afternoon)$",
            r"^(hi|hello|hey)\s+there$"
        ],

        "skill_gap": [
            r"\bskill gap\b",
            r"\bweak skills?\b",
            r"\bweakness(?:es)?\b",
            r"\bstrengths?\b",
            r"\bimprove my skills\b",
            r"\bskills? should i improve\b",
            r"\bwhat should i improve\b"
        ],

        "recommendation": [
            r"\brecommend\b",
            r"\bsuggest\b.*\bcareer\b",
            r"\bwhich career\b",
            r"\bcareer options\b",
            r"\bjob options\b",
            r"\bsuitable career\b",
            r"\bcareer for me\b",
            r"\bwhat career\b"
        ],

        "roadmap": [
            r"\broadmap\b",
            r"\blearning plan\b",
            r"\bstudy plan\b",
            r"\bwhat should i learn\b",
            r"\bhow should i start\b",
            r"\bsteps to become\b",
            r"\blearn step by step\b"
        ],

        "assessment": [
            r"\bassessment\b",
            r"\bmy score\b",
            r"\bmy ratings\b",
            r"\bmy skills\b",
            r"\bshow my results\b"
        ],

        "python": [
            r"\bpython\b",
            r"\blearn coding\b",
            r"\blearn programming\b",
            r"\bprogramming language\b"
        ],

        "web": [
            r"\bweb development\b",
            r"\bwebsite\b",
            r"\bfrontend\b",
            r"\bfront end\b",
            r"\bbackend\b",
            r"\bback end\b",
            r"\bhtml\b",
            r"\bcss\b",
            r"\bjavascript\b"
        ],

        "ai": [
            r"\bartificial intelligence\b",
            r"\bmachine learning\b",
            r"\bai engineer\b",
            r"\blearn ai\b",
            r"\bdeep learning\b"
        ],

        "analytics": [
            r"\bdata analyst\b",
            r"\bdata analytics\b",
            r"\bdata analysis\b",
            r"\banalyze data\b"
        ],

        "interview": [
            r"\binterview\b",
            r"\bplacement preparation\b",
            r"\btechnical questions\b",
            r"\binterview preparation\b"
        ],

        "internship": [
            r"\binternship\b",
            r"\bintern\b",
            r"\binternship preparation\b"
        ],

        "help": [
            r"\bhelp\b",
            r"\bwhat can you do\b",
            r"\bhow can you help\b"
        ]
    }

    # Check each intent pattern
    for intent, expressions in patterns.items():

        for expression in expressions:

            if re.search(expression, question):
                return intent

    return "unknown"


@app.route("/api/career-chat", methods=["POST"])
def career_chat():

    # 1. Verify login
    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    # 2. Read user message
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Invalid request."
        }), 400

    message = data.get("message", "")

    if not isinstance(message, str):
        return jsonify({
            "status": "error",
            "message": "Please enter a valid message."
        }), 400

    message = message.strip()

    if not message:
        return jsonify({
            "status": "error",
            "message": "Please enter a message."
        }), 400

    if len(message) > 1000:
        return jsonify({
            "status": "error",
            "message": "Please keep your message under 1000 characters."
        }), 400

    # 3. Identify the user's intention
    intent = detect_chat_intent(message)

    # 4. Load latest student assessment
    connection = None
    cursor = None
    assessment = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                python_rating,
                java_rating,
                html_css_rating,
                javascript_rating,
                sql_rating,
                problem_solving_rating,
                career_interest
            FROM skill_assessments
            WHERE student_id = %s
            ORDER BY id DESC
            LIMIT 1
            """,
            (student_id,)
        )

        assessment = cursor.fetchone()

    except Exception:
        app.logger.exception("CAREER CHAT DATABASE ERROR")

        return jsonify({
            "status": "error",
            "message": "Could not load your assessment."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()

    # 5. Generate the response
    try:

        # GREETING
        if intent == "greeting":

            reply = (
                "Hello! Welcome to CareerPath AI.\n\n"
                "I can help you with:\n"
                "- Career recommendations\n"
                "- Python and programming\n"
                "- AI and machine learning\n"
                "- Web development\n"
                "- Learning roadmaps\n"
                "- Skill gap analysis\n"
                "- Internship preparation\n\n"
                "What would you like to explore?"
            )

        # CAREER RECOMMENDATIONS
        elif intent == "recommendation":

            if not assessment:
                reply = (
                    "Please complete your Skills Assessment first. "
                    "Then I can help you explore suitable careers."
                )

            else:
                recommendations = recommend_careers(assessment)

                reply = (
                    "Based on your latest assessment, "
                    f"your career interest is "
                    f"{assessment['career_interest']}.\n\n"
                    "Here are your career recommendations:\n\n"
                    f"{format_chat_result(recommendations)}"
                )

        # SKILL GAP ANALYSIS
        elif intent == "skill_gap":

            if not assessment:
                reply = (
                    "Please complete your Skills Assessment first. "
                    "Then I can analyze your strengths and areas to improve."
                )

            else:
                career_name = assessment["career_interest"]

                analysis = analyze_skill_gap(
                    assessment,
                    career_name
                )

                if analysis is None:
                    reply = "I could not generate your skill gap analysis."

                else:
                    reply = (
                        f"Your skill gap analysis for {career_name}:\n\n"
                        f"{format_chat_result(analysis)}"
                    )

        # PERSONALIZED ROADMAP
        elif intent == "roadmap":

            if not assessment:
                reply = (
                    "Complete your Skills Assessment first "
                    "to receive a personalized learning roadmap."
                )

            else:
                career_name = assessment["career_interest"]

                plan = generate_skill_improvement_plan(
                    assessment,
                    career_name
                )

                if not plan:
                    reply = "I could not generate your learning plan."

                else:
                    reply = (
                        f"Your learning roadmap for {career_name}:\n\n"
                    )

                    for skill in plan:

                        reply += f"Skill: {skill['skill']}\n"

                        for topic in skill["topics"]:
                            reply += f"- {topic}\n"

                        reply += "\n"

        # ASSESSMENT RESULTS
        elif intent == "assessment":

            if not assessment:
                reply = (
                    "You have not completed your Skills Assessment yet. "
                    "Please complete it to receive personalized guidance."
                )

            else:
                reply = (
                    "Here are your latest skill ratings (out of 5):\n\n"
                    f"Python: {assessment['python_rating']}/5\n"
                    f"Java: {assessment['java_rating']}/5\n"
                    f"HTML/CSS: {assessment['html_css_rating']}/5\n"
                    f"JavaScript: {assessment['javascript_rating']}/5\n"
                    f"SQL: {assessment['sql_rating']}/5\n"
                    f"Problem Solving: "
                    f"{assessment['problem_solving_rating']}/5\n\n"
                    f"Career Interest: {assessment['career_interest']}"
                )

        # PYTHON GUIDANCE
        elif intent == "python":

            reply = (
                "Python is a beginner-friendly programming language "
                "used in automation, web development, data analysis and AI.\n\n"
                "Follow this learning order:\n\n"
                "1. Variables and data types\n"
                "2. Input and output\n"
                "3. If/else conditions\n"
                "4. Loops\n"
                "5. Functions\n"
                "6. Lists and dictionaries\n"
                "7. Object-oriented programming\n"
                "8. NumPy and Pandas\n"
                "9. Build small Python projects"
            )

        # WEB DEVELOPMENT
        elif intent == "web":

            reply = (
                "Here is a beginner web development roadmap:\n\n"
                "1. HTML - webpage structure\n"
                "2. CSS - webpage design\n"
                "3. JavaScript - webpage functionality\n"
                "4. Python Flask - backend development\n"
                "5. MySQL - database management\n"
                "6. Git and GitHub - project management\n"
                "7. Build a complete web application"
            )

        # ARTIFICIAL INTELLIGENCE
        elif intent == "ai":

            reply = (
                "Here is a beginner AI learning roadmap:\n\n"
                "1. Learn Python fundamentals\n"
                "2. Study NumPy and Pandas\n"
                "3. Learn basic mathematics and statistics\n"
                "4. Understand machine learning\n"
                "5. Learn model training and evaluation\n"
                "6. Practise with datasets\n"
                "7. Build beginner AI projects"
            )

        # DATA ANALYTICS
        elif intent == "analytics":

            reply = (
                "To become a Data Analyst, learn these skills:\n\n"
                "1. Excel\n"
                "2. SQL\n"
                "3. Python\n"
                "4. NumPy and Pandas\n"
                "5. Data visualization\n"
                "6. Power BI\n"
                "7. Build data analysis projects"
            )

        # INTERVIEW PREPARATION
        elif intent == "interview":

            reply = (
                "Prepare for IT interviews by studying:\n\n"
                "1. Python or Java fundamentals\n"
                "2. Data structures and algorithms\n"
                "3. SQL and DBMS\n"
                "4. Object-oriented programming\n"
                "5. Computer networks\n"
                "6. Operating systems\n"
                "7. Your academic and personal projects"
            )

        # INTERNSHIP PREPARATION
        elif intent == "internship":

            reply = (
                "Here is a beginner internship preparation plan:\n\n"
                "1. Strengthen Python fundamentals\n"
                "2. Learn SQL\n"
                "3. Practise problem-solving\n"
                "4. Build two or three projects\n"
                "5. Learn Git and GitHub\n"
                "6. Prepare your resume\n"
                "7. Practise explaining your projects"
            )

        # HELP
        elif intent == "help":

            reply = (
                "I can help you explore your IT career.\n\n"
                "Try asking:\n"
                "- Which career is suitable for me?\n"
                "- How can I improve my skills?\n"
                "- Show my learning roadmap.\n"
                "- How do I start learning Python?\n"
                "- How do I become a Data Analyst?\n"
                "- How should I prepare for internships?"
            )

        # UNKNOWN QUESTION
        else:

            reply = (
                "I am not sure I understood that question.\n\n"
                "You can ask me about:\n"
                "- Career recommendations\n"
                "- Python programming\n"
                "- Web development\n"
                "- Artificial intelligence\n"
                "- Data analytics\n"
                "- Skill improvement\n"
                "- Learning roadmaps\n"
                "- Interviews and internships\n\n"
                "Try asking your question in a different way."
            )

    
        # 6. Save both messages in MySQL
        save_connection = None
        save_cursor = None

        try:
            save_connection = get_db()
            save_cursor = save_connection.cursor()

            # Save the student's message
            save_cursor.execute(
                """
                INSERT INTO chat_history
                    (student_id, message, sender)
                VALUES (%s, %s, %s)
                """,
                (student_id, message, "user")
            )

            # Save the chatbot response
            save_cursor.execute(
                """
                INSERT INTO chat_history
                    (student_id, message, sender)
                VALUES (%s, %s, %s)
                """,
                (student_id, reply, "bot")
            )

            save_connection.commit()

        except Exception:
            if save_connection:
                save_connection.rollback()

            app.logger.exception("SAVE CHAT HISTORY ERROR")

            return jsonify({
                "status": "error",
                "message": "Could not save your chat history."
            }), 500

        finally:
            if save_cursor:
                save_cursor.close()

            if save_connection:
                save_connection.close()

        return jsonify({
            "status": "success",
            "reply": reply,
            "intent": intent
        })
    
    except Exception:
        app.logger.exception("CAREER CHAT RESPONSE ERROR")

        return jsonify({
            "status": "error",
            "message": "Sorry, I could not generate a response."
        }), 500


# =====================================
# GET CHAT HISTORY
# =====================================

@app.route("/api/career-chat/history", methods=["GET"])
def get_chat_history():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT id, message, sender, created_at
            FROM chat_history
            WHERE student_id = %s
            ORDER BY id DESC
            LIMIT 100
            """,
            (student_id,)
        )

        messages = cursor.fetchall()

        # Show messages in chronological order
        messages.reverse()

        for item in messages:
            if item["created_at"]:
                item["created_at"] = item["created_at"].strftime(
                    "%Y-%m-%d %H:%M:%S"
                )

        return jsonify({
            "status": "success",
            "messages": messages
        })

    except Exception:
        app.logger.exception("GET CHAT HISTORY ERROR")

        return jsonify({
            "status": "error",
            "message": "Could not load chat history."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()

# =====================================
# CLEAR CHAT HISTORY
# =====================================

@app.route("/api/career-chat/history/clear", methods=["DELETE"])
def clear_chat_history():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor()

        cursor.execute(
            """
            DELETE FROM chat_history
            WHERE student_id = %s
            """,
            (student_id,)
        )

        deleted_count = cursor.rowcount
        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Chat history cleared successfully.",
            "deleted_count": deleted_count
        })

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("CLEAR CHAT HISTORY ERROR")

        return jsonify({
            "status": "error",
            "message": "Could not clear chat history."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# =====================================
# STUDENT LOGOUT
# =====================================

@app.route("/api/logout", methods=["POST"])
def logout():

    session.clear()

    return jsonify({
        "status": "success",
        "message": "Logged out successfully."
    })

# ==========================================
# INTERVIEW PREPARATION MODULE - API ROUTES
# ==========================================


# 1. GET INTERVIEW CATEGORIES AND QUESTIONS
@app.route("/api/interview/questions", methods=["GET"])
def get_interview_questions():

    category = request.args.get("category")
    difficulty = request.args.get("difficulty", "Beginner")

    categories = list(INTERVIEW_QUESTIONS.keys())

    # Return available categories if no category is selected
    if not category:
        return jsonify({
            "success": True,
            "categories": categories,
            "difficulties": sorted({
                difficulty
                for category_questions in INTERVIEW_QUESTIONS.values()
                for difficulty in category_questions
            }),
        }), 200

    if category not in INTERVIEW_QUESTIONS:
        return jsonify({
            "success": False,
            "message": "Invalid interview category."
        }), 400

    if difficulty not in INTERVIEW_QUESTIONS[category]:
        return jsonify({
            "success": False,
            "message": "Invalid difficulty level."
        }), 400

    questions = INTERVIEW_QUESTIONS[category][difficulty]

    # Do not send expected keywords or sample answers here
    public_questions = [
        {
            "id": question["id"],
            "question": question["question"]
        }
        for question in questions
    ]

    return jsonify({
        "success": True,
        "category": category,
        "difficulty": difficulty,
        "questions": public_questions
    }), 200


# 2. START A NEW INTERVIEW
@app.route("/api/interview/start", methods=["POST"])
def start_interview():

    if "student_id" not in session:
        return jsonify({
            "success": False,
            "message": "Please login first."
        }), 401

    data = request.get_json(silent=True) or {}

    category = data.get("category")
    difficulty = data.get("difficulty", "Beginner")

    if not category or category not in INTERVIEW_QUESTIONS:
        return jsonify({
            "success": False,
            "message": "Please select a valid interview category."
        }), 400

    if difficulty not in INTERVIEW_QUESTIONS[category]:
        return jsonify({
            "success": False,
            "message": "Invalid difficulty level."
        }), 400

    questions = INTERVIEW_QUESTIONS[category][difficulty]

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor()

        total_questions = len(questions)
        max_score = total_questions * 5

        cursor.execute("""
            INSERT INTO interview_attempts
            (
                student_id,
                category,
                difficulty,
                total_questions,
                total_score,
                max_score
            )
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (
            session["student_id"],
            category,
            difficulty,
            total_questions,
            0,
            max_score
        ))

        attempt_id = cursor.lastrowid

        connection.commit()

        public_questions = [
            {
                "id": question["id"],
                "question": question["question"]
            }
            for question in questions
        ]

        return jsonify({
            "success": True,
            "message": "Interview started successfully.",
            "attempt_id": attempt_id,
            "category": category,
            "difficulty": difficulty,
            "total_questions": total_questions,
            "max_score": max_score,
            "questions": public_questions
        }), 201

    except Exception as error:
        if connection:
            connection.rollback()

        print("Start interview error:", error)

        return jsonify({
            "success": False,
            "message": "Unable to start the interview."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# 3. SUBMIT AND EVALUATE AN ANSWER
@app.route("/api/interview/answer", methods=["POST"])
def submit_interview_answer():

    if "student_id" not in session:
        return jsonify({
            "success": False,
            "message": "Please login first."
        }), 401

    data = request.get_json(silent=True) or {}

    attempt_id = data.get("attempt_id")
    question_id = data.get("question_id")
    answer = data.get("answer")

    if (
        isinstance(attempt_id, bool)
        or not isinstance(attempt_id, int)
        or attempt_id <= 0
    ):
        return jsonify({
            "success": False,
            "message": "Invalid interview attempt."
        }), 400

    if not isinstance(question_id, str) or not question_id.strip():
        return jsonify({
            "success": False,
            "message": "Invalid question."
        }), 400

    if not isinstance(answer, str) or not answer.strip():
        return jsonify({
            "success": False,
            "message": "Please enter your answer."
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        # Check whether this interview belongs to the logged-in student
        cursor.execute("""
            SELECT *
            FROM interview_attempts
            WHERE id = %s AND student_id = %s
        """, (
            attempt_id,
            session["student_id"]
        ))

        attempt = cursor.fetchone()

        if not attempt:
            return jsonify({
                "success": False,
                "message": "Interview attempt not found."
            }), 404

        category = attempt["category"]
        difficulty = attempt["difficulty"]

        # Find the requested question
        category_questions = INTERVIEW_QUESTIONS.get(category, {})
        questions = category_questions.get(difficulty, [])

        selected_question = next(
            (
                question for question in questions
                if question["id"] == question_id
            ),
            None
        )

        if not selected_question:
            return jsonify({
                "success": False,
                "message": "Question does not belong to this interview."
            }), 400

        # Check how many answers have already been submitted
        cursor.execute("""
            SELECT COUNT(*) AS answered_count
            FROM interview_answers
            WHERE attempt_id = %s
        """, (attempt_id,))

        answered_count = cursor.fetchone()["answered_count"]

        if answered_count >= attempt["total_questions"]:
            return jsonify({
                "success": False,
                "message": "This interview has already been completed."
            }), 409

        # Prevent submitting the same question twice
        cursor.execute("""
            SELECT id
            FROM interview_answers
            WHERE attempt_id = %s AND question_id = %s
        """, (
            attempt_id,
            question_id
        ))

        if cursor.fetchone():
            return jsonify({
                "success": False,
                "message": "You have already answered this question."
            }), 409

        # Evaluate the submitted answer
        result = evaluate_answer(
            answer,
            selected_question["expected_keywords"],
            selected_question["sample_answer"]
        )

        score = result["score"]
        max_score = result["max_score"]

        # Save the answer and evaluation
        cursor.execute("""
            INSERT INTO interview_answers
            (
                attempt_id,
                question_id,
                question_text,
                user_answer,
                score,
                max_score,
                feedback,
                sample_answer
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            attempt_id,
            question_id,
            selected_question["question"],
            answer.strip(),
            score,
            max_score,
            result["feedback"],
            result["sample_answer"]
        ))

        # Update the total interview score
        cursor.execute("""
            UPDATE interview_attempts
            SET total_score = total_score + %s
            WHERE id = %s AND student_id = %s
        """, (
            score,
            attempt_id,
            session["student_id"]
        ))

        answered_count += 1

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Answer evaluated successfully.",
            "score": score,
            "max_score": max_score,
            "feedback": result["feedback"],
            "sample_answer": result["sample_answer"],
            "answered_count": answered_count,
            "total_questions": attempt["total_questions"],
            "completed": (
                answered_count == attempt["total_questions"]
            )
        }), 200

    except Exception as error:
        if connection:
            connection.rollback()

        print("Submit interview answer error:", error)

        return jsonify({
            "success": False,
            "message": "Unable to evaluate your answer."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# 4. GET INTERVIEW HISTORY
@app.route("/api/interview/history", methods=["GET"])
def get_interview_history():

    if "student_id" not in session:
        return jsonify({
            "success": False,
            "message": "Please login first."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                id,
                category,
                difficulty,
                total_questions,
                total_score,
                max_score,
                created_at
            FROM interview_attempts
            WHERE student_id = %s
            ORDER BY created_at DESC
        """, (session["student_id"],))

        attempts = cursor.fetchall()

        for attempt in attempts:
            attempt["created_at"] = str(attempt["created_at"])

        return jsonify({
            "success": True,
            "attempts": attempts
        }), 200

    except Exception as error:
        print("Interview history error:", error)

        return jsonify({
            "success": False,
            "message": "Unable to load interview history."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ==========================================
# END OF INTERVIEW PREPARATION API ROUTES
# ==========================================
# ==========================================
# VIEW DETAILS OF ONE INTERVIEW ATTEMPT
# ==========================================

@app.route("/api/interview/attempt/<int:attempt_id>", methods=["GET"])
def get_interview_attempt(attempt_id):

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        # Make sure this attempt belongs to the logged-in student
        cursor.execute(
            """
            SELECT
                id, category, difficulty,
                total_questions, total_score,
                max_score, created_at
            FROM interview_attempts
            WHERE id = %s AND student_id = %s
            """,
            (attempt_id, student_id)
        )

        attempt = cursor.fetchone()

        if not attempt:
            return jsonify({
                "success": False,
                "message": "Interview attempt not found."
            }), 404

        # Get the answers saved for this attempt
        cursor.execute(
            """
            SELECT
                question_text,
                user_answer,
                score,
                max_score,
                feedback,
                sample_answer
            FROM interview_answers
            WHERE attempt_id = %s
            ORDER BY id ASC
            """,
            (attempt_id,)
        )

        answers = cursor.fetchall()

        attempt["created_at"] = str(attempt["created_at"])

        return jsonify({
            "success": True,
            "attempt": attempt,
            "answers": answers
        }), 200

    except Exception:
        app.logger.exception("INTERVIEW REVIEW ERROR")

        return jsonify({
            "success": False,
            "message": "Could not load interview review."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()

# ==========================================
# TOPIC-WISE PRACTICE MODE 2.3
# ==========================================


# 1. GET AVAILABLE TOPICS
@app.route("/api/interview/topic-practice/topics", methods=["GET"])
def get_topic_practice_topics():

    if "student_id" not in session:
        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    topics = {}

    for category, difficulty_groups in INTERVIEW_QUESTIONS.items():

        topics[category] = {}

        for difficulty, questions in difficulty_groups.items():

            topics[category][difficulty] = [
                {
                    "topic_name": QUESTION_TOPICS.get(
                        question["id"],
                        "General"
                    ),
                    "question_id": question["id"]
                }
                for question in questions
                if question["id"] in QUESTION_TOPICS
            ]

    return jsonify({
        "success": True,
        "topics": topics
    }), 200


# 2. START TOPIC-WISE PRACTICE
@app.route("/api/interview/topic-practice/start", methods=["POST"])
def start_topic_practice():

    if "student_id" not in session:
        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Invalid request data."
        }), 400

    category = data.get("category")
    difficulty = data.get("difficulty")
    topic_name = data.get("topic_name")

    if not all(
        isinstance(value, str) and value.strip()
        for value in [category, difficulty, topic_name]
    ):
        return jsonify({
            "success": False,
            "message": "Subject, difficulty and topic are required."
        }), 400

    category = category.strip()
    difficulty = difficulty.strip()
    topic_name = topic_name.strip()

    if category not in INTERVIEW_QUESTIONS:
        return jsonify({
            "success": False,
            "message": "Invalid subject."
        }), 400

    if difficulty not in INTERVIEW_QUESTIONS[category]:
        return jsonify({
            "success": False,
            "message": "Invalid difficulty."
        }), 400

    selected_question = next(
        (
            question
            for question in INTERVIEW_QUESTIONS[category][difficulty]
            if QUESTION_TOPICS.get(question["id"]) == topic_name
        ),
        None
    )

    if not selected_question:
        return jsonify({
            "success": False,
            "message": "No question found for this topic and difficulty."
        }), 404

    return jsonify({
        "success": True,
        "message": "Topic practice question loaded.",
        "category": category,
        "difficulty": difficulty,
        "topic_name": topic_name,
        "question": {
            "id": selected_question["id"],
            "question": selected_question["question"]
        }
    }), 200


# 3. SUBMIT AND EVALUATE TOPIC PRACTICE ANSWER
@app.route("/api/interview/topic-practice/answer", methods=["POST"])
def submit_topic_practice_answer():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Invalid request data."
        }), 400

    category = data.get("category")
    difficulty = data.get("difficulty")
    topic_name = data.get("topic_name")
    question_id = data.get("question_id")
    answer = data.get("answer")

    if not all(
        isinstance(value, str) and value.strip()
        for value in [
            category,
            difficulty,
            topic_name,
            question_id,
            answer
        ]
    ):
        return jsonify({
            "success": False,
            "message": "Please provide all practice details and your answer."
        }), 400

    category = category.strip()
    difficulty = difficulty.strip()
    topic_name = topic_name.strip()
    question_id = question_id.strip()
    answer = answer.strip()

    if len(answer) > 10000:
        return jsonify({
            "success": False,
            "message": "Your answer must be under 10,000 characters."
        }), 400

    if category not in INTERVIEW_QUESTIONS:
        return jsonify({
            "success": False,
            "message": "Invalid subject."
        }), 400

    if difficulty not in INTERVIEW_QUESTIONS[category]:
        return jsonify({
            "success": False,
            "message": "Invalid difficulty."
        }), 400

    selected_question = next(
        (
            question
            for question in INTERVIEW_QUESTIONS[category][difficulty]
            if question["id"] == question_id
        ),
        None
    )

    if (
        not selected_question
        or QUESTION_TOPICS.get(question_id) != topic_name
    ):
        return jsonify({
            "success": False,
            "message": "The selected question does not match this topic."
        }), 400

    connection = None
    cursor = None

    try:
        # Evaluate the answer using the existing evaluator
        result = evaluate_answer(
            answer,
            selected_question["expected_keywords"],
            selected_question["sample_answer"]
        )

        connection = get_db()
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO interview_topic_practice (
                student_id,
                question_id,
                category,
                difficulty,
                topic_name,
                question_text,
                user_answer,
                score,
                max_score,
                feedback,
                sample_answer
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                student_id,
                question_id,
                category,
                difficulty,
                topic_name,
                selected_question["question"],
                answer,
                result["score"],
                result["max_score"],
                result["feedback"],
                result["sample_answer"]
            )
        )

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Your topic practice answer was evaluated.",
            "score": result["score"],
            "max_score": result["max_score"],
            "feedback": result["feedback"],
            "sample_answer": result["sample_answer"],
            "topic_name": topic_name
        }), 200

    except Exception:
        if connection:
            connection.rollback()

        app.logger.exception("TOPIC PRACTICE ANSWER ERROR")

        return jsonify({
            "success": False,
            "message": "Could not evaluate or save your answer."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# 4. GET TOPIC-WISE PRACTICE PROGRESS
@app.route("/api/interview/topic-practice/progress", methods=["GET"])
def get_topic_practice_progress():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                category,
                difficulty,
                topic_name,
                COUNT(*) AS attempts,
                ROUND(AVG(score), 2) AS average_score,
                MAX(score) AS highest_score,
                MAX(created_at) AS last_practiced
            FROM interview_topic_practice
            WHERE student_id = %s
            GROUP BY category, difficulty, topic_name
            ORDER BY category, difficulty, topic_name
            """,
            (student_id,)
        )

        progress = cursor.fetchall()

        for item in progress:
            if item["last_practiced"]:
                item["last_practiced"] = (
                    item["last_practiced"].strftime("%Y-%m-%d %H:%M:%S")
                )

        return jsonify({
            "success": True,
            "progress": progress
        }), 200

    except Exception:
        app.logger.exception("TOPIC PRACTICE PROGRESS ERROR")

        return jsonify({
            "success": False,
            "message": "Could not load topic practice progress."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


# ==========================================
# 5. GET INDIVIDUAL TOPIC PRACTICE HISTORY
# ==========================================

@app.route("/api/interview/topic-practice/history", methods=["GET"])
def get_topic_practice_history():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    # Optional filters
    category = request.args.get("category", "").strip()
    difficulty = request.args.get("difficulty", "").strip()

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT
                id,
                question_id,
                category,
                difficulty,
                topic_name,
                question_text,
                user_answer,
                score,
                max_score,
                feedback,
                sample_answer,
                created_at
            FROM interview_topic_practice
            WHERE student_id = %s
        """

        params = [student_id]

        # Filter by subject
        if category:
            query += " AND category = %s"
            params.append(category)

        # Filter by difficulty
        if difficulty:
            query += " AND difficulty = %s"
            params.append(difficulty)

        query += """
            ORDER BY created_at DESC, id DESC
            LIMIT 100
        """

        cursor.execute(query, tuple(params))

        history = cursor.fetchall()

        # Convert datetime objects into JSON-compatible strings
        for item in history:
            if item["created_at"]:
                item["created_at"] = (
                    item["created_at"].strftime("%Y-%m-%d %H:%M:%S")
                )

        return jsonify({
            "success": True,
            "total": len(history),
            "history": history
        }), 200

    except Exception:
        app.logger.exception("TOPIC PRACTICE HISTORY ERROR")

        return jsonify({
            "success": False,
            "message": "Could not load topic practice history."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()

# ==========================================
# PERSONALIZED INTERVIEW RECOMMENDATIONS 1.0
# ==========================================

@app.route(
    "/api/interview/personalized-recommendations",
    methods=["GET"]
)
def personalized_interview_recommendations():

    student_id = session.get("student_id")

    if not student_id:
        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_db()
        cursor = connection.cursor(dictionary=True)

        # ----------------------------------
        # 1. Analyse topic practice history
        # ----------------------------------

        cursor.execute(
            """
            SELECT
                category,
                difficulty,
                topic_name,
                COUNT(*) AS attempts,
                ROUND(
                    AVG(
                        (score / NULLIF(max_score, 0)) * 100
                    ),
                    1
                ) AS average_percentage,
                MAX(score) AS highest_score,
                MAX(created_at) AS last_practiced

            FROM interview_topic_practice

            WHERE student_id = %s

            GROUP BY
                category,
                difficulty,
                topic_name

            ORDER BY average_percentage ASC
            """,
            (student_id,)
        )

        topic_results = cursor.fetchall()

        # ----------------------------------
        # 2. Analyse mock interview history
        # ----------------------------------

        cursor.execute(
            """
            SELECT
                category,
                COUNT(*) AS total_interviews,
                SUM(total_score) AS total_score,
                SUM(max_score) AS max_score,
                ROUND(
                    (
                        SUM(total_score) /
                        NULLIF(SUM(max_score), 0)
                    ) * 100,
                    1
                ) AS average_percentage

            FROM interview_attempts

            WHERE student_id = %s

            GROUP BY category

            ORDER BY average_percentage ASC
            """,
            (student_id,)
        )

        interview_results = cursor.fetchall()

        # ----------------------------------
        # 3. Prepare personalized recommendations
        # ----------------------------------

        recommendations = []

        for topic in topic_results:

            percentage = float(
                topic["average_percentage"] or 0
            )

            if percentage < 60:

                priority = "High"

                action = (
                    "Revise the fundamentals and practise "
                    "this topic again."
                )

            elif percentage < 80:

                priority = "Medium"

                action = (
                    "Review your mistakes and complete "
                    "additional practice questions."
                )

            else:

                priority = "Low"

                action = (
                    "Your performance is good. Try "
                    "more challenging questions."
                )

            topic["average_percentage"] = percentage

            if topic["last_practiced"]:
                topic["last_practiced"] = (
                    topic["last_practiced"].strftime(
                        "%Y-%m-%d %H:%M:%S"
                    )
                )

            recommendations.append({
                "category": topic["category"],
                "difficulty": topic["difficulty"],
                "topic_name": topic["topic_name"],
                "attempts": topic["attempts"],
                "average_percentage": percentage,
                "priority": priority,
                "action": action
            })

        # ----------------------------------
        # 4. Calculate overall performance
        # ----------------------------------

        total_topics = len(topic_results)

        total_attempts = sum(
            int(item["attempts"])
            for item in topic_results
        )

        overall_average = 0

        if total_attempts:

            weighted_score = sum(
                float(item["average_percentage"] or 0)
                * int(item["attempts"])
                for item in topic_results
            )

            overall_average = round(
                weighted_score / total_attempts,
                1
            )

        # ----------------------------------
        # 5. Find the weakest topic
        # ----------------------------------

        weakest_topic = None

        if recommendations:

            weakest_topic = recommendations[0]

        # ----------------------------------
        # 6. Return personalized results
        # ----------------------------------

        return jsonify({
            "success": True,

            "summary": {
                "total_topics_practised": total_topics,
                "total_practice_attempts": total_attempts,
                "overall_average_percentage": overall_average,
                "total_mock_interviews": sum(
                    int(item["total_interviews"])
                    for item in interview_results
                )
            },

            "weakest_topic": weakest_topic,

            "recommendations": recommendations,

            "subject_performance": interview_results

        }), 200

    except Exception:

        app.logger.exception(
            "PERSONALIZED INTERVIEW RECOMMENDATION ERROR"
        )

        return jsonify({
            "success": False,
            "message": (
                "Could not generate personalized recommendations."
            )
        }), 500

    finally:

        if cursor:
            cursor.close()

        if connection:
            connection.close()

# =====================================
# RUN FLASK APPLICATION
# =====================================

if __name__ == "__main__":
    app.run(debug=True)