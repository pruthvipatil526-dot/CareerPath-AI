
// ==========================================
// CAREERPATH AI - COMPLETE FRONTEND JAVASCRIPT
// ==========================================


// ==========================================
// 1. GLOBAL VARIABLES
// ==========================================

let skillChartInstance = null;


// ==========================================
// 2. HELPER FUNCTION
// ==========================================

async function fetchJSON(url, options = {}) {

    const response = await fetch(url, options);

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("Invalid response received from server.");
    }

    if (!response.ok) {
        throw new Error(
            data.message ||
            data.error ||
            ("Request failed (" + response.status + ")")
        );
    }

    return data;
}


// ==========================================
// 3. CLEAR SKILL IMPROVEMENT PLAN
// ==========================================

function clearSkillImprovementPlan(messageText) {

    const results =
        document.getElementById("skillPlanResults");

    const message =
        document.getElementById("skillPlanMessage");

    const content =
        document.getElementById("skillPlanContent");

    if (results) results.hidden = true;

    if (content) content.replaceChildren();

    if (message && messageText) {
        message.textContent = messageText;
    }
}


// ==========================================
// 4. TEST FLASK AND MYSQL CONNECTION
// ==========================================

async function testBackend() {

    try {

        const data = await fetchJSON("/api/test");

        console.log("Backend:", data.message);

    } catch (error) {

        console.error("Backend connection failed:", error);
    }
}


// ==========================================
// 5. LOAD LATEST ASSESSMENT RESULTS
// ==========================================

async function loadAssessmentResults() {

    const resultsContent =
        document.getElementById("resultsContent");

    if (!resultsContent) return;

    try {

        resultsContent.textContent =
            "Loading your results...";

        const data =
            await fetchJSON("/api/assessment/latest");

        if (data.status === "empty") {

            resultsContent.textContent =
                "You have not submitted an assessment yet.";

            return;
        }

        if (
            data.status !== "success" ||
            !data.assessment
        ) {
            throw new Error("Invalid assessment response.");
        }

        const assessment = data.assessment;

        resultsContent.replaceChildren();

        const summaryCard =
            document.createElement("div");

        summaryCard.className = "results-card";

        const title = document.createElement("h3");
        title.textContent = "Your Assessment Summary";

        const score = document.createElement("h2");

        score.textContent =
            assessment.mcq_score + "/" +
            assessment.mcq_total;

        const scoreLabel = document.createElement("p");
        scoreLabel.textContent = "MCQ Score";

        const career = document.createElement("p");

        career.textContent =
            "Career Interest: " +
            (assessment.career_interest || "Not specified");

        const date = document.createElement("p");

        date.textContent =
            "Assessment Date: " +
            (assessment.created_at || "Not available");

        summaryCard.append(
            title,
            score,
            scoreLabel,
            career,
            date
        );

        resultsContent.appendChild(summaryCard);

        const skillsHeading = document.createElement("h3");
        skillsHeading.textContent = "Your Skill Ratings";

        resultsContent.appendChild(skillsHeading);

        const skills = [
            { name: "Python", key: "python_rating" },
            { name: "Java", key: "java_rating" },
            { name: "HTML and CSS", key: "html_css_rating" },
            { name: "JavaScript", key: "javascript_rating" },
            { name: "SQL", key: "sql_rating" },
            { name: "Problem Solving", key: "problem_solving_rating" }
        ];

        const skillsContainer =
            document.createElement("div");

        skillsContainer.className = "skills-results";

        skills.forEach(skill => {

            const rating = Number(assessment[skill.key]);

            if (
                !Number.isInteger(rating) ||
                rating < 1 ||
                rating > 5
            ) {
                return;
            }

            const skillItem =
                document.createElement("div");

            skillItem.className = "skill-result";

            const skillName = document.createElement("p");
            skillName.textContent = skill.name;

            const ratingText = document.createElement("span");
            ratingText.textContent = rating + "/5";

            const progressBackground =
                document.createElement("div");

            progressBackground.className =
                "progress-background";

            const progressBar =
                document.createElement("div");

            progressBar.className = "progress-bar";

            progressBar.style.width =
                (rating * 20) + "%";

            progressBackground.appendChild(progressBar);

            skillItem.append(
                skillName,
                ratingText,
                progressBackground
            );

            skillsContainer.appendChild(skillItem);
        });

        resultsContent.appendChild(skillsContainer);

    } catch (error) {

        console.error("Assessment results error:", error);

        resultsContent.textContent =
            "Unable to load your results. Please try again.";
    }
}


// ==========================================
// 6. VISUAL SKILL ANALYSIS - RADAR CHART
// ==========================================

