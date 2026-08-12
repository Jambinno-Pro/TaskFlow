const express = require("express");
const session = require("express-session");
const path = require("path");

const connectDB = require("./config/db");

const taskRoutes = require("./routes/tasks");
const authRoutes = require("./routes/auth");
const projectRoutes = require("./routes/projects");

const Task = require("./models/Task");
const Project = require("./models/Project");

const app = express();

const PORT = 3000;


// ==========================================
// CONNECT TO MONGODB
// ==========================================

connectDB();


// ==========================================
// EJS
// ==========================================

app.set("view engine", "ejs");

app.set(
    "views",
    path.join(__dirname, "views")
);


// ==========================================
// STATIC FILES
// ==========================================

app.use(
    express.static(
        path.join(__dirname, "public")
    )
);


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(express.json());

app.use(
    express.urlencoded({
        extended: true
    })
);


// ==========================================
// SESSION
// ==========================================

app.use(
    session({
        secret: "taskflow-secret-key",
        resave: false,
        saveUninitialized: false
    })
);


// ==========================================
// ROUTES
// ==========================================

// Authentication
app.use(
    "/",
    authRoutes
);

// Tasks
app.use(
    "/tasks",
    taskRoutes
);

// Projects
app.use(
    "/projects",
    projectRoutes
);


// ==========================================
// DASHBOARD
// ==========================================

app.get("/", async (req, res) => {

    // User must be logged in
    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {

        // ======================================
        // GET USER'S TASKS
        // ======================================

        const tasks = await Task.find({
            user: req.session.userId
        }).sort({
            createdAt: -1
        });


        // ======================================
        // GET USER'S PROJECTS
        // ======================================

        const projects = await Project.find({
            user: req.session.userId
        }).sort({
            createdAt: -1
        });


        // ======================================
        // TASK STATISTICS
        // ======================================

        const totalTasks = tasks.length;

        const completedTasks = tasks.filter(
            task => task.status === "Completed"
        ).length;

        const pendingTasks = tasks.filter(
            task => task.status === "Pending"
        ).length;


        // ======================================
        // RENDER DASHBOARD
        // ======================================

        res.render("index", {

            tasks,

            projects,

            totalTasks,

            completedTasks,

            pendingTasks,

            userName:
                req.session.userName || "User"

        });

    } catch (error) {

        console.error(
            "Error loading dashboard:",
            error
        );

        res.status(500).send(
            "Error loading dashboard"
        );

    }

});


// ==========================================
// ANALYTICS
// ==========================================

