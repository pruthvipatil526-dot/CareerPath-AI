
// ==========================================
// CAREERPATH AI - INTERVIEW DASHBOARD 2.1
// ==========================================

const $ = id => document.getElementById(id);

const categorySelect = $("category");
const difficultySelect = $("difficulty");

const startButton = $("startButton");
const submitButton = $("submitAnswerButton");
const nextButton = $("nextButton");
const restartButton = $("restartButton");
const historyButton = $("historyButton");

const setupPanel = $("setupPanel");
const interviewPanel = $("interviewPanel");
const resultPanel = $("resultPanel");
const reviewPanel = $("reviewPanel");

let questions = [];
let currentIndex = 0;
let attemptId = null;
let totalScore = 0;
let answeredCount = 0;
let currentCategory = "";
let currentDifficulty = "";

let interviewAttempts = [];
let attemptDetailsCache = {};

let progressChartInstance = null;
let subjectChartInstance = null;
let difficultyChartInstance = null;
let monthlyChartInstance = null;


// ==========================================
// 1. API HELPER
// ==========================================

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        credentials: "same-origin",
        ...options,
        headers: {
            ...(options.headers || {})
        }
    });

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || data.success === false) {
        throw new Error(
            data.message || `Request failed (${response.status}).`
        );
    }

    return data;
}


// ==========================================
// 2. LOAD SUBJECTS AND DIFFICULTIES
// ==========================================

async function loadCategories() {
    try {
        const data = await apiRequest("/api/interview/questions");

        categorySelect.innerHTML = "";
        difficultySelect.innerHTML = "";

        (data.categories || []).forEach(category => {
            const option = document.createElement("option");
            option.value = category;
            option.textContent = category;
            categorySelect.appendChild(option);
        });

        (data.difficulties || []).forEach(difficulty => {
            const option = document.createElement("option");
            option.value = difficulty;
            option.textContent = difficulty;
            difficultySelect.appendChild(option);
        });

        if ((data.difficulties || []).includes("Beginner")) {
            difficultySelect.value = "Beginner";
        }

        populateHistoryFilters(
            data.categories || [],
            data.difficulties || []
        );

        $("setupMessage").textContent = "";

    } catch (error) {
        $("setupMessage").textContent = error.message;
        console.error("Category loading error:", error);
    }
}


function populateHistoryFilters(categories, difficulties) {
    const categoryFilter = $("historyCategory");
    const difficultyFilter = $("historyDifficulty");

    categoryFilter.innerHTML =
        '<option value="">All Subjects</option>';

    difficultyFilter.innerHTML =
        '<option value="">All Difficulties</option>';

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });

    difficulties.forEach(difficulty => {
        const option = document.createElement("option");
        option.value = difficulty;
        option.textContent = difficulty;
        difficultyFilter.appendChild(option);
    });
}


// ==========================================
// 3. START INTERVIEW
// ==========================================

async function startInterview() {
    const category = categorySelect.value;
    const difficulty = difficultySelect.value;

    if (!category || !difficulty) {
        alert("Please select a subject and difficulty.");
        return;
    }

    currentCategory = category;
    currentDifficulty = difficulty;

    startButton.disabled = true;
    $("setupMessage").textContent = "Preparing your interview...";

    try {
        const data = await apiRequest("/api/interview/start", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                category,
                difficulty
            })
        });

        if (!Array.isArray(data.questions) ||
            data.questions.length === 0) {
            throw new Error(
                "No questions are available for this selection."
            );
        }

        questions = data.questions;
        attemptId = data.attempt_id;

        currentIndex = 0;
        totalScore = 0;
        answeredCount = 0;

        setupPanel.classList.add("hidden");
        resultPanel.classList.add("hidden");
        reviewPanel.classList.add("hidden");
        interviewPanel.classList.remove("hidden");

        $("setupMessage").textContent = "";

        showQuestion();

        interviewPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        $("setupMessage").textContent = error.message;
        console.error("Start interview error:", error);

    } finally {
        startButton.disabled = false;
    }
}


// ==========================================
// 4. SHOW QUESTION
// ==========================================

function showQuestion() {
    const question = questions[currentIndex];

    if (!question) {
        alert("Question not found. Please restart the interview.");
        return;
    }

    $("questionCounter").textContent =
        `Question ${currentIndex + 1} of ${questions.length}`;

    $("categoryName").textContent =
        `${currentCategory} • ${currentDifficulty}`;

    $("questionText").textContent = question.question;
    $("answerInput").value = "";

    $("progressBar").style.width =
        `${(answeredCount / questions.length) * 100}%`;

    $("feedbackPanel").classList.add("hidden");

    submitButton.disabled = false;
    submitButton.textContent = "Submit Answer";

    $("answerInput").focus();
}


// ==========================================
// 5. SUBMIT ANSWER
// ==========================================

async function submitAnswer() {
    const answer = $("answerInput").value.trim();

    if (!answer) {
        alert("Please enter your answer.");
        return;
    }

    if (!attemptId || !questions[currentIndex]) {
        alert("Your interview session is unavailable. Please restart.");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Evaluating...";

    try {
        const data = await apiRequest("/api/interview/answer", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                attempt_id: attemptId,
                question_id: questions[currentIndex].id,
                answer
            })
        });

        const score = Number(data.score) || 0;
        const maxScore = Number(data.max_score) || 5;

        totalScore += score;
        answeredCount++;

        $("scoreText").textContent =
            `Score: ${score}/${maxScore}`;

        $("feedbackText").textContent =
            data.feedback || "Answer evaluated.";

        $("sampleAnswer").textContent =
            data.sample_answer || "No sample answer available.";

        $("feedbackPanel").classList.remove("hidden");

        $("progressBar").style.width =
            `${(answeredCount / questions.length) * 100}%`;

        nextButton.textContent =
            currentIndex === questions.length - 1
                ? "View Results"
                : "Next Question";

        // Clear cached details so the next history load fetches fresh data.
        delete attemptDetailsCache[String(attemptId)];

    } catch (error) {
        alert(error.message);

        submitButton.disabled = false;
        submitButton.textContent = "Submit Answer";

        console.error("Submit answer error:", error);
    }
}


// ==========================================
// 6. NEXT QUESTION
// ==========================================