async function loadSkillChart() {

    const canvas =
        document.getElementById("skillChart");

    const message =
        document.getElementById("skillChartMessage");

    if (!canvas) {
        console.error("Skill chart canvas not found.");
        return;
    }

    if (typeof Chart === "undefined") {

        if (message) {
            message.textContent =
                "Chart.js could not be loaded. Check your internet connection.";
        }

        console.error("Chart.js is not loaded.");
        return;
    }

    try {

        if (message) {
            message.textContent = "Loading skill chart...";
        }

        const data =
            await fetchJSON("/api/assessment/latest");

        if (data.status === "empty") {

            const existingChart = Chart.getChart(canvas);

            if (existingChart) {
                existingChart.destroy();
            }

            skillChartInstance = null;

            if (message) {
                message.textContent =
                    "Complete your assessment to view your skill chart.";
            }

            return;
        }

        if (
            data.status !== "success" ||
            !data.assessment
        ) {
            throw new Error("Invalid assessment response.");
        }

        const assessment = data.assessment;

        const labels = [
            "Python",
            "Java",
            "HTML & CSS",
            "JavaScript",
            "SQL",
            "Problem Solving"
        ];

        const keys = [
            "python_rating",
            "java_rating",
            "html_css_rating",
            "javascript_rating",
            "sql_rating",
            "problem_solving_rating"
        ];

        const ratings = keys.map(key =>
            Number(assessment[key])
        );

        if (ratings.some(value =>
            !Number.isInteger(value) ||
            value < 1 ||
            value > 5
        )) {
            throw new Error(
                "Some skill ratings are missing or invalid."
            );
        }

        const existingChart = Chart.getChart(canvas);

        if (existingChart) {
            existingChart.destroy();
        }

        skillChartInstance = new Chart(canvas, {

            type: "radar",

            data: {

                labels: labels,

                datasets: [{

                    label: "Your Skill Level",

                    data: ratings,

                    backgroundColor:
                        "rgba(168, 85, 247, 0.65)",

                    borderColor: "#ff00ff",

                    borderWidth: 5,

                    fill: true,

                    pointBackgroundColor: "#ec4899",

                    pointBorderColor: "#ffffff",

                    pointBorderWidth: 2,

                    pointRadius: 10,

                    pointHoverRadius: 12,

                    pointHitRadius: 14
                }]
            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                animation: {
                    duration: 800
                },

                elements: {
                    line: {
                        tension: 0
                    }
                },

                scales: {

                    r: {

                        min: 0,
                        max: 5,
                        beginAtZero: true,

                        ticks: {
                            stepSize: 1,
                            color: "#ffffff",
                            backdropColor: "transparent"
                        },

                        grid: {
                            display: true,
                            color: "rgba(255,255,255,0.3)"
                        },

                        angleLines: {
                            display: true,
                            color: "rgba(255,255,255,0.3)"
                        },

                        pointLabels: {
                            display: true,
                            color: "#ffffff",

                            font: {
                                size: 13,
                                weight: "bold"
                            }
                        }
                    }
                },

                plugins: {

                    legend: {

                        display: true,

                        labels: {

                            color: "#ffffff",

                            font: {
                                size: 13
                            }
                        }
                    },

                    tooltip: {
                        enabled: true
                    }
                }
            }
        });

        if (message) {
            message.textContent =
                "Your skill analysis is ready!";
        }

        console.log("Skill chart loaded:", ratings);

    } catch (error) {

        console.error("Skill chart error:", error);

        if (message) {
            message.textContent = error.message;
        }
    }
}


// ==========================================
// 7. LOAD CAREER RECOMMENDATIONS
// ==========================================

async function loadCareerRecommendations() {

    const content =
        document.getElementById("recommendationsContent");

    if (!content) return;

    try {

        content.textContent =
            "Generating your career recommendations...";

        const data =
            await fetchJSON("/api/career-recommendations");

        if (data.status === "empty") {

            content.textContent =
                "Complete your skills assessment to receive career recommendations.";

            return;
        }

        if (
            data.status !== "success" ||
            !Array.isArray(data.recommendations)
        ) {
            throw new Error(
                "Invalid career recommendation response."
            );
        }

        content.replaceChildren();

        if (data.recommendations.length === 0) {

            content.textContent =
                "No career recommendations available.";

            return;
        }

        const grid = document.createElement("div");
        grid.className = "career-grid";

        data.recommendations.forEach((item, index) => {

            const card = document.createElement("div");
            card.className = "career-card";

            const rank = document.createElement("span");
            rank.textContent = "#" + (index + 1);

            const careerName = document.createElement("h3");

            careerName.textContent =
                item.career || "Career";

            const score = document.createElement("p");

            const matchScore = Number(item.score);

            score.textContent =
                "Skill Match: " +
                (
                    Number.isFinite(matchScore)
                        ? matchScore
                        : 0
                ) + "%";

            const description = document.createElement("p");

            description.textContent =
                item.description ||
                "Explore this career path.";

            const button = document.createElement("button");

            button.type = "button";
            button.className = "primary-button";
            button.textContent = "View Details";

            button.addEventListener("click", () => {

                if (item.career) {
                    loadCareerDetails(item.career);
                }
            });

            card.append(
                rank,
                careerName,
                score,
                description,
                button
            );

            grid.appendChild(card);
        });

        content.appendChild(grid);

        console.log("Career recommendations loaded.");

    } catch (error) {

        console.error("Career recommendation error:", error);

        content.textContent =
            "Unable to load career recommendations. Please try again.";
    }
}


// ==========================================
// 8. LOAD CAREER DETAILS
// ==========================================