app.get("/analytics", async (req, res) => {

    // User must be logged in
    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {

        // ======================================
        // GET USER'S TASKS
        // ======================================

        const tasks = await Task.find({
            user: req.session.userId
        }).sort({
            createdAt: -1
        });


        // ======================================
        // GET USER'S PROJECTS
        // ======================================

        const projects = await Project.find({
            user: req.session.userId
        }).sort({
            createdAt: -1
        });


        // ======================================
        // BASIC TASK COUNTS
        // ======================================

        const totalTasks =
            tasks.length;


        const completedTasks =
            tasks.filter(
                task =>
                    task.status === "Completed"
            ).length;


        const pendingTasks =
            tasks.filter(
                task =>
                    task.status === "Pending"
            ).length;


        // ======================================
        // TODAY
        // ======================================

        const today = new Date();

        today.setHours(
            0,
            0,
            0,
            0
        );


        // ======================================
        // OVERDUE TASKS
        // ======================================

        const overdueTasks =
            tasks.filter(task => {

                if (
                    !task.dueDate ||
                    task.status === "Completed"
                ) {
                    return false;
                }

                const dueDate =
                    new Date(task.dueDate);

                dueDate.setHours(
                    0,
                    0,
                    0,
                    0
                );

                return dueDate < today;

            }).length;


        // ======================================
        // COMPLETION RATE
        // ======================================

        const completionRate =
            totalTasks > 0
                ? Math.round(
                    (
                        completedTasks /
                        totalTasks
                    ) * 100
                )
                : 0;


        // ======================================
        // PRIORITY COUNTS
        // ======================================

        const highPriority =
            tasks.filter(
                task =>
                    task.priority === "High"
            ).length;


        const mediumPriority =
            tasks.filter(
                task =>
                    task.priority === "Medium"
            ).length;


        const lowPriority =
            tasks.filter(
                task =>
                    task.priority === "Low"
            ).length;


        // ======================================
        // UPCOMING TASKS
        // ======================================

        const upcomingTasks =
            tasks
                .filter(task => {

                    if (
                        !task.dueDate ||
                        task.status === "Completed"
                    ) {
                        return false;
                    }

                    const dueDate =
                        new Date(task.dueDate);

                    dueDate.setHours(
                        0,
                        0,
                        0,
                        0
                    );

                    return dueDate >= today;

                })
                .sort((a, b) => {

                    return (
                        new Date(a.dueDate) -
                        new Date(b.dueDate)
                    );

                })
                .slice(0, 5);


        // ======================================
        // 7-DAY ACTIVITY
        // ======================================

        const activity = [];


        for (
            let i = 6;
            i >= 0;
            i--
        ) {

            const date =
                new Date();

            date.setHours(
                0,
                0,
                0,
                0
            );

            date.setDate(
                date.getDate() - i
            );


            const nextDate =
                new Date(date);

            nextDate.setDate(
                nextDate.getDate() + 1
            );


            const count =
                tasks.filter(task => {

                    if (!task.createdAt) {
                        return false;
                    }

                    const created =
                        new Date(
                            task.createdAt
                        );

                    return (
                        created >= date &&
                        created < nextDate
                    );

                }).length;


            activity.push({

                label:
                    date.toLocaleDateString(
                        "en-US",
                        {
                            weekday: "short"
                        }
                    ),

                count

            });

        }


        // ======================================
        // PROJECT WORKLOAD
        // ======================================

        const projectWorkload =
            projects.map(project => {

                const projectTasks =
                    tasks.filter(task => {

                        if (!task.project) {
                            return false;
                        }

                        return (
                            String(task.project) ===
                            String(project._id)
                        );

                    });


                return {

                    name:
                        project.name,

                    color:
                        project.color ||
                        "#5ee0a0",

                    count:
                        projectTasks.length

                };

            });


        // ======================================
        // PRODUCTIVITY INSIGHTS
        // ======================================

        const insights = [];


        // --------------------------------------
        // COMPLETION INSIGHT
        // --------------------------------------

        if (totalTasks === 0) {

            insights.push({

                icon: "○",

                title:
                    "Start building momentum",

                text:
                    "Create your first task to start tracking your productivity."

            });

        } else if (
            completionRate >= 80
        ) {

            insights.push({

                icon: "✓",

                title:
                    "Excellent completion rate",

                text:
                    `You've completed ${completionRate}% of your tasks. Keep up the great work.`

            });

        } else if (
            completionRate >= 50
        ) {

            insights.push({

                icon: "↗",

                title:
                    "Good progress",

                text:
                    `You've completed ${completionRate}% of your tasks. Keep pushing toward your goals.`

            });

        } else {

            insights.push({

                icon: "→",

                title:
                    "Room to improve",

                text:
                    `You have ${pendingTasks} pending task${pendingTasks === 1 ? "" : "s"}. Focus on finishing your highest-priority work.`

            });

        }


        // --------------------------------------
        // OVERDUE INSIGHT
        // --------------------------------------

        if (overdueTasks > 0) {

            insights.push({

                icon: "!",

                title:
                    "Overdue tasks need attention",

                text:
                    `You currently have ${overdueTasks} overdue task${overdueTasks === 1 ? "" : "s"}. Consider handling these first.`

            });

        } else {

            insights.push({

                icon: "✓",

                title:
                    "You're on schedule",

                text:
                    "You don't currently have any overdue tasks."

            });

        }


        // --------------------------------------
        // PRIORITY INSIGHT
        // --------------------------------------

        if (highPriority > 0) {

            insights.push({

                icon: "!",

                title:
                    "High-priority workload",

                text:
                    `You have ${highPriority} high-priority task${highPriority === 1 ? "" : "s"} that may need immediate attention.`

            });

        } else {

            insights.push({

                icon: "○",

                title:
                    "Priority workload looks balanced",

                text:
                    "You currently don't have any high-priority tasks."

            });

        }


        // ======================================
        // RENDER ANALYTICS
        // ======================================

        res.render(
            "analytics",
            {

                tasks,

                projects,

                totalTasks,

                completedTasks,

                pendingTasks,

                overdueTasks,

                completionRate,

                highPriority,

                mediumPriority,

                lowPriority,

                upcomingTasks,

                activity,

                projectWorkload,

                insights,

                userName:
                    req.session.userName ||
                    "User"

            }
        );


    } catch (error) {

        console.error(
            "Error loading analytics:",
            error
        );

        res.status(500).send(
            "Error loading analytics"
        );

    }

});


// ==========================================
// 404 PAGE
// ==========================================

// IMPORTANT:
// This MUST be at the bottom of the routes.

app.use((req, res) => {

    res.status(404).send(
        "Page not found"
    );

});


// ==========================================
// START SERVER
// ==========================================

app.listen(
    PORT,
    () => {

        console.log(
            `TaskFlow running at http://localhost:${PORT}`
        );

    }
);