function nextQuestion() {
    if (currentIndex < questions.length - 1) {
        currentIndex++;
        showQuestion();
    } else {
        showResults();
    }
}


// ==========================================
// 7. SHOW RESULTS
// ==========================================

function showResults() {
    interviewPanel.classList.add("hidden");
    resultPanel.classList.remove("hidden");

    const maximumScore = questions.length * 5;

    const percentage = maximumScore
        ? Math.round((totalScore / maximumScore) * 100)
        : 0;

    $("finalScore").textContent =
        `Your Score: ${totalScore}/${maximumScore} (${percentage}%)`;

    if (percentage >= 80) {
        $("finalMessage").textContent =
            "Excellent work! Keep practising to maintain your progress.";

    } else if (percentage >= 60) {
        $("finalMessage").textContent =
            "Good effort! Review the feedback and strengthen the concepts you missed.";

    } else {
        $("finalMessage").textContent =
            "Keep learning. Review the sample answers and practise these concepts again.";
    }

    // Refresh mock interview history and dashboard.
    loadHistory();

    // Refresh AI-powered personalized recommendations.
    loadPersonalizedRecommendations();

    resultPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// ==========================================
// 8. SCORE HELPERS
// ==========================================

function getPercentage(item) {
    const score = Number(item.total_score) || 0;
    const maximum = Number(item.max_score) || 0;

    if (maximum <= 0) return 0;

    return Math.min(
        100,
        Math.max(0, (score / maximum) * 100)
    );
}


function isAttemptComplete(attempt) {
    return attempt.completionStatus === "completed";
}


// ==========================================
// 9. LOAD HISTORY AND ATTEMPT DETAILS
// ==========================================

async function loadHistory() {
    const historyList = $("historyList");

    historyList.textContent = "Loading interview history...";
    historyButton.disabled = true;

    try {
        const data = await apiRequest("/api/interview/history");

        const attempts = Array.isArray(data.attempts)
            ? data.attempts
            : [];

        const enrichedAttempts = await Promise.all(
            attempts.map(async attempt => {
                try {
                    const details = await getAttemptDetails(attempt.id);

                    const answers = Array.isArray(details.answers)
                        ? details.answers
                        : [];

                    const totalQuestions =
                        Number(attempt.total_questions) || 0;

                    return {
                        ...attempt,
                        savedAnswerCount: answers.length,
                        completionStatus:
                            totalQuestions > 0 &&
                            answers.length >= totalQuestions
                                ? "completed"
                                : "incomplete"
                    };

                } catch (error) {
                    console.warn(
                        `Could not check completion for attempt ${attempt.id}:`,
                        error
                    );

                    return {
                        ...attempt,
                        savedAnswerCount: null,
                        completionStatus: "unknown"
                    };
                }
            })
        );

        interviewAttempts = enrichedAttempts;

        updateDashboard(interviewAttempts);
        displayHistory();

    } catch (error) {
        historyList.textContent = error.message;

        console.error("Interview history error:", error);

    } finally {
        historyButton.disabled = false;
    }
}


async function getAttemptDetails(id) {
    const cacheKey = String(id);

    if (attemptDetailsCache[cacheKey]) {
        return attemptDetailsCache[cacheKey];
    }

    const data = await apiRequest(
        `/api/interview/attempt/${encodeURIComponent(id)}`
    );

    attemptDetailsCache[cacheKey] = data;

    return data;
}


// ==========================================
// 10. DASHBOARD EMPTY-STATE HELPER
// ==========================================

function setChartEmptyState(canvas, isEmpty, message) {
    if (!canvas) return;

    const parent = canvas.parentElement;

    if (!parent) return;

    let emptyMessage =
        parent.querySelector(".chart-empty-state");

    if (isEmpty) {
        canvas.style.display = "none";

        if (!emptyMessage) {
            emptyMessage = document.createElement("p");
            emptyMessage.className = "chart-empty-state";
            parent.appendChild(emptyMessage);
        }

        emptyMessage.textContent = message;

    } else {
        canvas.style.display = "block";

        if (emptyMessage) {
            emptyMessage.remove();
        }
    }
}


// ==========================================
// 11. CALCULATE SUBJECT AND DIFFICULTY AVERAGES
// ==========================================

function calculateAverages(attempts, field) {
    const groups = {};

    attempts.forEach(attempt => {
        const name = attempt[field];

        if (!name) return;

        const percentage = getPercentage(attempt);

        if (!groups[name]) {
            groups[name] = {
                name,
                total: 0,
                count: 0
            };
        }

        groups[name].total += percentage;
        groups[name].count++;
    });

    return Object.values(groups).map(group => ({
        name: group.name,
        average: group.count
            ? group.total / group.count
            : 0,
        count: group.count
    }));
}


// ==========================================
// 12. UPDATE PERFORMANCE DASHBOARD
// ==========================================

function updateDashboard(attempts) {
    // Only completed interviews contribute to performance statistics.
    const completed = attempts.filter(isAttemptComplete);

    const percentages = completed.map(getPercentage);

    const average = percentages.length
        ? percentages.reduce((sum, value) => sum + value, 0) /
          percentages.length
        : 0;

    const highest = percentages.length
        ? Math.max(...percentages)
        : 0;

    const latest = percentages.length
        ? getPercentage(completed[0])
        : 0;

    $("totalInterviews").textContent = completed.length;
    $("averageScore").textContent = `${Math.round(average)}%`;
    $("highestScore").textContent = `${Math.round(highest)}%`;
    $("latestScore").textContent = `${Math.round(latest)}%`;

    updateProgressChart(completed);
    updateSubjectChart(completed);
    updateDifficultyChart(completed);
    updateMonthlyPerformanceChart(completed);

    generateRecommendations(completed);
}


// ==========================================
// 13. SCORE PROGRESSION CHART
// ==========================================

function updateProgressChart(attempts) {
    const canvas = $("progressChart");

    if (!canvas || typeof Chart === "undefined") return;

    setChartEmptyState(
        canvas,
        attempts.length === 0,
        "Complete your first interview to see your score progression."
    );

    if (attempts.length === 0) {
        if (progressChartInstance) {
            progressChartInstance.destroy();
            progressChartInstance = null;
        }

        return;
    }

    if (progressChartInstance) {
        progressChartInstance.destroy();
    }

    const chronological = [...attempts].reverse();

    progressChartInstance = new Chart(canvas, {
        type: "line",

        data: {
            labels: chronological.map((item, index) =>
                `Attempt ${index + 1}`
            ),

            datasets: [{
                label: "Score",
                data: chronological.map(getPercentage),
                borderColor: "#a78bfa",
                backgroundColor: "rgba(167, 139, 250, 0.16)",
                borderWidth: 3,
                tension: 0.35,
                fill: true,
                pointRadius: 4,
                pointHoverRadius: 7
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,

                    ticks: {
                        color: "#aeb5ca",
                        callback: value => `${value}%`
                    },

                    grid: {
                        color: "rgba(255,255,255,0.07)"
                    }
                },

                x: {
                    ticks: {
                        color: "#aeb5ca"
                    },

                    grid: {
                        display: false
                    }
                }
            },

            plugins: {
                legend: {
                    labels: {
                        color: "#e5e7eb"
                    }
                }
            }
        }
    });
}


// ==========================================
// 14. SUBJECT-WISE PERFORMANCE CHART
// ==========================================

function updateSubjectChart(attempts) {
    const canvas = $("subjectChart");

    if (!canvas || typeof Chart === "undefined") return;

    const results = calculateAverages(attempts, "category");

    setChartEmptyState(
        canvas,
        results.length === 0,
        "Complete an interview to compare your subject-wise performance."
    );

    if (results.length === 0) {
        if (subjectChartInstance) {
            subjectChartInstance.destroy();
            subjectChartInstance = null;
        }

        return;
    }

    if (subjectChartInstance) {
        subjectChartInstance.destroy();
    }

    subjectChartInstance = new Chart(canvas, {
        type: "bar",

        data: {
            labels: results.map(item => item.name),

            datasets: [{
                label: "Average Score",
                data: results.map(item => Math.round(item.average)),
                backgroundColor: [
                    "#8b5cf6",
                    "#3b82f6",
                    "#06b6d4",
                    "#a78bfa",
                    "#6366f1",
                    "#0ea5e9"
                ],
                borderRadius: 7,
                borderWidth: 0
            }]
        },

        options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                x: {
                    beginAtZero: true,
                    max: 100,

                    ticks: {
                        color: "#aeb5ca",
                        callback: value => `${value}%`
                    },

                    grid: {
                        color: "rgba(255,255,255,0.07)"
                    }
                },

                y: {
                    ticks: {
                        color: "#e5e7eb"
                    },

                    grid: {
                        display: false
                    }
                }
            },

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {
                        label: context =>
                            `Average Score: ${context.raw}%`
                    }
                }
            }
        }
    });
}