async function loadCareerDetails(careerName) {

    const section =
        document.getElementById("careerDetails");

    const content =
        document.getElementById("careerDetailsContent");

    if (!section || !content) return;

    try {

        section.hidden = false;

        content.textContent = "Loading career details...";

        const data = await fetchJSON(
            "/api/career-details/" +
            encodeURIComponent(careerName)
        );

        if (
            data.status !== "success" ||
            !data.career
        ) {
            throw new Error(
                "Invalid career details response."
            );
        }

        const career = data.career;

        if (!Array.isArray(career.roadmap)) {
            throw new Error(
                "Career roadmap is unavailable."
            );
        }

        const progressData = await fetchJSON(
            "/api/career-progress?career=" +
            encodeURIComponent(careerName)
        );

        if (
            progressData.status !== "success" ||
            !Array.isArray(progressData.progress)
        ) {
            throw new Error(
                "Invalid career progress response."
            );
        }

        const completedSteps = new Set(
            progressData.progress
                .filter(item => Boolean(item.is_completed))
                .map(item => item.roadmap_step)
        );

        content.replaceChildren();

        function addHeading(text) {

            const heading = document.createElement("h3");
            heading.textContent = text;

            content.appendChild(heading);
        }

        function addParagraph(text) {

            const paragraph = document.createElement("p");
            paragraph.textContent = text;

            content.appendChild(paragraph);
        }

        function addList(items) {

            const list = document.createElement("ul");

            if (
                !Array.isArray(items) ||
                items.length === 0
            ) {

                const item = document.createElement("li");

                item.textContent = "Information not available.";

                list.appendChild(item);

            } else {

                items.forEach(value => {

                    const item = document.createElement("li");

                    item.textContent = String(value);

                    list.appendChild(item);
                });
            }

            content.appendChild(list);
        }

        addHeading(data.career_name || careerName);

        addParagraph(
            career.overview || "No overview available."
        );

        addHeading("Required Skills");

        addList(career.skills);

        addHeading("Learning Roadmap");

        const roadmapContainer =
            document.createElement("div");

        roadmapContainer.className = "roadmap-container";

        const progressText = document.createElement("p");

        const progressBackground =
            document.createElement("div");

        progressBackground.className = "progress-bar";

        const progressFill = document.createElement("div");

        progressFill.className = "progress-fill";

        progressBackground.appendChild(progressFill);

        roadmapContainer.append(
            progressText,
            progressBackground
        );

        function updateProgress() {

            const total = career.roadmap.length;

            const completed = completedSteps.size;

            const percentage = total > 0
                ? Math.round((completed / total) * 100)
                : 0;

            progressText.textContent =
                completed + "/" + total +
                " steps completed (" + percentage + "%)";

            progressFill.style.width =
                percentage + "%";
        }

        career.roadmap.forEach((step, index) => {

            const item = document.createElement("div");
            item.className = "roadmap-item";

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.id = "roadmap-step-" + index;

            checkbox.checked = completedSteps.has(step);

            const label = document.createElement("label");

            label.htmlFor = checkbox.id;
            label.textContent = " " + step;

            if (checkbox.checked) {
                label.style.textDecoration = "line-through";
            }

            checkbox.addEventListener(
                "change",
                async () => {

                    const newStatus = checkbox.checked;

                    checkbox.disabled = true;

                    try {

                        const saveData = await fetchJSON(
                            "/api/career-progress",
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type": "application/json"
                                },

                                body: JSON.stringify({
                                    career_name: careerName,
                                    roadmap_step: step,
                                    is_completed: newStatus
                                })
                            }
                        );

                        if (saveData.status !== "success") {
                            throw new Error(
                                saveData.message ||
                                "Unable to save progress."
                            );
                        }

                        if (newStatus) {

                            completedSteps.add(step);

                            label.style.textDecoration =
                                "line-through";

                        } else {

                            completedSteps.delete(step);

                            label.style.textDecoration = "none";
                        }

                        updateProgress();

                        console.log("Progress saved:", step);

                    } catch (error) {

                        console.error(
                            "Progress save error:",
                            error
                        );

                        checkbox.checked = !newStatus;

                        alert(error.message);

                    } finally {

                        checkbox.disabled = false;
                    }
                }
            );

            item.append(checkbox, label);

            roadmapContainer.appendChild(item);
        });

        updateProgress();

        content.appendChild(roadmapContainer);

        addHeading("Project Ideas");
        addList(career.projects);

        addHeading("Related Job Roles");
        addList(career.jobs);

        const backButton = document.createElement("button");

        backButton.type = "button";
        backButton.className = "primary-button";
        backButton.textContent = "Back to Recommendations";

        backButton.addEventListener("click", () => {

            section.hidden = true;

            document.getElementById("careerRecommendations")
                ?.scrollIntoView({ behavior: "smooth" });
        });

        content.appendChild(backButton);

        section.scrollIntoView({ behavior: "smooth" });

        console.log("Career details loaded:", careerName);

    } catch (error) {

        console.error("Career details error:", error);

        content.textContent =
            error.message ||
            "Unable to load career details.";
    }
}


// ==========================================
// 9. CAREER SKILL GAP ANALYSIS
// ==========================================

async function loadSkillGapAnalysis() {

    const careerSelect =
        document.getElementById("skillGapCareer");

    const button =
        document.getElementById("analyzeSkillGapButton");

    const message =
        document.getElementById("skillGapMessage");

    const results =
        document.getElementById("skillGapResults");

    const readiness =
        document.getElementById("skillGapReadiness");

    const readinessBar =
        document.getElementById("skillGapReadinessBar");

    const careerNameElement =
        document.getElementById("skillGapCareerName");

    const skillsContainer =
        document.getElementById("skillGapSkills");

    if (
        !careerSelect ||
        !button ||
        !message ||
        !results ||
        !readiness ||
        !readinessBar ||
        !careerNameElement ||
        !skillsContainer
    ) {
        console.error("Skill gap HTML elements are missing.");
        return;
    }

    const careerName = careerSelect.value;

    if (!careerName) {

        message.textContent =
            "Please select a career first.";

        results.hidden = true;
        return;
    }

    try {

        button.disabled = true;
        button.textContent = "Analyzing...";

        message.textContent =
            "Analyzing your current skills...";

        results.hidden = true;

        const data = await fetchJSON(
            "/api/skill-gap?career=" +
            encodeURIComponent(careerName)
        );

        if (
            data.status !== "success" ||
            !data.analysis ||
            !Array.isArray(data.analysis.skills)
        ) {
            throw new Error("Invalid skill gap response.");
        }

        const analysis = data.analysis;

        const readinessValue = Math.max(
            0,
            Math.min(100, Number(analysis.readiness) || 0)
        );

        readiness.textContent = readinessValue + "%";

        readinessBar.style.width =
            readinessValue + "%";

        careerNameElement.textContent =
            "Career: " + (analysis.career || careerName);

        skillsContainer.replaceChildren();

        analysis.skills.forEach(skill => {

            const current = Number(skill.current);
            const target = Number(skill.target);
            const gap = Number(skill.gap);

            const safeCurrent =
                Number.isFinite(current) ? current : 0;

            const safeTarget =
                Number.isFinite(target) ? target : 0;

            const safeGap =
                Number.isFinite(gap) ? gap : 0;

            const percentage = safeTarget > 0
                ? Math.max(
                    0,
                    Math.min(100, (safeCurrent / safeTarget) * 100)
                )
                : 0;

            const card = document.createElement("div");
            card.className = "skill-gap-card";

            const heading = document.createElement("h4");
            heading.textContent = skill.skill || "Skill";

            const rating = document.createElement("p");

            rating.textContent =
                "Current Level: " + safeCurrent +
                " / Target Level: " + safeTarget;

            const progressBackground =
                document.createElement("div");

            progressBackground.className = "skill-gap-progress";

            const progressBar = document.createElement("div");

            progressBar.className = "skill-gap-progress-fill";

            progressBar.style.width = percentage + "%";

            progressBackground.appendChild(progressBar);

            const gapText = document.createElement("p");
            gapText.textContent = "Skill Gap: " + safeGap;

            const status = document.createElement("span");

            status.className =
                "skill-gap-status " +
                (
                    skill.status === "Strong"
                        ? "strong"
                        : "needs-improvement"
                );

            status.textContent =
                skill.status || "Needs Improvement";

            card.append(
                heading,
                rating,
                progressBackground,
                gapText,
                status
            );

            skillsContainer.appendChild(card);
        });

        results.hidden = false;

        message.textContent =
            "Your skill gap analysis is ready!";

        console.log("Skill gap analysis loaded:", analysis);

    } catch (error) {

        console.error("Skill gap analysis error:", error);

        message.textContent =
            error.message ||
            "Unable to analyze your skill gaps.";

        results.hidden = true;

    } finally {

        button.disabled = false;
        button.textContent = "Analyze Skill Gap →";
    }
}


