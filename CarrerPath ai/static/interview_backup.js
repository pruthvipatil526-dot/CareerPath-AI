
// ==========================================
// CAREERPATH AI - INTERVIEW DASHBOARD 2.0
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
        throw new Error(data.message || `Request failed (${response.status}).`);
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

    categoryFilter.innerHTML = '<option value="">All Subjects</option>';
    difficultyFilter.innerHTML = '<option value="">All Difficulties</option>';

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
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ category, difficulty })
        });

        if (!Array.isArray(data.questions) || data.questions.length === 0) {
            throw new Error("No questions are available for this selection.");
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

        interviewPanel.scrollIntoView({ behavior: "smooth", block: "start" });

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
            headers: { "Content-Type": "application/json" },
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

        $("scoreText").textContent = `Score: ${score}/${maxScore}`;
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

        // Save the latest attempt data for a fresh dashboard load.
        if (attemptId) {
            delete attemptDetailsCache[attemptId];
        }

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

    loadHistory();
    resultPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}


// ==========================================
// 8. SCORE HELPERS
// ==========================================

function getPercentage(item) {
    const score = Number(item.total_score) || 0;
    const maximum = Number(item.max_score) || 0;

    if (maximum <= 0) return 0;

    return Math.min(100, Math.max(0, (score / maximum) * 100));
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

        // Fetch each attempt's saved answers to determine completion accurately.
        const enrichedAttempts = await Promise.all(
            attempts.map(async attempt => {
                try {
                    const details = await getAttemptDetails(attempt.id);
                    const answers = Array.isArray(details.answers)
                        ? details.answers
                        : [];

                    const totalQuestions = Number(attempt.total_questions) || 0;

                    return {
                        ...attempt,
                        savedAnswerCount: answers.length,
                        completionStatus:
                            totalQuestions > 0 && answers.length >= totalQuestions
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
// 10. UPDATE PERFORMANCE DASHBOARD
// ==========================================

function updateDashboard(attempts) {
    const completed = attempts.filter(isAttemptComplete);

    const percentages = completed.map(getPercentage);

    const average = percentages.length
        ? percentages.reduce((sum, value) => sum + value, 0) / percentages.length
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
// 11. SCORE PROGRESSION CHART
// ==========================================

function updateProgressChart(attempts) {
    const canvas = $("progressChart");

    if (!canvas || typeof Chart === "undefined") return;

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
                    grid: { color: "rgba(255,255,255,0.07)" }
                },
                x: {
                    ticks: { color: "#aeb5ca" },
                    grid: { display: false }
                }
            },
            plugins: {
                legend: {
                    labels: { color: "#e5e7eb" }
                }
            }
        }
    });
}


// ==========================================
// 12. SUBJECT-WISE PERFORMANCE
// ==========================================

function calculateAverages(attempts, property) {
    const groups = {};

    attempts.forEach(item => {
        const name = item[property] || "Other";

        if (!groups[name]) {
            groups[name] = { total: 0, count: 0 };
        }

        groups[name].total += getPercentage(item);
        groups[name].count++;
    });

    return Object.entries(groups).map(([name, values]) => ({
        name,
        average: values.total / values.count,
        count: values.count
    }));
}


function updateSubjectChart(attempts) {
    const canvas = $("subjectChart");

    if (!canvas || typeof Chart === "undefined") return;

    if (subjectChartInstance) {
        subjectChartInstance.destroy();
    }

    const results = calculateAverages(attempts, "category");

    subjectChartInstance = new Chart(canvas, {
        type: "bar",
        data: {
            labels: results.map(item => item.name),
            datasets: [{
                label: "Average Score",
                data: results.map(item => item.average),
                backgroundColor: "rgba(59, 130, 246, 0.75)",
                borderColor: "#60a5fa",
                borderWidth: 1,
                borderRadius: 8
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
                    grid: { color: "rgba(255,255,255,0.07)" }
                },
                x: {
                    ticks: { color: "#aeb5ca" },
                    grid: { display: false }
                }
            },
            plugins: {
                legend: {
                    labels: { color: "#e5e7eb" }
                }
            }
        }
    });
}


// ==========================================
// 13. DIFFICULTY-WISE PERFORMANCE
// ==========================================

function updateDifficultyChart(attempts) {
    const canvas = $("difficultyChart");

    if (!canvas || typeof Chart === "undefined") return;

    if (difficultyChartInstance) {
        difficultyChartInstance.destroy();
    }

    const results = calculateAverages(attempts, "difficulty");

    difficultyChartInstance = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: results.map(item => item.name),
            datasets: [{
                label: "Average Score",
                data: results.map(item => item.average),
                backgroundColor: ["#8b5cf6", "#3b82f6", "#06b6d4"],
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
 // MONTHLY PERFORMANCE TRACKING
 // ==========================================

function updateMonthlyPerformanceChart(attempts) {
    const canvas = $("monthlyPerformanceChart");

    if (!canvas || typeof Chart === "undefined") return;

    if (monthlyChartInstance) {
        monthlyChartInstance.destroy();
    }

    const monthlyData = {};

    attempts.forEach(attempt => {
        if (!attempt.created_at) return;

        // Support MySQL timestamps and ISO date strings.
        const dateValue = String(attempt.created_at).replace(" ", "T");
        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) return;

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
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
            labels: labels,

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
// 14. PERSONALIZED IMPROVEMENT SUGGESTIONS
// ==========================================

function generateRecommendations(attempts) {
    const container = $("recommendations");
    container.innerHTML = "";

    if (attempts.length === 0) {
        container.textContent =
            "Complete an interview to receive personalized suggestions.";
        return;
    }

    const subjects = calculateAverages(attempts, "category");
    subjects.sort((a, b) => a.average - b.average);

    const weakest = subjects[0];

    const heading = document.createElement("h4");
    heading.textContent = `Priority subject: ${weakest.name}`;

    const score = document.createElement("p");
    score.textContent =
        `Your average score in ${weakest.name} is ${Math.round(weakest.average)}%.`;

    const suggestion = document.createElement("p");

    if (weakest.average < 40) {
        suggestion.textContent =
            "Start by revising the fundamentals. Practise basic definitions and explain each concept in your own words.";
    } else if (weakest.average < 70) {
        suggestion.textContent =
            "Revise important concepts, practise intermediate questions, and include examples in your explanations.";
    } else {
        suggestion.textContent =
            "Your performance is strong. Continue practising challenging questions and reviewing small gaps in your answers.";
    }

    container.append(heading, score, suggestion);

    // Analyse question-level scores from saved answers.
    const topicScores = {};

    attempts.forEach(attempt => {
        const details = attemptDetailsCache[String(attempt.id)];
        if (!details || !Array.isArray(details.answers)) return;

        details.answers.forEach(answer => {
            const question = answer.question_text || "Technical concept";
            const maximum = Number(answer.max_score) || 0;
            const earned = Number(answer.score) || 0;

            if (maximum <= 0) return;

            if (!topicScores[question]) {
                topicScores[question] = { total: 0, maximum: 0 };
            }

            topicScores[question].total += earned;
            topicScores[question].maximum += maximum;
        });
    });

    const weakTopics = Object.entries(topicScores)
        .map(([question, values]) => ({
            question,
            percentage: (values.total / values.maximum) * 100
        }))
        .filter(item => item.percentage < 60)
        .sort((a, b) => a.percentage - b.percentage)
        .slice(0, 3);

    if (weakTopics.length) {
        const topicHeading = document.createElement("h4");
        topicHeading.textContent = "Topics to revise";

        const list = document.createElement("ul");

        weakTopics.forEach(topic => {
            const li = document.createElement("li");
            li.textContent =
                `${topic.question} — ${Math.round(topic.percentage)}%`;
            list.appendChild(li);
        });

        container.append(topicHeading, list);
    }
}


// ==========================================
// 15. HISTORY FILTERING AND DISPLAY
// ==========================================

function displayHistory() {
    const historyList = $("historyList");

    const categoryFilter = $("historyCategory").value;
    const difficultyFilter = $("historyDifficulty").value;
    const statusFilter = $("historyStatus").value;

    historyList.innerHTML = "";

    const filtered = interviewAttempts.filter(item => {
        const categoryMatches =
            !categoryFilter || item.category === categoryFilter;

        const difficultyMatches =
            !difficultyFilter || item.difficulty === difficultyFilter;

        const statusMatches =
            !statusFilter || item.completionStatus === statusFilter;

        return categoryMatches && difficultyMatches && statusMatches;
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
        title.textContent = item.category || "Interview";

        const status = document.createElement("span");
        status.className = `status-pill ${item.completionStatus}`;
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
        const totalQuestions = Number(item.total_questions) || 0;

        answered.textContent =
            item.savedAnswerCount === null
                ? `Questions: ${totalQuestions} • Answer count unavailable`
                : `Answered: ${item.savedAnswerCount}/${totalQuestions}`;

        const date = document.createElement("p");
        date.textContent = `Date: ${item.created_at || "Not available"}`;

        const reviewButton = document.createElement("button");
        reviewButton.type = "button";
        reviewButton.className = "secondary-button";
        reviewButton.textContent = "Review Answers";

        reviewButton.addEventListener("click", () => {
            loadAttemptReview(item.id);
        });

        card.append(title, status, details, answered, date, reviewButton);
        historyList.appendChild(card);
    });
}


// ==========================================
// 16. REVIEW AN INTERVIEW ATTEMPT
// ==========================================

async function loadAttemptReview(id) {
    const reviewContent = $("reviewContent");

    reviewPanel.classList.remove("hidden");
    reviewContent.textContent = "Loading interview review...";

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
            `Score: ${attempt.total_score}/${attempt.max_score} (${Math.round(getPercentage(attempt))}%)`;

        summary.append(heading, score);
        reviewContent.appendChild(summary);

        const answers = Array.isArray(data.answers) ? data.answers : [];

        if (answers.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "No answers have been saved for this attempt.";
            reviewContent.appendChild(empty);
        }

        answers.forEach((answer, index) => {
            const card = document.createElement("article");
            card.className = "review-answer";

            const question = document.createElement("h3");
            question.textContent =
                `Question ${index + 1}: ${answer.question_text || "Question"}`;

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

            card.append(question, userAnswer, scoreText, feedback, sample);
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
// 17. EVENT LISTENERS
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

$("historyCategory").addEventListener("change", displayHistory);
$("historyDifficulty").addEventListener("change", displayHistory);
$("historyStatus").addEventListener("change", displayHistory);


// ==========================================
// 18. INITIAL PAGE LOAD
// ==========================================

async function initializeInterviewPage() {
    await loadCategories();
    await loadHistory();
}

initializeInterviewPage();