// ==========================================
// 15. DIFFICULTY-WISE PERFORMANCE
// ==========================================

function updateDifficultyChart(attempts) {
    const canvas = $("difficultyChart");

    if (!canvas || typeof Chart === "undefined") return;

    const results = calculateAverages(attempts, "difficulty");

    setChartEmptyState(
        canvas,
        results.length === 0,
        "Complete interviews at different difficulty levels to compare your scores."
    );

    if (results.length === 0) {
        if (difficultyChartInstance) {
            difficultyChartInstance.destroy();
            difficultyChartInstance = null;
        }

        return;
    }

    if (difficultyChartInstance) {
        difficultyChartInstance.destroy();
    }

    difficultyChartInstance = new Chart(canvas, {
        type: "doughnut",

        data: {
            labels: results.map(item => item.name),

            datasets: [{
                label: "Average Score",
                data: results.map(item => item.average),
                backgroundColor: [
                    "#8b5cf6",
                    "#3b82f6",
                    "#06b6d4"
                ],
                borderColor: "#11172d",
                borderWidth: 3
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom",

                    labels: {
                        color: "#e5e7eb",
                        padding: 18
                    }
                },

                tooltip: {
                    callbacks: {
                        label: context =>
                            `${context.label}: ${Math.round(context.raw)}% average`
                    }
                }
            }
        }
    });
}


// ==========================================
// 16. MONTHLY PERFORMANCE TRACKING
// ==========================================

