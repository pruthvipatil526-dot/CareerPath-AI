
# ==========================================
# CAREERPATH AI - CAREER RECOMMENDATION
# ==========================================


# ==========================================
# 1. CAREER RECOMMENDATIONS
# ==========================================

def recommend_careers(assessment):

    careers = {
        "Python Developer": {
            "skills": [
                "python_rating",
                "problem_solving_rating"
            ],
            "description": "Build applications using Python."
        },

        "Web Developer": {
            "skills": [
                "html_css_rating",
                "javascript_rating"
            ],
            "description": "Build websites and web applications."
        },

        "Java Developer": {
            "skills": [
                "java_rating",
                "problem_solving_rating"
            ],
            "description": "Develop software using Java."
        },

        "AI Engineer": {
            "skills": [
                "python_rating",
                "problem_solving_rating",
                "sql_rating"
            ],
            "description": "Build intelligent systems using AI and machine learning."
        },

        "Data Analyst": {
            "skills": [
                "sql_rating",
                "python_rating"
            ],
            "description": "Analyze data and discover useful insights."
        },

        "Database Developer": {
            "skills": [
                "sql_rating",
                "problem_solving_rating"
            ],
            "description": "Work with databases and data management."
        }
    }

    results = []

    selected_interest = assessment.get("career_interest")

    interest_mapping = {
        "Software Developer": [
            "Python Developer",
            "Java Developer"
        ],
        "AI Engineer": ["AI Engineer"],
        "Data Analyst": ["Data Analyst"],
        "Web Developer": ["Web Developer"]
    }

    preferred_careers = interest_mapping.get(
        selected_interest, []
    )

    for career, details in careers.items():

        scores = [
            int(assessment.get(skill) or 0)
            for skill in details["skills"]
        ]

        average = sum(scores) / len(scores)

        skill_score = round(average * 20)

        # Give 20 bonus points for selected career interest
        interest_bonus = (
            20 if career in preferred_careers else 0
        )

        final_score = min(
            skill_score + interest_bonus,
            100
        )

        results.append({
            "career": career,
            "score": final_score,
            "skill_score": skill_score,
            "interest_match": career in preferred_careers,
            "description": details["description"]
        })

    # Sort recommendations by final score
    results.sort(
        key=lambda item: (
            item["score"],
            item["skill_score"]
        ),
        reverse=True
    )

    return results[:3]


# ==========================================
# 2. SKILL GAP ANALYSIS
# ==========================================

def analyze_skill_gap(assessment, career_name):

    career_requirements = {

        "Python Developer": {
            "python_rating": 5,
            "problem_solving_rating": 4
        },

        "Web Developer": {
            "html_css_rating": 5,
            "javascript_rating": 5
        },

        "Java Developer": {
            "java_rating": 5,
            "problem_solving_rating": 4
        },

        "AI Engineer": {
            "python_rating": 5,
            "problem_solving_rating": 4,
            "sql_rating": 3
        },

        "Data Analyst": {
            "sql_rating": 5,
            "python_rating": 4
        },

        "Database Developer": {
            "sql_rating": 5,
            "problem_solving_rating": 4
        }
    }

    skill_names = {
        "python_rating": "Python",
        "java_rating": "Java",
        "html_css_rating": "HTML & CSS",
        "javascript_rating": "JavaScript",
        "sql_rating": "SQL",
        "problem_solving_rating": "Problem Solving"
    }

    requirements = career_requirements.get(career_name)

    if not requirements:
        return None

    skills = []

    total_current = 0
    total_target = 0

    for skill, target in requirements.items():

        current = int(assessment.get(skill) or 0)

        gap = max(target - current, 0)

        total_current += current
        total_target += target

        skills.append({

            "skill": skill_names[skill],

            "current": current,

            "target": target,

            "gap": gap,

            "status": (
                "Strong"
                if gap == 0
                else "Needs Improvement"
            )
        })

    # Calculate overall skill readiness
    readiness = round(
        (total_current / total_target) * 100
    ) if total_target else 0

    return {

        "career": career_name,

        "readiness": readiness,

        "skills": skills
    }