// ==========================================
// 10. PERSONALIZED SKILL IMPROVEMENT PLAN
// WITH MYSQL PROGRESS TRACKING
// ==========================================

async function loadSkillImprovementPlan() {

    console.log("SKILL IMPROVEMENT PLAN FUNCTION STARTED");

    const careerSelect =
        document.getElementById("skillPlanCareer");

    const button =
        document.getElementById("generateSkillPlanButton");

    const message =
        document.getElementById("skillPlanMessage");

    const results =
        document.getElementById("skillPlanResults");

    const careerNameElement =
        document.getElementById("skillPlanCareerName");

    const planContent =
        document.getElementById("skillPlanContent");

    if (
        !careerSelect ||
        !button ||
        !message ||
        !results ||
        !careerNameElement ||
        !planContent
    ) {
        console.error(
            "Skill improvement plan HTML elements are missing."
        );

        return;
    }

    const careerName = careerSelect.value;

    if (!careerName) {

        message.textContent =
            "Please select a career first.";

        results.hidden = true;
        return;
    }

    try {

        button.disabled = true;
        button.textContent = "Loading Plan...";

        message.textContent =
            "Loading your learning plan and saved progress...";

        results.hidden = true;

        planContent.replaceChildren();

        const data = await fetchJSON(
            "/api/skill-plan-progress?career=" +
            encodeURIComponent(careerName)
        );

        console.log("SKILL PLAN API RESPONSE:", data);

        if (data.status === "empty") {

            message.textContent =
                data.message || "Complete your assessment first.";

            return;
        }

        if (
            data.status !== "success" ||
            !Array.isArray(data.plan)
        ) {
            throw new Error(
                data.message ||
                "Invalid skill improvement plan response."
            );
        }

        careerNameElement.textContent =
            data.career || careerName;

        if (data.plan.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.textContent =
                "No skill improvements are currently required.";

            planContent.appendChild(emptyMessage);

            results.hidden = false;

            message.textContent =
                "Your learning plan is ready!";

            return;
        }

        // OVERALL PROGRESS CARD

        const overallProgressCard =
            document.createElement("div");

        overallProgressCard.className = "skill-plan-card";

        const progressHeading = document.createElement("h3");

        progressHeading.textContent =
            "Your Learning Progress";

        const progressText = document.createElement("p");

        const progressBackground =
            document.createElement("div");

        progressBackground.className = "skill-gap-progress";

        const progressFill = document.createElement("div");

        progressFill.className = "skill-gap-progress-fill";

        progressBackground.appendChild(progressFill);

        overallProgressCard.append(
            progressHeading,
            progressText,
            progressBackground
        );

        planContent.appendChild(overallProgressCard);

        // COUNT TOPICS

        let totalTopics = 0;

        data.plan.forEach(skill => {

            if (!Array.isArray(skill.topics)) {
                skill.topics = [];
                return;
            }

            skill.topics.forEach(topic => {

                if (
                    topic &&
                    typeof topic.topic_name === "string"
                ) {
                    totalTopics++;
                }
            });
        });

        // UPDATE OVERALL PROGRESS

        function updateOverallProgress() {

            let completedTopics = 0;

            data.plan.forEach(skill => {

                if (!Array.isArray(skill.topics)) return;

                skill.topics.forEach(topic => {

                    if (
                        topic.is_completed === true ||
                        topic.is_completed === 1
                    ) {
                        completedTopics++;
                    }
                });
            });

            const percentage = totalTopics > 0
                ? Math.round(
                    (completedTopics / totalTopics) * 100
                )
                : 0;

            progressText.textContent =
                completedTopics + " / " +
                totalTopics +
                " topics completed (" + percentage + "%)";

            progressFill.style.width = percentage + "%";
        }

        updateOverallProgress();

        // DISPLAY EACH SKILL

        data.plan.forEach((item, index) => {

            const card = document.createElement("div");

            card.className = "skill-plan-card";

            const heading = document.createElement("h3");

            heading.textContent =
                (index + 1) + ". " + (item.skill || "Skill");

            // PRIORITY

            const priority = document.createElement("span");

            const priorityValue = item.priority || "Medium";

            priority.className =
                "skill-plan-priority " +
                (
                    priorityValue === "High"
                        ? "priority-high"
                        : "priority-medium"
                );

            priority.textContent =
                priorityValue + " Priority";

            // SKILL LEVELS

            const levels = document.createElement("p");

            levels.className = "skill-plan-levels";

            levels.textContent =
                "Current Level: " +
                item.current_level +
                " / Target Level: " +
                item.target_level;

            // TOPICS HEADING

            const topicsHeading = document.createElement("h4");

            topicsHeading.textContent = "Topics to Learn";

            // TOPICS LIST

            const topicsList = document.createElement("ul");

            topicsList.className = "skill-plan-topics";

            const topics = Array.isArray(item.topics)
                ? item.topics
                : [];

            if (topics.length > 0) {

                topics.forEach((topic, topicIndex) => {

                    if (
                        !topic ||
                        typeof topic.topic_name !== "string"
                    ) {
                        return;
                    }

                    const listItem = document.createElement("li");

                    listItem.className =
                        "skill-plan-topic-item";

                    const checkbox =
                        document.createElement("input");

                    checkbox.type = "checkbox";

                    checkbox.id =
                        "skill-topic-" +
                        index + "-" + topicIndex;

                    checkbox.checked =
                        topic.is_completed === true ||
                        topic.is_completed === 1;

                    const label = document.createElement("label");

                    label.htmlFor = checkbox.id;

                    label.textContent = topic.topic_name;

                    if (checkbox.checked) {
                        label.classList.add("topic-completed");
                    }

                    // SAVE TOPIC COMPLETION IN MYSQL

                    checkbox.addEventListener(
                        "change",
                        async () => {

                            const newStatus = checkbox.checked;

                            checkbox.disabled = true;

                            try {

                                const saveData = await fetchJSON(
                                    "/api/skill-plan-progress",
                                    {
                                        method: "POST",

                                        headers: {
                                            "Content-Type": "application/json"
                                        },

                                        body: JSON.stringify({

                                            career_name: careerName,

                                            skill_name: item.skill,

                                            topic_name: topic.topic_name,

                                            is_completed: newStatus
                                        })
                                    }
                                );

                                if (saveData.status !== "success") {
                                    throw new Error(
                                        saveData.message ||
                                        "Unable to save topic progress."
                                    );
                                }

                                // UPDATE LOCAL STATUS

                                topic.is_completed = newStatus;

                                if (newStatus) {

                                    label.classList.add(
                                        "topic-completed"
                                    );

                                } else {

                                    label.classList.remove(
                                        "topic-completed"
                                    );
                                }

                                updateOverallProgress();

                                console.log(
                                    "Topic progress saved:",
                                    topic.topic_name,
                                    newStatus
                                );

                                // AUTOMATICALLY REFRESH DASHBOARD

                                const dashboardCareer =
                                    document.getElementById(
                                        "learningDashboardCareer"
                                    )?.value;

                                if (
                                    dashboardCareer === careerName
                                ) {
                                    await loadLearningDashboard();
                                }

                            } catch (error) {

                                console.error(
                                    "Topic progress error:",
                                    error
                                );

                                checkbox.checked = !newStatus;

                                topic.is_completed = !newStatus;

                                if (checkbox.checked) {

                                    label.classList.add(
                                        "topic-completed"
                                    );

                                } else {

                                    label.classList.remove(
                                        "topic-completed"
                                    );
                                }

                                updateOverallProgress();

                                message.textContent =
                                    error.message ||
                                    "Unable to save progress.";

                            } finally {

                                checkbox.disabled = false;
                            }
                        }
                    );

                    listItem.append(checkbox, label);

                    topicsList.appendChild(listItem);
                });

            } else {

                const listItem = document.createElement("li");

                listItem.textContent = "No topics available.";

                topicsList.appendChild(listItem);
            }

            // MINI PROJECT

            const projectHeading = document.createElement("h4");

            projectHeading.textContent = "Mini Project";

            const project = document.createElement("p");

            project.className = "skill-plan-project";

            project.textContent =
                item.project ||
                "Project suggestion unavailable.";

            card.append(
                heading,
                priority,
                levels,
                topicsHeading,
                topicsList,
                projectHeading,
                project
            );

            planContent.appendChild(card);
        });

        results.hidden = false;

        message.textContent =
            "Your learning plan and saved progress are ready!";

        console.log("Skill improvement plan loaded:", data.plan);

    } catch (error) {

        console.error("Skill improvement plan error:", error);

        message.textContent =
            error.message ||
            "Unable to load your improvement plan.";

        results.hidden = true;

    } finally {

        button.disabled = false;

        button.textContent = "Generate Improvement Plan →";
    }
}