function updateMonthlyPerformanceChart(attempts) {
    const canvas = $("monthlyPerformanceChart");

    if (!canvas || typeof Chart === "undefined") return;

    const monthlyData = {};

    attempts.forEach(attempt => {
        if (!attempt.created_at) return;

        // Support MySQL timestamps and ISO date strings.
        const dateValue =
            String(attempt.created_at).replace(" ", "T");

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) return;

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const key = `${year}-${month}`;

        if (!monthlyData[key]) {
            monthlyData[key] = {
                count: 0,
                totalScore: 0
            };
        }

        monthlyData[key].count++;
        monthlyData[key].totalScore += getPercentage(attempt);
    });

    const sortedMonths = Object.keys(monthlyData).sort();

    setChartEmptyState(
        canvas,
        sortedMonths.length === 0,
        "Your monthly performance will appear after you complete an interview."
    );

    if (sortedMonths.length === 0) {
        if (monthlyChartInstance) {
            monthlyChartInstance.destroy();
            monthlyChartInstance = null;
        }

        return;
    }

    if (monthlyChartInstance) {
        monthlyChartInstance.destroy();
    }

    const labels = sortedMonths.map(key => {
        const [year, month] = key.split("-").map(Number);

        return new Date(year, month - 1, 1)
            .toLocaleDateString("en-US", {
                month: "short",
                year: "numeric"
            });
    });

    const interviewCounts = sortedMonths.map(
        key => monthlyData[key].count
    );

    const averageScores = sortedMonths.map(key =>
        Math.round(
            monthlyData[key].totalScore /
            monthlyData[key].count
        )
    );

    monthlyChartInstance = new Chart(canvas, {
        type: "bar",

        data: {
            labels,

            datasets: [
                {
                    type: "bar",
                    label: "Completed Interviews",
                    data: interviewCounts,
                    backgroundColor: "rgba(59, 130, 246, 0.7)",
                    borderColor: "#60a5fa",
                    borderWidth: 1,
                    borderRadius: 7,
                    yAxisID: "y"
                },

                {
                    type: "line",
                    label: "Average Score",
                    data: averageScores,
                    borderColor: "#a78bfa",
                    backgroundColor: "#a78bfa",
                    borderWidth: 3,
                    tension: 0.35,
                    fill: false,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    yAxisID: "y1"
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            interaction: {
                mode: "index",
                intersect: false
            },

            scales: {
                y: {
                    type: "linear",
                    position: "left",
                    beginAtZero: true,

                    ticks: {
                        precision: 0,
                        color: "#aeb5ca"
                    },

                    title: {
                        display: true,
                        text: "Completed Interviews",
                        color: "#aeb5ca"
                    },

                    grid: {
                        color: "rgba(255,255,255,0.07)"
                    }
                },

                y1: {
                    type: "linear",
                    position: "right",
                    beginAtZero: true,
                    min: 0,
                    max: 100,

                    ticks: {
                        color: "#aeb5ca",
                        callback: value => `${value}%`
                    },

                    title: {
                        display: true,
                        text: "Average Score",
                        color: "#aeb5ca"
                    },

                    grid: {
                        drawOnChartArea: false
                    }
                },

                x: {
                    ticks: {
                        color: "#aeb5ca"
                    },

                    grid: {
                        display: false
                    }
                }
            },

            plugins: {
                legend: {
                    position: "bottom",

                    labels: {
                        color: "#e5e7eb",
                        padding: 18
                    }
                },

                tooltip: {
                    callbacks: {
                        label: context => {
                            if (context.dataset.yAxisID === "y1") {
                                return `Average Score: ${context.raw}%`;
                            }

                            return `Completed Interviews: ${context.raw}`;
                        }
                    }
                }
            }
        }
    });
}


// ==========================================
// 17. PERSONALIZED IMPROVEMENT SUGGESTIONS
// ==========================================


function generateRecommendations(attempts) {
    const container = $("recommendations");

    if (!container) return;

    container.innerHTML = "";

    if (!attempts || attempts.length === 0) {
        container.textContent =
            "Complete an interview to receive personalized suggestions.";
        return;
    }

    // ======================================
    // 1. FIND THE WEAKEST SUBJECT
    // ======================================

    const subjects = calculateAverages(attempts, "category");

    subjects.sort((a, b) => a.average - b.average);

    const weakest = subjects[0];

    if (weakest) {
        const heading = document.createElement("h4");
        heading.textContent =
            `Priority subject: ${weakest.name}`;

        const score = document.createElement("p");
        score.textContent =
            `Your average score in ${weakest.name} is ${Math.round(weakest.average)}%.`;

        const suggestion = document.createElement("p");

        if (weakest.average < 40) {
            suggestion.textContent =
                "High priority: Revise fundamental concepts, definitions and basic examples.";
        } else if (weakest.average < 70) {
            suggestion.textContent =
                "Medium priority: Practise intermediate questions and improve your technical explanations.";
        } else {
            suggestion.textContent =
                "Good progress: Practise advanced questions and strengthen smaller knowledge gaps.";
        }

        container.append(heading, score, suggestion);
    }

    // ======================================
    // 2. ANALYSE QUESTION-LEVEL PERFORMANCE
    // ======================================

    const topicScores = {};

    attempts.forEach(attempt => {
        const details =
            attemptDetailsCache[String(attempt.id)];

        if (!details || !Array.isArray(details.answers)) {
            return;
        }

        details.answers.forEach(answer => {
            const question =
                answer.question_text || "Technical concept";

            const maximum = Number(answer.max_score) || 0;
            const earned = Number(answer.score) || 0;

            if (maximum <= 0) return;

            if (!topicScores[question]) {
                topicScores[question] = {
                    total: 0,
                    maximum: 0
                };
            }

            topicScores[question].total += earned;
            topicScores[question].maximum += maximum;
        });
    });

    // ======================================
    // 3. CALCULATE TOPIC PERCENTAGES
    // ======================================

    const topics = Object.entries(topicScores)
        .map(([question, values]) => ({
            question,
            percentage:
                (values.total / values.maximum) * 100
        }))
        .sort((a, b) => a.percentage - b.percentage);

    const weakTopics = topics
        .filter(topic => topic.percentage < 60)
        .slice(0, 5);

    // ======================================
    // 4. DISPLAY TOPIC-WISE RECOMMENDATIONS
    // ======================================

    const topicHeading = document.createElement("h4");
    topicHeading.textContent = "Topic-wise Learning Recommendations";

    container.appendChild(topicHeading);

    if (weakTopics.length === 0) {
        const message = document.createElement("p");

        message.textContent =
            "Excellent progress! No weak topics detected. Continue practising advanced questions.";

        container.appendChild(message);
        return;
    }

    weakTopics.forEach(topic => {
        const card = document.createElement("div");
        card.className = "recommendation-topic";

        const title = document.createElement("h5");
        title.textContent = topic.question;

        const percentage = Math.round(topic.percentage);

        const score = document.createElement("p");
        score.textContent = `Performance: ${percentage}%`;

        const priority = document.createElement("span");

        if (percentage < 40) {
            priority.textContent = "High Priority";
            priority.className = "priority-high";
        } else {
            priority.textContent = "Medium Priority";
            priority.className = "priority-medium";
        }

        const progress = document.createElement("div");
        progress.className = "recommendation-progress";

        const fill = document.createElement("div");
        fill.className = "recommendation-progress-fill";
        fill.style.width = `${percentage}%`;

        progress.appendChild(fill);

        const advice = document.createElement("p");

        if (percentage < 40) {
            advice.textContent =
                "Revise the fundamentals, study simple examples and practise beginner questions.";
        } else {
            advice.textContent =
                "Review important concepts, practise more questions and include practical examples.";
        }

        card.append(
            title,
            score,
            priority,
            progress,
            advice
        );

        container.appendChild(card);
    });
}


// ==========================================
// 18. HISTORY FILTERING AND DISPLAY
// ==========================================

function displayHistory() {
    const historyList = $("historyList");

    const categoryFilter = $("historyCategory").value;
    const difficultyFilter = $("historyDifficulty").value;
    const statusFilter = $("historyStatus").value;

    historyList.innerHTML = "";

    const filtered = interviewAttempts.filter(item => {
        const categoryMatches =
            !categoryFilter ||
            item.category === categoryFilter;

        const difficultyMatches =
            !difficultyFilter ||
            item.difficulty === difficultyFilter;

        const statusMatches =
            !statusFilter ||
            item.completionStatus === statusFilter;

        return (
            categoryMatches &&
            difficultyMatches &&
            statusMatches
        );
    });

    if (filtered.length === 0) {
        historyList.textContent = interviewAttempts.length
            ? "No attempts match these filters."
            : "No interview history found.";

        return;
    }

    filtered.forEach(item => {
        const card = document.createElement("article");

        card.className = "history-item";

        const title = document.createElement("h3");

        title.textContent =
            item.category || "Interview";

        const status = document.createElement("span");

        status.className =
            `status-pill ${item.completionStatus}`;

        status.textContent =
            item.completionStatus === "completed"
                ? "Completed"
                : item.completionStatus === "incomplete"
                    ? "Incomplete"
                    : "Status unavailable";

        const details = document.createElement("p");

        details.textContent =
            `${item.difficulty || "Unknown"} • ` +
            `Score: ${item.total_score}/${item.max_score} • ` +
            `${Math.round(getPercentage(item))}%`;

        const answered = document.createElement("p");

        const totalQuestions =
            Number(item.total_questions) || 0;

        answered.textContent =
            item.savedAnswerCount === null
                ? `Questions: ${totalQuestions} • Answer count unavailable`
                : `Answered: ${item.savedAnswerCount}/${totalQuestions}`;

        const date = document.createElement("p");

        date.textContent =
            `Date: ${item.created_at || "Not available"}`;

        const reviewButton = document.createElement("button");

        reviewButton.type = "button";
        reviewButton.className = "secondary-button";
        reviewButton.textContent = "Review Answers";

        reviewButton.addEventListener("click", () => {
            loadAttemptReview(item.id);
        });

        card.append(
            title,
            status,
            details,
            answered,
            date,
            reviewButton
        );

        historyList.appendChild(card);
    });
}


// ==========================================
// 19. REVIEW AN INTERVIEW ATTEMPT
// ==========================================

async function loadAttemptReview(id) {
    const reviewContent = $("reviewContent");

    reviewPanel.classList.remove("hidden");

    reviewContent.textContent =
        "Loading interview review...";

    try {
        const data = await getAttemptDetails(id);

        const attempt = data.attempt || {};

        reviewContent.innerHTML = "";

        const summary = document.createElement("div");

        summary.className = "review-summary";

        const heading = document.createElement("h3");

        heading.textContent =
            `${attempt.category || "Interview"} • ${attempt.difficulty || ""}`;

        const score = document.createElement("p");

        score.textContent =
            `Score: ${attempt.total_score}/${attempt.max_score} ` +
            `(${Math.round(getPercentage(attempt))}%)`;

        summary.append(heading, score);

        reviewContent.appendChild(summary);

        const answers = Array.isArray(data.answers)
            ? data.answers
            : [];

        if (answers.length === 0) {
            const empty = document.createElement("p");

            empty.textContent =
                "No answers have been saved for this attempt.";

            reviewContent.appendChild(empty);
        }

        answers.forEach((answer, index) => {
            const card = document.createElement("article");

            card.className = "review-answer";

            const question = document.createElement("h3");

            question.textContent =
                `Question ${index + 1}: ` +
                `${answer.question_text || "Question"}`;

            const userAnswer = document.createElement("p");

            userAnswer.textContent =
                `Your Answer: ${answer.user_answer || "No answer recorded."}`;

            const scoreText = document.createElement("p");

            scoreText.textContent =
                `Score: ${answer.score}/${answer.max_score}`;

            const feedback = document.createElement("p");

            feedback.textContent =
                `Feedback: ${answer.feedback || "Not available."}`;

            const sample = document.createElement("p");

            sample.textContent =
                `Sample Answer: ${answer.sample_answer || "Not available."}`;

            card.append(
                question,
                userAnswer,
                scoreText,
                feedback,
                sample
            );

            reviewContent.appendChild(card);
        });

        reviewPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        reviewContent.textContent = error.message;

        console.error("Interview review error:", error);
    }
}


// ==========================================
// 20. EVENT LISTENERS
// ==========================================

startButton.addEventListener("click", startInterview);

submitButton.addEventListener("click", submitAnswer);

nextButton.addEventListener("click", nextQuestion);

historyButton.addEventListener("click", loadHistory);

restartButton.addEventListener("click", () => {
    resultPanel.classList.add("hidden");
    setupPanel.classList.remove("hidden");

    setupPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

$("closeReviewButton").addEventListener("click", () => {
    reviewPanel.classList.add("hidden");
});

$("historyCategory").addEventListener(
    "change",
    displayHistory
);

$("historyDifficulty").addEventListener(
    "change",
    displayHistory
);

$("historyStatus").addEventListener(
    "change",
    displayHistory
);


// ==========================================
// 21. INITIAL PAGE LOAD
// ==========================================

async function initializeInterviewPage() {
    await loadCategories();
    await loadHistory();
}

initializeInterviewPage();


// ==========================================
// 22. TOPIC-WISE PRACTICE MODE 2.3
// ==========================================


// ------------------------------------------
// TOPIC PRACTICE ELEMENTS
// ------------------------------------------

const topicCategorySelect = $("topicCategory");
const topicDifficultySelect = $("topicDifficulty");
const topicNameSelect = $("topicName");

const startTopicPracticeButton =
    $("startTopicPracticeButton");

const submitTopicAnswerButton =
    $("submitTopicAnswerButton");

const tryTopicAgainButton =
    $("tryTopicAgainButton");

const topicQuestionPanel =
    $("topicQuestionPanel");

const topicFeedbackPanel =
    $("topicFeedbackPanel");


// ------------------------------------------
// INDEPENDENT TOPIC PRACTICE STATE
// ------------------------------------------

let topicPracticeData = {};

let currentTopicPractice = null;


// ------------------------------------------
// 1. LOAD AVAILABLE TOPICS
// ------------------------------------------

async function loadTopicPracticeTopics() {

    try {

        const data = await apiRequest(
            "/api/interview/topic-practice/topics"
        );

        topicPracticeData = data.topics || {};

        topicCategorySelect.innerHTML =
            '<option value="">Select Subject</option>';

        Object.keys(topicPracticeData).forEach(category => {

            const option = document.createElement("option");

            option.value = category;
            option.textContent = category;

            topicCategorySelect.appendChild(option);

        });

        $("topicPracticeMessage").textContent = "";

    } catch (error) {

        $("topicPracticeMessage").textContent =
            error.message;

        console.error(
            "Topic loading error:",
            error
        );

    }
}


// ------------------------------------------
// 2. LOAD TOPICS FOR SELECTED SUBJECT
// ------------------------------------------

function updateTopicPracticeOptions() {

    const category = topicCategorySelect.value;

    const difficulty = topicDifficultySelect.value;

    topicNameSelect.innerHTML =
        '<option value="">Select Topic</option>';

    topicNameSelect.disabled = true;

    if (!category || !difficulty) {

        topicNameSelect.innerHTML =
            '<option value="">Select subject and difficulty first</option>';

        return;

    }

    const questions =
        topicPracticeData[category]?.[difficulty] || [];

    if (questions.length === 0) {

        topicNameSelect.innerHTML =
            '<option value="">No topics available</option>';

        return;

    }

    questions.forEach(item => {

        const option = document.createElement("option");

        option.value = item.topic_name;

        option.textContent = item.topic_name;

        topicNameSelect.appendChild(option);

    });

    topicNameSelect.disabled = false;

}


// ------------------------------------------
// 3. START TOPIC PRACTICE
// ------------------------------------------

async function startTopicPractice() {

    const category = topicCategorySelect.value;

    const difficulty = topicDifficultySelect.value;

    const topicName = topicNameSelect.value;

    if (!category || !difficulty || !topicName) {

        $("topicPracticeMessage").textContent =
            "Please select a subject, difficulty and topic.";

        return;

    }

    startTopicPracticeButton.disabled = true;

    startTopicPracticeButton.textContent =
        "Loading Question...";

    $("topicPracticeMessage").textContent = "";

    try {

        const data = await apiRequest(
            "/api/interview/topic-practice/start",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    category,
                    difficulty,
                    topic_name: topicName
                })
            }
        );

        currentTopicPractice = {
            category,
            difficulty,
            topic_name: topicName,
            question_id: data.question.id,
            question: data.question.question
        };

        $("topicQuestionLabel").textContent =
            `${category} • ${topicName}`;

        $("topicQuestionDifficulty").textContent =
            difficulty;

        $("topicQuestionText").textContent =
            data.question.question;

        $("topicAnswerInput").value = "";

        topicFeedbackPanel.classList.add("hidden");

        topicQuestionPanel.classList.remove("hidden");

        submitTopicAnswerButton.disabled = false;

        submitTopicAnswerButton.textContent =
            "Evaluate My Answer";

        topicQuestionPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        $("topicPracticeMessage").textContent =
            error.message;

        console.error(
            "Start topic practice error:",
            error
        );

    } finally {

        startTopicPracticeButton.disabled = false;

        startTopicPracticeButton.innerHTML =
            'Start Practice <span>→</span>';

    }

}


