const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Connect frontend to backend
app.use(express.static(path.join(__dirname, "../frontend")));

// Store process details and activity history
let processes = [];
let history = [];
let nextPID = 1;


// 1. HOME PAGE
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/index.html"));
});


// 2. CREATE NEW PROCESS
app.post("/api/processes", (req, res) => {

    const { name } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
            message: "Please enter a process name!"
        });
    }

    const newProcess = {
        pid: "P" + nextPID++,
        name: name.trim(),
        state: "New"
    };

    processes.push(newProcess);

    history.unshift(
        `${newProcess.pid} (${newProcess.name}) was created.`
    );

    res.status(201).json({
        message: "Process created successfully!",
        process: newProcess
    });
});


// 3. GET ALL PROCESSES
app.get("/api/processes", (req, res) => {
    res.json(processes);
});


// 4. VALID PROCESS STATE TRANSITIONS
const transitions = {

    admit: {
        from: "New",
        to: "Ready"
    },

    dispatch: {
        from: "Ready",
        to: "Running"
    },

    preempt: {
        from: "Running",
        to: "Ready"
    },

    io: {
        from: "Running",
        to: "Waiting"
    },

    complete: {
        from: "Waiting",
        to: "Ready"
    },

    exit: {
        from: "Running",
        to: "Terminated"
    }

};


// 5. CHANGE PROCESS STATE
app.post("/api/processes/:pid/:action", (req, res) => {

    const { pid, action } = req.params;

    const process = processes.find(p => p.pid === pid);

    if (!process) {
        return res.status(404).json({
            message: "Process not found!"
        });
    }

    const transition = transitions[action];

    if (!transition) {
        return res.status(400).json({
            message: "Invalid action!"
        });
    }

    if (process.state !== transition.from) {
        return res.status(400).json({
            message: `Invalid transition! Current state is ${process.state}.`
        });
    }

    const oldState = process.state;

    process.state = transition.to;

    history.unshift(
        `${pid} moved from ${oldState} to ${process.state}.`
    );

    res.json({
        message: `Process moved from ${oldState} to ${process.state}.`,
        process: process
    });

});


// 6. GET ACTIVITY HISTORY
app.get("/api/history", (req, res) => {
    res.json(history);
});


// 7. CLEAR ACTIVITY HISTORY
app.delete("/api/history", (req, res) => {

    history = [];

    res.json({
        message: "History cleared successfully!"
    });

});


// 8. DASHBOARD STATISTICS
app.get("/api/statistics", (req, res) => {

    res.json({

        total: processes.length,

        ready: processes.filter(
            p => p.state === "Ready"
        ).length,

        running: processes.filter(
            p => p.state === "Running"
        ).length,

        waiting: processes.filter(
            p => p.state === "Waiting"
        ).length,

        terminated: processes.filter(
            p => p.state === "Terminated"
        ).length

    });

});


// 9. START SERVER
app.listen(PORT, "0.0.0.0", () => {

    console.log("--------------------------------");
    console.log("PROCESS STATE SIMULATOR");
    console.log("--------------------------------");
    console.log(`Server running on port ${PORT}`);

});
