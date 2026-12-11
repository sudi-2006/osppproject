
// ==========================================
// PROCESS STATE TRANSITION SIMULATOR
// Frontend JavaScript
// ==========================================


const API_URL = "/api";


// ==========================================
// DISPLAY PROCESSES
// ==========================================

async function displayProcesses() {

    try {

        const response = await fetch(`${API_URL}/processes`);

        if (!response.ok) {
            throw new Error("Unable to load processes");
        }

        const processes = await response.json();

        const processCards = document.getElementById("processCards");
        const processSelect = document.getElementById("processSelect");

        // If this is not the Process Management page, stop here
        if (!processCards && !processSelect) return;

        let previousValue = "";

        if (processSelect) {
            previousValue = processSelect.value;
            processSelect.innerHTML =
                '<option value="">Select a process</option>';
        }

        if (processCards) {
            processCards.innerHTML = "";
        }

        const stateDetails = {

            New: {
                badge: "badge-new",
                progress: 20
            },

            Ready: {
                badge: "badge-ready",
                progress: 40
            },

            Running: {
                badge: "badge-running",
                progress: 60
            },

            Waiting: {
                badge: "badge-waiting",
                progress: 80
            },

            Terminated: {
                badge: "badge-terminated",
                progress: 100
            }

        };


        if (processes.length === 0 && processCards) {

            processCards.innerHTML = `
                <div class="empty-process-message">
                    <i class="fas fa-folder-open"></i>
                    <h3>No Processes Yet</h3>
                    <p>Create your first process to start the simulation.</p>
                </div>
            `;

        }


        processes.forEach(process => {

            const details = stateDetails[process.state];

            if (!details) return;


            // Add active process to dropdown
            if (processSelect && process.state !== "Terminated") {

                const option = document.createElement("option");

                option.value = process.pid;

                option.textContent =
                    `${process.pid} - ${process.name} (${process.state})`;

                processSelect.appendChild(option);

            }


            // Create process card
            if (!processCards) return;

            const card = document.createElement("div");

            card.className = "process-item-card";


            // Card top section
            const top = document.createElement("div");

            top.className = "process-item-top";


            const icon = document.createElement("div");

            icon.className = "process-item-icon";


            const iconElement = document.createElement("i");

            iconElement.className = "fas fa-microchip";

            icon.appendChild(iconElement);


            const pid = document.createElement("span");

            pid.className = "process-pid";

            pid.textContent = process.pid;


            top.appendChild(icon);

            top.appendChild(pid);


            // Process name
            const name = document.createElement("h3");

            name.textContent = process.name;


            // State badge
            const badge = document.createElement("span");

            badge.className =
                `process-state-badge ${details.badge}`;

            badge.textContent = process.state.toUpperCase();


            // Progress heading
            const progressHeading = document.createElement("div");

            progressHeading.className = "process-progress-heading";


            const progressLabel = document.createElement("span");

            progressLabel.textContent = "Current state";


            const progressValue = document.createElement("span");

            progressValue.textContent = process.state;


            progressHeading.appendChild(progressLabel);

            progressHeading.appendChild(progressValue);


            // Progress bar
            const progressBackground = document.createElement("div");

            progressBackground.className = "process-progress-bg";


            const progressFill = document.createElement("div");

            progressFill.className = "process-progress-fill";

            progressFill.style.width = details.progress + "%";


            progressBackground.appendChild(progressFill);


            // Add everything to card
            card.appendChild(top);

            card.appendChild(name);

            card.appendChild(badge);

            card.appendChild(progressHeading);

            card.appendChild(progressBackground);


            processCards.appendChild(card);

        });


        // Restore previously selected process
        if (
            processSelect &&
            previousValue &&
            [...processSelect.options].some(
                option => option.value === previousValue
            )
        ) {

            processSelect.value = previousValue;

        }

    }

    catch (error) {

        console.error("Process display error:", error);

    }

}



// ==========================================
// CREATE PROCESS
// ==========================================

const createBtn = document.getElementById("createBtn");

if (createBtn) {

    createBtn.addEventListener("click", async function () {

        const nameInput = document.getElementById("processName");

        const processName = nameInput.value.trim();

        if (processName === "") {

            alert("Please enter a process name!");

            return;

        }

        try {

            const response = await fetch(`${API_URL}/processes`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: processName
                })

            });


            const data = await response.json();

            if (!response.ok) {

                throw new Error(data.message || "Unable to create process");

            }


            alert("Process created successfully!");

            nameInput.value = "";

            await refreshPageData();

        }

        catch (error) {

            console.error("Create process error:", error);

            alert("Unable to create process. Check the backend server.");

        }

    });

}



// ==========================================
// PROCESS STATE TRANSITIONS
// ==========================================

const transitionButtons = document.querySelectorAll("[data-action]");