// ------------------------------------------
// 4. SUBMIT TOPIC PRACTICE ANSWER
// ------------------------------------------

async function submitTopicPracticeAnswer() {

    if (!currentTopicPractice) {
        alert("Please start a topic practice session first.");
        return;
    }

    const answer =
        $("topicAnswerInput").value.trim();

    if (!answer) {
        alert("Please enter your answer.");
        return;
    }

    if (answer.length > 10000) {
        alert("Your answer must be under 10,000 characters.");
        return;
    }

    submitTopicAnswerButton.disabled = true;

    submitTopicAnswerButton.textContent =
        "Evaluating Answer...";

    try {

        const data = await apiRequest(
            "/api/interview/topic-practice/answer",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    category:
                        currentTopicPractice.category,

                    difficulty:
                        currentTopicPractice.difficulty,

                    topic_name:
                        currentTopicPractice.topic_name,

                    question_id:
                        currentTopicPractice.question_id,

                    answer

                })
            }
        );

        $("topicScoreText").textContent =
            `Your Score: ${data.score}/${data.max_score}`;

        $("topicFeedbackText").textContent =
            data.feedback || "Your answer has been evaluated.";

        $("topicSampleAnswer").textContent =
            data.sample_answer || "No sample answer available.";

        topicFeedbackPanel.classList.remove("hidden");

        submitTopicAnswerButton.textContent =
            "Answer Evaluated";

        topicFeedbackPanel.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

        console.log(
            "Topic practice answer saved successfully."
        );

        // Refresh topic practice history.
        await loadTopicPracticeHistory();

        // Refresh AI-powered recommendations using the new score.
        await loadPersonalizedRecommendations();

    } catch (error) {

        alert(error.message);

        submitTopicAnswerButton.disabled = false;

        submitTopicAnswerButton.textContent =
            "Evaluate My Answer";

        console.error(
            "Topic practice submission error:",
            error
        );

    }

}