// ==========================================
// 11. CAREER PROGRESS DASHBOARD
// ==========================================

async function loadLearningDashboard() {

    const careerSelect =
        document.getElementById("learningDashboardCareer");

    const loadButton =
        document.getElementById("loadLearningDashboardButton");

    const refreshButton =
        document.getElementById("refreshLearningDashboardButton");

    const message =
        document.getElementById("learningDashboardMessage");

    const results =
        document.getElementById("learningDashboardResults");

    const careerName =
        document.getElementById("learningDashboardCareerName");

    const totalTopics =
        document.getElementById("learningTotalTopics");

    const completedTopics =
        document.getElementById("learningCompletedTopics");

    const remainingTopics =
        document.getElementById("learningRemainingTopics");

    const percentageText =
        document.getElementById("learningOverallPercentage");

    const progressBar =
        document.getElementById("learningOverallProgressBar");

    const skillContent =
        document.getElementById("learningSkillProgressContent");

    // CHECK REQUIRED HTML ELEMENTS

    if (
        !careerSelect ||
        !message ||
        !results ||
        !careerName ||
        !totalTopics ||
        !completedTopics ||
        !remainingTopics ||
        !percentageText ||
        !progressBar ||
        !skillContent
    ) {
        console.error(
            "Learning dashboard HTML elements are missing."
        );

        return;
    }

    const selectedCareer = careerSelect.value;

    if (!selectedCareer) {

        message.textContent =
            "Please select a career first.";

        results.hidden = true;

        return;
    }

    try {

        if (loadButton) {
            loadButton.disabled = true;
            loadButton.textContent = "Loading...";
        }

        if (refreshButton) {
            refreshButton.disabled = true;
        }

        message.textContent =
            "Loading your learning progress...";

        results.hidden = true;

        const data = await fetchJSON(
            "/api/learning-dashboard?career=" +
            encodeURIComponent(selectedCareer)
        );

        if (
            data.status !== "success" ||
            !data.summary ||
            !Array.isArray(data.skills)
        ) {
            throw new Error(
                "Invalid learning dashboard response."
            );
        }

        const summary = data.summary;

        // CAREER NAME

        careerName.textContent =
            data.career || selectedCareer;

        // SUMMARY NUMBERS

        totalTopics.textContent =
            Number(summary.total_topics) || 0;

        completedTopics.textContent =
            Number(summary.completed_topics) || 0;

        remainingTopics.textContent =
            Number(summary.remaining_topics) || 0;

        // OVERALL PERCENTAGE

        const overallPercentage = Math.max(
            0,
            Math.min(
                100,
                Number(summary.overall_percentage) || 0
            )
        );

        percentageText.textContent =
            overallPercentage + "%";

        progressBar.style.width =
            overallPercentage + "%";

        // CLEAR OLD SKILL PROGRESS

        skillContent.replaceChildren();

        // DISPLAY SKILL-WISE PROGRESS

        data.skills.forEach(skill => {

            const card = document.createElement("div");

            card.className = "learning-skill-card";

            const heading = document.createElement("h4");

            heading.textContent =
                skill.skill_name || "Skill";

            const details = document.createElement("p");

            const total =
                Number(skill.total_topics) || 0;

            const completed =
                Number(skill.completed_topics) || 0;

            const remaining =
                Number(skill.remaining_topics) || 0;

            const percentage = Math.max(
                0,
                Math.min(
                    100,
                    Number(skill.percentage) || 0
                )
            );

            details.textContent =
                completed + " / " + total +
                " topics completed | " +
                remaining + " remaining";

            const track = document.createElement("div");

            track.className = "learning-progress-track";

            const fill = document.createElement("div");

            fill.className = "learning-progress-fill";

            fill.style.width = percentage + "%";

            const percentageLabel =
                document.createElement("strong");

            percentageLabel.textContent =
                percentage + "%";

            track.appendChild(fill);

            card.append(
                heading,
                details,
                track,
                percentageLabel
            );

            skillContent.appendChild(card);
        });

        results.hidden = false;

        message.textContent =
            "Your learning progress loaded successfully!";

        console.log("Learning dashboard loaded:", data);

    } catch (error) {

        console.error("Learning dashboard error:", error);

        message.textContent =
            error.message ||
            "Unable to load your learning progress.";

        results.hidden = true;

    } finally {

        if (loadButton) {
            loadButton.disabled = false;
            loadButton.textContent = "View My Progress →";
        }

        if (refreshButton) {
            refreshButton.disabled = false;
        }
    }
}