transitionButtons.forEach(button => {

    button.addEventListener("click", async function () {

        const processSelect = document.getElementById("processSelect");

        const message = document.getElementById("message");

        const pid = processSelect ? processSelect.value : "";

        const action = button.dataset.action;


        // Check process selection
        if (!pid) {

            if (message) {
                message.textContent = "Please select a process first!";
            }

            return;

        }


        try {

            button.disabled = true;

            if (message) {
                message.textContent = "Updating process state...";
            }


            const response = await fetch(
                `${API_URL}/processes/${pid}/${action}`,
                {
                    method: "POST"
                }
            );


            const data = await response.json();


            if (!response.ok) {

                throw new Error(data.message || "Invalid transition");

            }


            if (message) {

                message.textContent =
                    `Success! ${pid} state updated successfully.`;

            }


            // Refresh all pages' data
            await refreshPageData();

        }

        catch (error) {

            console.error("Transition error:", error);

            if (message) {

                message.textContent = error.message;

            }

        }

        finally {

            button.disabled = false;

        }

    });

});



// ==========================================
// DISPLAY ACTIVITY HISTORY
// ==========================================

async function displayHistory() {

    const historyList = document.getElementById("history");

    if (!historyList) return;

    try {

        const response = await fetch(`${API_URL}/history`);

        if (!response.ok) {
            throw new Error("Unable to load history");
        }

        const history = await response.json();

        historyList.innerHTML = "";


        if (history.length === 0) {

            historyList.innerHTML =
                "<li>No activities yet. Create a process to get started!</li>";

            return;

        }


        history.forEach(activity => {

            const item = document.createElement("li");

            item.textContent = activity;

            historyList.appendChild(item);

        });

    }

    catch (error) {

        console.error("Error loading history:", error);

    }

}



// ==========================================
// CLEAR ACTIVITY HISTORY
// ==========================================

const clearHistoryBtn = document.getElementById("clearHistory");

if (clearHistoryBtn) {

    clearHistoryBtn.addEventListener("click", async function () {

        try {

            const response = await fetch(`${API_URL}/history`, {

                method: "DELETE"

            });


            if (!response.ok) {
                throw new Error("Could not clear history");
            }


            await displayHistory();

        }

        catch (error) {

            console.error("Clear history error:", error);

            alert("Unable to clear history!");

        }

    });

}



// ==========================================
// UPDATE DASHBOARD STATISTICS
// ==========================================

async function updateDashboard() {

    try {

        const response = await fetch(`${API_URL}/statistics`);

        if (!response.ok) {
            throw new Error("Unable to load statistics");
        }

        const data = await response.json();


        // Update dashboard numbers safely
        const totalCount = document.getElementById("totalCount");

        const readyCount = document.getElementById("readyCount");

        const runningCount = document.getElementById("runningCount");

        const waitingCount = document.getElementById("waitingCount");


        if (totalCount) totalCount.textContent = data.total;

        if (readyCount) readyCount.textContent = data.ready;

        if (runningCount) runningCount.textContent = data.running;

        if (waitingCount) waitingCount.textContent = data.waiting;


        // Calculate New processes
        const newCount =
            data.total -
            data.ready -
            data.running -
            data.waiting -
            data.terminated;


        const states = [

            { name: "new", count: newCount },

            { name: "ready", count: data.ready },

            { name: "running", count: data.running },

            { name: "waiting", count: data.waiting },

            { name: "terminated", count: data.terminated }

        ];


        // Update distribution bars
        states.forEach(state => {

            const number = document.getElementById(
                state.name + "Distribution"
            );

            const bar = document.getElementById(
                state.name + "Bar"
            );


            if (number) {

                number.textContent = state.count;

            }


            if (bar) {

                const percentage = data.total > 0
                    ? (state.count / data.total) * 100
                    : 0;

                bar.style.width = percentage + "%";

            }

        });

    }

    catch (error) {

        console.error("Dashboard error:", error);

    }

}



// ==========================================
// UPDATE PROCESS STATE DIAGRAM
// ==========================================

async function updateDiagram() {

    try {

        const response = await fetch(`${API_URL}/processes`);

        if (!response.ok) {
            throw new Error("Unable to load processes");
        }

        const processes = await response.json();


        const states = [

            "New",

            "Ready",

            "Running",

            "Waiting",

            "Terminated"

        ];


        states.forEach(state => {

            const card = document.getElementById(state);

            const count = document.getElementById(state + "Count");


            // Skip if these elements are not on the current page
            if (!card || !count) return;


            const processContainer =
                card.querySelector(".state-processes");

            if (!processContainer) return;


            processContainer.innerHTML = "";

            card.classList.remove("active");


            const stateProcesses = processes.filter(
                process => process.state === state
            );


            count.textContent = stateProcesses.length;


            if (stateProcesses.length > 0) {

                card.classList.add("active");

            }


            stateProcesses.forEach(process => {

                const chip = document.createElement("div");

                chip.className = "process-chip";

                chip.textContent =
                    `${process.pid} - ${process.name}`;

                processContainer.appendChild(chip);

            });

        });

    }

    catch (error) {

        console.error("Diagram error:", error);

    }

}



// ==========================================
// REFRESH ALL PAGE DATA
// ==========================================

async function refreshPageData() {

    await Promise.all([

        displayProcesses(),

        displayHistory(),

        updateDashboard(),

        updateDiagram()

    ]);

}



// ==========================================
// LOAD DATA WHEN PAGE OPENS
// ==========================================

refreshPageData();