// ------------------------------------------
// 5. PRACTISE THE SAME TOPIC AGAIN
// ------------------------------------------

function retryTopicPractice() {

    if (!currentTopicPractice) return;

    $("topicAnswerInput").value = "";

    topicFeedbackPanel.classList.add("hidden");

    submitTopicAnswerButton.disabled = false;

    submitTopicAnswerButton.textContent =
        "Evaluate My Answer";

    $("topicAnswerInput").focus();

    topicQuestionPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// ------------------------------------------
// 6. TOPIC PRACTICE EVENT LISTENERS
// ------------------------------------------

topicCategorySelect.addEventListener(
    "change",
    updateTopicPracticeOptions
);

topicDifficultySelect.addEventListener(
    "change",
    updateTopicPracticeOptions
);

startTopicPracticeButton.addEventListener(
    "click",
    startTopicPractice
);

submitTopicAnswerButton.addEventListener(
    "click",
    submitTopicPracticeAnswer
);

tryTopicAgainButton.addEventListener(
    "click",
    retryTopicPractice
);


// ------------------------------------------
// 7. INITIALIZE TOPIC PRACTICE
// ------------------------------------------

loadTopicPracticeTopics();


// ==========================================
// 23. TOPIC PRACTICE HISTORY 2.5
// ==========================================


// ------------------------------------------
// 1. LOAD AND DISPLAY TOPIC PRACTICE HISTORY
// ------------------------------------------

async function loadTopicPracticeHistory() {

    const historyList = $("topicHistoryList");
    const historyMessage = $("topicHistoryMessage");
    const totalElement = $("topicHistoryTotal");

    // Check whether the history HTML elements exist.
    if (!historyList) {
        console.warn("Topic history list element was not found.");
        return;
    }

    historyList.textContent = "Loading topic practice history...";

    if (historyMessage) {
        historyMessage.textContent = "";
    }

    try {

        // Read selected filters.
        const category =
            $("topicHistoryCategory")?.value || "";

        const difficulty =
            $("topicHistoryDifficulty")?.value || "";

        // Build API query parameters.
        const params = new URLSearchParams();

        if (category) {
            params.append("category", category);
        }

        if (difficulty) {
            params.append("difficulty", difficulty);
        }

        const queryString = params.toString();

        const url = queryString
            ? `/api/interview/topic-practice/history?${queryString}`
            : "/api/interview/topic-practice/history";

        // Request history from Flask.
        const data = await apiRequest(url);

        const history = Array.isArray(data.history)
            ? data.history
            : [];

        // Update total attempts.
        if (totalElement) {
            totalElement.textContent =
                data.total ?? history.length;
        }

        // Clear previous records.
        historyList.innerHTML = "";

        // Empty state.
        if (history.length === 0) {

            historyList.textContent =
                "No topic practice attempts found. Start practising a topic to see your history.";

            if (historyMessage) {
                historyMessage.textContent =
                    "No records found for the selected filters.";
            }

            return;
        }

        // Display every history record.
        history.forEach((item, index) => {

            const card = document.createElement("article");

            card.className = "history-item topic-history-item";

            // Topic title.
            const title = document.createElement("h3");

            title.textContent =
                item.topic_name || "Technical Topic";

            // Subject and difficulty.
            const category = document.createElement("p");

            category.textContent =
                `${item.category || "Unknown Subject"} • ` +
                `${item.difficulty || "Unknown Difficulty"}`;

            // Score.
            const score = Number(item.score) || 0;

            const maximum = Number(item.max_score) || 5;

            const percentage = maximum > 0
                ? Math.round((score / maximum) * 100)
                : 0;

            const scoreText = document.createElement("p");

            scoreText.textContent =
                `Score: ${score}/${maximum} • ${percentage}%`;

            // Question.
            const questionHeading =
                document.createElement("h4");

            questionHeading.textContent = "Question";

            const question = document.createElement("p");

            question.textContent =
                item.question_text || "Question unavailable.";

            // User answer.
            const answerHeading =
                document.createElement("h4");

            answerHeading.textContent = "Your Answer";

            const answer = document.createElement("p");

            answer.textContent =
                item.user_answer || "No answer recorded.";

            // Feedback.
            const feedbackHeading =
                document.createElement("h4");

            feedbackHeading.textContent = "Feedback";

            const feedback = document.createElement("p");

            feedback.textContent =
                item.feedback || "Feedback unavailable.";

            // Date.
            const date = document.createElement("p");

            date.textContent =
                `Date: ${item.created_at || "Not available"}`;

            // Sample answer toggle.
            const sampleButton =
                document.createElement("button");

            sampleButton.type = "button";
            sampleButton.className = "secondary-button";
            sampleButton.textContent = "Show Sample Answer";

            const sampleAnswer =
                document.createElement("p");

            sampleAnswer.className = "topic-history-sample hidden";

            sampleAnswer.textContent =
                item.sample_answer || "No sample answer available.";

            sampleButton.addEventListener("click", () => {

                const isHidden =
                    sampleAnswer.classList.toggle("hidden");

                sampleButton.textContent = isHidden
                    ? "Show Sample Answer"
                    : "Hide Sample Answer";

            });

            // Add all elements to the history card.
            card.append(
                title,
                category,
                scoreText,
                questionHeading,
                question,
                answerHeading,
                answer,
                feedbackHeading,
                feedback,
                date,
                sampleButton,
                sampleAnswer
            );

            historyList.appendChild(card);

        });

        if (historyMessage) {
            historyMessage.textContent =
                `Successfully loaded ${history.length} practice records.`;
        }

    } catch (error) {

        historyList.textContent =
            "Unable to load topic practice history.";

        if (historyMessage) {
            historyMessage.textContent = error.message;
        }

        console.error(
            "Topic practice history error:",
            error
        );

    }

}


// ------------------------------------------
// 2. TOPIC HISTORY FILTERS
// ------------------------------------------

const topicHistoryCategory =
    $("topicHistoryCategory");

const topicHistoryDifficulty =
    $("topicHistoryDifficulty");

const refreshTopicHistoryButton =
    $("refreshTopicHistoryButton");


if (topicHistoryCategory) {

    topicHistoryCategory.addEventListener(
        "change",
        loadTopicPracticeHistory
    );

}


if (topicHistoryDifficulty) {

    topicHistoryDifficulty.addEventListener(
        "change",
        loadTopicPracticeHistory
    );

}


if (refreshTopicHistoryButton) {

    refreshTopicHistoryButton.addEventListener(
        "click",
        loadTopicPracticeHistory
    );

}


// ------------------------------------------
// 3. LOAD HISTORY WHEN PAGE OPENS
// ------------------------------------------

loadTopicPracticeHistory();


// ==========================================
// 24. AI-POWERED PERSONALIZED RECOMMENDATIONS 1.0
// ==========================================


// ------------------------------------------
// 1. LOAD PERSONALIZED RECOMMENDATIONS
// ------------------------------------------

async function loadPersonalizedRecommendations() {

    const message =
        $("personalizedRecommendationsMessage");

    const refreshButton =
        $("refreshPersonalizedRecommendationsButton");

    const recommendationList =
        $("personalizedRecommendationList");

    const weakestContainer =
        $("weakestTopicContent");

    const subjectContainer =
        $("recommendationSubjectPerformance");

    if (!recommendationList) {
        console.warn(
            "Personalized recommendations HTML elements not found."
        );
        return;
    }

    if (message) {
        message.textContent =
            "Analysing your interview performance...";
    }

    if (refreshButton) {
        refreshButton.disabled = true;
        refreshButton.textContent = "Analysing...";
    }

    try {

        const data = await apiRequest(
            "/api/interview/personalized-recommendations"
        );

        const summary = data.summary || {};

        const recommendations =
            Array.isArray(data.recommendations)
                ? data.recommendations
                : [];

        const subjectPerformance =
            Array.isArray(data.subject_performance)
                ? data.subject_performance
                : [];


        // ----------------------------------
        // 2. UPDATE PERFORMANCE SUMMARY
        // ----------------------------------

        $("recommendedTotalTopics").textContent =
            summary.total_topics_practised ?? 0;

        $("recommendedTotalAttempts").textContent =
            summary.total_practice_attempts ?? 0;

        $("recommendedAverageScore").textContent =
            `${Number(
                summary.overall_average_percentage || 0
            ).toFixed(1)}%`;

        $("recommendedTotalInterviews").textContent =
            summary.total_mock_interviews ?? 0;


        // ----------------------------------
        // 3. DISPLAY WEAKEST TOPIC
        // ----------------------------------

        if (weakestContainer) {

            weakestContainer.innerHTML = "";

            const weakest = data.weakest_topic;

            if (!weakest) {

                weakestContainer.textContent =
                    "No topic practice records found yet. Start practising to identify your weakest topic.";

            } else {

                const heading =
                    document.createElement("h4");

                heading.textContent =
                    weakest.topic_name;

                const details =
                    document.createElement("p");

                details.textContent =
                    `${weakest.category} • ${weakest.difficulty}`;

                const score =
                    document.createElement("p");

                score.textContent =
                    `Average Performance: ${
                        Number(
                            weakest.average_percentage || 0
                        ).toFixed(1)
                    }%`;

                const priority =
                    document.createElement("span");

                priority.textContent =
                    `${weakest.priority} Priority`;

                priority.className =
                    weakest.priority === "High"
                        ? "priority-high"
                        : weakest.priority === "Medium"
                            ? "priority-medium"
                            : "priority-low";

                const advice =
                    document.createElement("p");

                advice.textContent =
                    weakest.action ||
                    "Continue practising this topic.";

                weakestContainer.append(
                    heading,
                    details,
                    score,
                    priority,
                    advice
                );

            }
        }


        // ----------------------------------
        // 4. DISPLAY TOPIC RECOMMENDATIONS
        // ----------------------------------

        recommendationList.innerHTML = "";

        if (recommendations.length === 0) {

            recommendationList.textContent =
                "No topic recommendations available yet. Complete some topic-wise practice sessions first.";

        } else {

            recommendations.forEach(item => {

                const card =
                    document.createElement("article");

                card.className =
                    "recommendation-topic";

                const heading =
                    document.createElement("h4");

                heading.textContent =
                    item.topic_name;

                const subject =
                    document.createElement("p");

                subject.textContent =
                    `${item.category} • ${item.difficulty}`;

                const attempts =
                    document.createElement("p");

                attempts.textContent =
                    `Practice Attempts: ${item.attempts}`;

                const percentage =
                    Math.min(
                        100,
                        Math.max(
                            0,
                            Number(item.average_percentage) || 0
                        )
                    );

                const score =
                    document.createElement("p");

                score.textContent =
                    `Average Score: ${percentage.toFixed(1)}%`;

                const priority =
                    document.createElement("span");

                priority.textContent =
                    `${item.priority} Priority`;

                priority.className =
                    item.priority === "High"
                        ? "priority-high"
                        : item.priority === "Medium"
                            ? "priority-medium"
                            : "priority-low";

                const progress =
                    document.createElement("div");

                progress.className =
                    "recommendation-progress";

                const fill =
                    document.createElement("div");

                fill.className =
                    "recommendation-progress-fill";

                fill.style.width =
                    `${percentage}%`;

                progress.appendChild(fill);

                const action =
                    document.createElement("p");

                action.textContent =
                    item.action ||
                    "Continue practising this topic.";

                card.append(
                    heading,
                    subject,
                    attempts,
                    score,
                    priority,
                    progress,
                    action
                );

                recommendationList.appendChild(card);

            });

        }


        // ----------------------------------
        // 5. DISPLAY SUBJECT PERFORMANCE
        // ----------------------------------

        if (subjectContainer) {

            subjectContainer.innerHTML = "";

            if (subjectPerformance.length === 0) {

                subjectContainer.textContent =
                    "Complete mock interviews to see your subject-wise performance.";

            } else {

                subjectPerformance.forEach(item => {

                    const card =
                        document.createElement("article");

                    card.className =
                        "recommendation-topic";

                    const heading =
                        document.createElement("h4");

                    heading.textContent =
                        item.category;

                    const interviews =
                        document.createElement("p");

                    interviews.textContent =
                        `Completed Interviews: ${
                            item.total_interviews
                        }`;

                    const percentage =
                        Math.min(
                            100,
                            Math.max(
                                0,
                                Number(item.average_percentage) || 0
                            )
                        );

                    const score =
                        document.createElement("p");

                    score.textContent =
                        `Average Score: ${percentage.toFixed(1)}%`;

                    const progress =
                        document.createElement("div");

                    progress.className =
                        "recommendation-progress";

                    const fill =
                        document.createElement("div");

                    fill.className =
                        "recommendation-progress-fill";

                    fill.style.width =
                        `${percentage}%`;

                    progress.appendChild(fill);

                    card.append(
                        heading,
                        interviews,
                        score,
                        progress
                    );

                    subjectContainer.appendChild(card);

                });

            }
        }


        if (message) {
            message.textContent =
                "Your personalized recommendations have been updated successfully.";
        }

        console.log(
            "Personalized recommendations loaded:",
            data
        );

    } catch (error) {

        if (message) {
            message.textContent =
                error.message;
        }

        recommendationList.textContent =
            "Unable to load personalized recommendations.";

        console.error(
            "Personalized recommendations error:",
            error
        );

    } finally {

        if (refreshButton) {
            refreshButton.disabled = false;
            refreshButton.textContent =
                "Refresh Recommendations";
        }

    }

}


// ------------------------------------------
// 6. REFRESH BUTTON
// ------------------------------------------

const refreshPersonalizedRecommendationsButton =
    $("refreshPersonalizedRecommendationsButton");

if (refreshPersonalizedRecommendationsButton) {

    refreshPersonalizedRecommendationsButton.addEventListener(
        "click",
        loadPersonalizedRecommendations
    );

}


// ------------------------------------------
// 7. LOAD RECOMMENDATIONS WHEN PAGE OPENS
// ------------------------------------------

loadPersonalizedRecommendations();