// ==========================================
// 12. SHOW DASHBOARD
// ==========================================

function showDashboard(student) {

    console.log("DASHBOARD STUDENT:", student);

    const dashboard =
        document.getElementById("dashboard");

    const dashboardName =
        document.getElementById("dashboardName");

    if (!dashboard || !dashboardName || !student) {

        console.error("Dashboard information is missing.");

        return;
    }

    dashboard.hidden = false;

    dashboardName.textContent =
        student.name || "Student";

    const register =
        document.getElementById("register");

    const login =
        document.getElementById("login");

    if (register) register.hidden = true;

    if (login) login.hidden = true;

    const details =
        document.getElementById("careerDetails");

    if (details) details.hidden = true;

    const skillGapResults =
        document.getElementById("skillGapResults");

    if (skillGapResults) {
        skillGapResults.hidden = true;
    }

    clearSkillImprovementPlan(
        "Select a career to generate your personalized plan."
    );

    loadAssessmentResults();

    loadSkillChart();

    loadCareerRecommendations();

    dashboard.scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// 13. SHOW AUTHENTICATION FORMS
// ==========================================

function showAuthForms() {

    const dashboard =
        document.getElementById("dashboard");

    const register =
        document.getElementById("register");

    const login =
        document.getElementById("login");

    const details =
        document.getElementById("careerDetails");

    if (dashboard) dashboard.hidden = true;

    if (register) register.hidden = false;

    if (login) login.hidden = false;

    if (details) details.hidden = true;

    const skillGapResults =
        document.getElementById("skillGapResults");

    if (skillGapResults) {
        skillGapResults.hidden = true;
    }

    clearSkillImprovementPlan(
        "Please log in to generate a personalized plan."
    );

    const learningResults =
        document.getElementById("learningDashboardResults");

    if (learningResults) {
        learningResults.hidden = true;
    }

    if (skillChartInstance) {

        skillChartInstance.destroy();

        skillChartInstance = null;
    }
}


// ==========================================
// 14. CHECK EXISTING LOGIN SESSION
// ==========================================

async function checkLogin() {

    try {

        const response = await fetch("/api/me");

        if (!response.ok) return;

        const data = await response.json();

        if (
            data.status === "success" &&
            data.student
        ) {
            showDashboard(data.student);
        }

    } catch (error) {

        console.error("Login check failed:", error);
    }
}


// ==========================================
// 15. REGISTER STUDENT
// ==========================================

async function registerStudent(event) {

    event.preventDefault();

    const form =
        document.getElementById("registerForm");

    const message =
        document.getElementById("registerMessage");

    if (!form || !message) return;

    const button =
        form.querySelector('button[type="submit"]');

    const name =
        document.getElementById("studentName").value.trim();

    const email =
        document.getElementById("studentEmail").value.trim();

    const password =
        document.getElementById("studentPassword").value;

    try {

        if (button) {
            button.disabled = true;
            button.textContent = "Registering...";
        }

        const data = await fetchJSON(
            "/api/register",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            }
        );

        message.textContent =
            data.message || "Registration successful!";

        message.style.color = "green";

        form.reset();

    } catch (error) {

        message.textContent = error.message;

        message.style.color = "#ff7777";

    } finally {

        if (button) {
            button.disabled = false;
            button.textContent = "Register Now →";
        }
    }
}


// ==========================================
// 16. LOGIN STUDENT
// ==========================================

