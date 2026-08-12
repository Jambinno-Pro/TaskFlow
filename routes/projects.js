const express = require("express");
const router = express.Router();

const Project = require("../models/Project");
const Task = require("../models/Task");


// ==========================================
// NEW PROJECT PAGE
// ==========================================

router.get("/new", (req, res) => {

    if (!req.session.userId) {
        return res.redirect("/login");
    }

    res.render("new-project");

});


// ==========================================
// CREATE PROJECT
// ==========================================

router.post("/", async (req, res) => {

    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {

        const {
            name,
            description,
            color
        } = req.body;

        const project = new Project({

            name,

            description: description || "",

            color: color || "#22c55e",

            user: req.session.userId

        });

        await project.save();

        res.redirect("/");

    } catch (error) {

        console.error(
            "Error creating project:",
            error
        );

        res.status(500).send(
            "Error creating project"
        );

    }

});


// ==========================================
// VIEW PROJECT
// ==========================================

router.get("/:id", async (req, res) => {

    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {

        // Find the project belonging to this user
        const project = await Project.findOne({

            _id: req.params.id,

            user: req.session.userId

        });

        if (!project) {

            return res.status(404).send(
                "Project not found"
            );

        }


        // Find tasks belonging to this project
        const tasks = await Task.find({

            project: project._id,

            user: req.session.userId

        }).sort({

            createdAt: -1

        });


        // Project statistics
        const totalTasks = tasks.length;

        const completedTasks = tasks.filter(
            task => task.status === "Completed"
        ).length;

        const pendingTasks = tasks.filter(
            task => task.status === "Pending"
        ).length;


        // Display project page
        res.render("project", {

            project,

            tasks,

            totalTasks,

            completedTasks,

            pendingTasks

        });

    } catch (error) {

        console.error(
            "Error loading project:",
            error
        );

        res.status(500).send(
            "Error loading project"
        );

    }

});


// ==========================================
// DELETE PROJECT
// ==========================================

router.post("/:id/delete", async (req, res) => {

    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {

        await Project.findOneAndDelete({

            _id: req.params.id,

            user: req.session.userId

        });

        // Remove project reference from tasks
        await Task.updateMany(

            {
                project: req.params.id,

                user: req.session.userId
            },

            {
                $set: {
                    project: null
                }
            }

        );

        res.redirect("/");

    } catch (error) {

        console.error(
            "Error deleting project:",
            error
        );

        res.status(500).send(
            "Error deleting project"
        );

    }

});


module.exports = router;