def generate_skill_improvement_plan(assessment, career_name):

    learning_plans = {

        "AI Engineer": {
            "python_rating": {
                "topics": [
                    "Python Variables and Data Types",
                    "Conditions and Loops",
                    "Functions and OOP",
                    "NumPy and Pandas",
                    "Python Mini Projects"
                ],
                "project": "Build a Student Performance Analyzer"
            },

            "problem_solving_rating": {
                "topics": [
                    "Arrays and Strings",
                    "Searching Algorithms",
                    "Sorting Algorithms",
                    "Recursion",
                    "Basic Problem Solving Practice"
                ],
                "project": "Build a Number Guessing Game"
            },

            "sql_rating": {
                "topics": [
                    "SQL Basics",
                    "SELECT and WHERE",
                    "GROUP BY and ORDER BY",
                    "SQL Joins",
                    "Database Practice"
                ],
                "project": "Build a Student Database"
            }
        },

        "Python Developer": {
            "python_rating": {
                "topics": [
                    "Python Basics",
                    "Conditions and Loops",
                    "Functions",
                    "Object-Oriented Programming",
                    "Flask and Python Projects"
                ],
                "project": "Build a Flask Web Application"
            },

            "problem_solving_rating": {
                "topics": [
                    "Arrays",
                    "Strings",
                    "Searching",
                    "Sorting",
                    "Problem Solving Practice"
                ],
                "project": "Build a Coding Quiz Application"
            }
        },

        "Web Developer": {
            "html_css_rating": {
                "topics": [
                    "HTML Fundamentals",
                    "HTML Forms",
                    "CSS Selectors",
                    "Flexbox and Grid",
                    "Responsive Web Design"
                ],
                "project": "Build a Responsive Portfolio Website"
            },

            "javascript_rating": {
                "topics": [
                    "JavaScript Variables",
                    "Functions",
                    "Arrays and Objects",
                    "DOM Manipulation",
                    "JavaScript Events and Fetch API"
                ],
                "project": "Build an Interactive To-Do App"
            }
        },

        "Java Developer": {
            "java_rating": {
                "topics": [
                    "Java Fundamentals",
                    "Conditions and Loops",
                    "Arrays and Strings",
                    "Object-Oriented Programming",
                    "Collections Framework"
                ],
                "project": "Build a Student Management System"
            },

            "problem_solving_rating": {
                "topics": [
                    "Arrays",
                    "Strings",
                    "Searching",
                    "Sorting",
                    "Basic Algorithms"
                ],
                "project": "Build a Java Quiz Application"
            }
        },

        "Data Analyst": {
            "sql_rating": {
                "topics": [
                    "SQL Fundamentals",
                    "Filtering and Sorting",
                    "Aggregate Functions",
                    "SQL Joins",
                    "Subqueries"
                ],
                "project": "Build a Sales Analysis Database"
            },

            "python_rating": {
                "topics": [
                    "Python Basics",
                    "NumPy",
                    "Pandas",
                    "Data Cleaning",
                    "Data Visualization"
                ],
                "project": "Build a Student Data Analysis Project"
            }
        },

        "Database Developer": {
            "sql_rating": {
                "topics": [
                    "Database Fundamentals",
                    "SQL Queries",
                    "Joins and Subqueries",
                    "Normalization",
                    "Indexes and Transactions"
                ],
                "project": "Build a Library Management Database"
            },

            "problem_solving_rating": {
                "topics": [
                    "Logical Thinking",
                    "Arrays and Strings",
                    "Searching Algorithms",
                    "Sorting Algorithms",
                    "Algorithm Practice"
                ],
                "project": "Build a Database Query Practice App"
            }
        }
    }

    if career_name not in learning_plans:
        return None

    plan = []

    for skill_key, details in learning_plans[career_name].items():

        current_rating = int(assessment.get(skill_key) or 0)

        if current_rating >= 5:
            continue

        plan.append({
            "skill": skill_key.replace("_rating", "").replace("_", " ").title(),
            "current_level": current_rating,
            "target_level": 5,
            "priority": "High" if current_rating <= 2 else "Medium",
            "topics": details["topics"],
            "project": details["project"]
        })

    plan.sort(
        key=lambda item: item["current_level"]
    )

    return plan