async function loginStudent(event) {

    console.log("LOGIN FUNCTION STARTED");

    event.preventDefault();

    const form =
        document.getElementById("loginForm");

    const message =
        document.getElementById("loginMessage");

    if (!form || !message) return;

    const button =
        form.querySelector('button[type="submit"]');

    const email =
        document.getElementById("loginEmail").value.trim();

    const password =
        document.getElementById("loginPassword").value;

    try {

        if (button) {
            button.disabled = true;
            button.textContent = "Logging in...";
        }

        console.log("Sending login request...");

        const data = await fetchJSON(
            "/api/login",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })
            }
        );

        console.log("LOGIN RESPONSE:", data);

        if (!data.student) {
            throw new Error(
                "Student information was not returned."
            );
        }

        message.textContent =
            data.message || "Login successful!";

        message.style.color = "green";

        form.reset();

        showDashboard(data.student);

    } catch (error) {

        message.textContent = error.message;

        message.style.color = "#ff7777";

    } finally {

        if (button) {
            button.disabled = false;
            button.textContent = "Login →";
        }
    }
}


// ==========================================
// 17. SUBMIT SKILLS ASSESSMENT
// ==========================================

async function submitAssessment(event) {

    event.preventDefault();

    const form =
        document.getElementById("assessmentForm");

    const message =
        document.getElementById("assessmentMessage");

    if (!form || !message) return;

    const button =
        form.querySelector('button[type="submit"]');

    const formData = new FormData(form);

    const assessmentData = {

        q1: formData.get("q1"),
        q2: formData.get("q2"),
        q3: formData.get("q3"),
        q4: formData.get("q4"),

        python_rating:
            Number(formData.get("python_rating")),

        java_rating:
            Number(formData.get("java_rating")),

        html_css_rating:
            Number(formData.get("html_css_rating")),

        javascript_rating:
            Number(formData.get("javascript_rating")),

        sql_rating:
            Number(formData.get("sql_rating")),

        problem_solving_rating:
            Number(formData.get("problem_solving_rating")),

        career_interest:
            formData.get("career_interest")
    };

    try {

        if (button) {
            button.disabled = true;
            button.textContent = "Submitting...";
        }

        const data = await fetchJSON(
            "/api/assessment",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(assessmentData)
            }
        );

        message.textContent =
            "Assessment submitted successfully! Your score is " +
            data.score + "/" + data.total + ".";

        message.style.color = "green";

        form.reset();

        clearSkillImprovementPlan(
            "Your assessment was updated. Generate a new improvement plan."
        );

        await Promise.all([
            loadAssessmentResults(),
            loadSkillChart(),
            loadCareerRecommendations()
        ]);

        const details =
            document.getElementById("careerDetails");

        if (details) {
            details.hidden = true;
        }

        const selectedCareer =
            document.getElementById("skillGapCareer")?.value;

        if (selectedCareer) {
            await loadSkillGapAnalysis();
        }

        // Hide old learning dashboard data.

        const learningResults =
            document.getElementById("learningDashboardResults");

        if (learningResults) {
            learningResults.hidden = true;
        }

    } catch (error) {

        message.textContent = error.message;

        message.style.color = "#ff7777";

    } finally {

        if (button) {
            button.disabled = false;
            button.textContent = "Submit Assessment →";
        }
    }
}


// ==========================================
// 18. LOGOUT STUDENT
// ==========================================

async function logoutStudent() {

    const message =
        document.getElementById("dashboardMessage");

    const button =
        document.getElementById("logoutButton");

    try {

        if (button) {
            button.disabled = true;
        }

        const data = await fetchJSON(
            "/api/logout",
            {
                method: "POST"
            }
        );

        showAuthForms();

        if (message) {

            message.textContent =
                data.message || "Logged out successfully.";

            message.style.color = "green";
        }

        document.getElementById("login")
            ?.scrollIntoView({
                behavior: "smooth"
            });

    } catch (error) {

        if (message) {

            message.textContent = error.message;

            message.style.color = "#ff7777";
        }

        console.error("Logout error:", error);

    } finally {

        if (button) {
            button.disabled = false;
        }
    }
}


// ==========================================
// 19. PAGE INITIALIZATION
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        console.log(
            "CareerPath AI frontend loaded."
        );

        // TEST BACKEND

        testBackend();


        // REGISTRATION FORM

        const registerForm =
            document.getElementById("registerForm");

        if (registerForm) {

            registerForm.addEventListener(
                "submit",
                registerStudent
            );
        }


        // LOGIN FORM

        const loginForm =
            document.getElementById("loginForm");

        if (loginForm) {

            loginForm.addEventListener(
                "submit",
                loginStudent
            );
        }


        // ASSESSMENT FORM

        const assessmentForm =
            document.getElementById("assessmentForm");

        if (assessmentForm) {

            assessmentForm.addEventListener(
                "submit",
                submitAssessment
            );
        }


        // LOGOUT BUTTON

        const logoutButton =
            document.getElementById("logoutButton");

        if (logoutButton) {

            logoutButton.addEventListener(
                "click",
                logoutStudent
            );
        }


        // SKILL GAP ANALYSIS BUTTON

        const skillGapButton =
            document.getElementById("analyzeSkillGapButton");

        if (skillGapButton) {

            skillGapButton.addEventListener(
                "click",
                loadSkillGapAnalysis
            );
        }


        // SKILL IMPROVEMENT PLAN BUTTON

        const skillPlanButton =
            document.getElementById("generateSkillPlanButton");

        if (skillPlanButton) {

            skillPlanButton.addEventListener(
                "click",
                () => {

                    console.log(
                        "GENERATE IMPROVEMENT PLAN BUTTON CLICKED"
                    );

                    loadSkillImprovementPlan();
                }
            );

        } else {

            console.error(
                "Generate Improvement Plan button not found."
            );
        }


        // INITIAL IMPROVEMENT PLAN MESSAGE

        clearSkillImprovementPlan(
            "Select a career to generate your personalized plan."
        );


        // CAREER PROGRESS DASHBOARD BUTTON

        const learningDashboardButton =
            document.getElementById(
                "loadLearningDashboardButton"
            );

        if (learningDashboardButton) {

            learningDashboardButton.addEventListener(
                "click",
                loadLearningDashboard
            );

        } else {

            console.error(
                "Learning dashboard button not found."
            );
        }


        // REFRESH LEARNING DASHBOARD BUTTON

        const refreshLearningDashboardButton =
            document.getElementById(
                "refreshLearningDashboardButton"
            );

        if (refreshLearningDashboardButton) {

            refreshLearningDashboardButton.addEventListener(
                "click",
                loadLearningDashboard
            );
        }


        // RESTORE EXISTING LOGIN SESSION

        checkLogin();

    }
);

// ==========================================
// 20. CAREERPATH AI CHATBOT
// ==========================================

function initCareerChatbot() {

// CLEAR CHAT HISTORY

const clearChatBtn = document.getElementById("clearChatBtn");

if (clearChatBtn) {
    clearChatBtn.addEventListener("click", async () => {

        const confirmed = window.confirm(
            "Are you sure you want to permanently clear your chat history?"
        );

        if (!confirmed) {
            return;
        }

        clearChatBtn.disabled = true;

        try {
            const response = await fetchJSON(
                "/api/career-chat/history/clear",
                {
                    method: "DELETE"
                }
            );

            if (response.status !== "success") {
                throw new Error(
                    response.message || "Could not clear chat history."
                );
            }

            const messages =
                document.getElementById("chatbotMessages");

            messages.replaceChildren();

            addChatMessage(
                "Hello! Welcome to CareerPath AI. Ask me about careers, Python, skills, roadmaps or internships.",
                "bot"
            );

            historyLoaded = true;

            const status =
                document.getElementById("chatbotStatus");

            if (status) {
                status.textContent = "Chat history cleared successfully.";
            }

        } catch (error) {
            console.error("Clear chat error:", error);

            const status =
                document.getElementById("chatbotStatus");

            if (status) {
                status.textContent = error.message;
            }

        } finally {
            clearChatBtn.disabled = false;
        }
    });
}

    const toggleButton =
        document.getElementById("chatbotToggle");

    const closeButton =
        document.getElementById("chatbotClose");

    const chatWindow =
        document.getElementById("chatbotWindow");

    const chatForm =
        document.getElementById("chatbotForm");

    const chatInput =
        document.getElementById("chatbotInput");

    const messages =
        document.getElementById("chatbotMessages");

    const sendButton =
        document.getElementById("chatbotSend");

    const status =
        document.getElementById("chatbotStatus");

    if (
        !toggleButton ||
        !closeButton ||
        !chatWindow ||
        !chatForm ||
        !chatInput ||
        !messages ||
        !sendButton ||
        !status
    ) {
        console.error("Chatbot HTML elements are missing.");
        return;
    }

    // ADD MESSAGE TO CHAT WINDOW

    function addChatMessage(message, sender) {

        const messageElement =
            document.createElement("div");

        messageElement.className =
            "chat-message " +
            (sender === "user"
                ? "user-message"
                : "bot-message");

        messageElement.textContent = message;

        messages.appendChild(messageElement);

        messages.scrollTop = messages.scrollHeight;
    }

    // LOAD PREVIOUS CHAT HISTORY FROM MYSQL

    let historyLoaded = false;

    async function loadChatHistory() {

        if (historyLoaded) return;

        status.textContent = "Loading previous conversations...";

        try {

            const data = await fetchJSON(
                "/api/career-chat/history"
            );

            if (data.status !== "success") {
                throw new Error(
                    data.message || "Unable to load chat history."
                );
            }

            messages.replaceChildren();

            if (
                Array.isArray(data.messages) &&
                data.messages.length > 0
            ) {

                data.messages.forEach(item => {

                    addChatMessage(
                        item.message,
                        item.sender
                    );

                });

            } else {

                addChatMessage(
                    "Hello! Welcome to CareerPath AI. Ask me about careers, Python, skills, roadmaps or internships.",
                    "bot"
                );
            }

            historyLoaded = true;

            status.textContent = "Ready";

        } catch (error) {

            console.error("Chat history error:", error);

            status.textContent =
                "Could not load previous conversations.";

        }
    }

    // OPEN CHATBOT

    toggleButton.addEventListener("click", async () => {

        chatWindow.hidden = false;

        toggleButton.setAttribute(
            "aria-expanded",
            "true"
        );

        await loadChatHistory();

        chatInput.focus();
    });

    // CLOSE CHATBOT

    closeButton.addEventListener("click", () => {

        chatWindow.hidden = true;

        toggleButton.setAttribute(
            "aria-expanded",
            "false"
        );
    });

    // SEND MESSAGE TO FLASK BACKEND

    chatForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();

            const userMessage =
                chatInput.value.trim();

            if (!userMessage) return;

            addChatMessage(userMessage, "user");

            chatInput.value = "";

            chatInput.disabled = true;
            sendButton.disabled = true;

            status.textContent = "Assistant is thinking...";

            try {

                const data = await fetchJSON(
                    "/api/career-chat",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({
                            message: userMessage
                        })
                    }
                );

                if (
                    data.status !== "success" ||
                    typeof data.reply !== "string"
                ) {
                    throw new Error(
                        data.message ||
                        "Invalid chatbot response."
                    );
                }

                addChatMessage(data.reply, "bot");

                status.textContent = "Ready";

                // History is now loaded and current messages
                // are already displayed in the chat window.

                historyLoaded = true;

            } catch (error) {

                console.error("Career chatbot error:", error);

                addChatMessage(
                    error.message ||
                    "Unable to connect to the assistant.",
                    "bot"
                );

                status.textContent =
                    "Message could not be sent.";

            } finally {

                chatInput.disabled = false;
                sendButton.disabled = false;

                chatInput.focus();
            }
        }
    );

    console.log("CareerPath AI chatbot initialized.");
}



// ==========================================
// 21. INITIALIZE CHATBOT
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initCareerChatbot();

    }
);

