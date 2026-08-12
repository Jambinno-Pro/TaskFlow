const express = require("express");
const router = express.Router();

const Task = require("../models/Task");


// ==========================================
// CREATE TASK
// ==========================================

router.post("/", async (req, res) => {

    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {

        const {
            title,
            description,
            priority,
            dueDate,
            project
        } = req.body;

        const task = new Task({

            title: title,

            description: description || "",

            priority: priority || "Medium",

            dueDate: dueDate || null,

            project: project || null,

            user: req.session.userId

        });

        await task.save();

        res.redirect("/");

    } catch (error) {

        console.error("Error creating task:", error);

        res.status(500).send("Error creating task");

    }

});


// ==========================================
// EDIT TASK PAGE
// ==========================================

router.get("/:id/edit", async (req, res) => {

    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {

        const task = await Task.findOne({
            _id: req.params.id,
            user: req.session.userId
        });

        if (!task) {
            return res.status(404).send("Task not found");
        }

        res.render("edit", {
            task: task
        });

    } catch (error) {

        console.error("Error loading task:", error);

        res.status(500).send("Error loading task");

    }

});


// ==========================================
// UPDATE TASK
// ==========================================

router.post("/:id/edit", async (req, res) => {

    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {

        const {
            title,
            description,
            priority,
            dueDate,
            project
        } = req.body;

        const task = await Task.findOneAndUpdate(

            {
                _id: req.params.id,
                user: req.session.userId
            },

            {
                title: title,

                description: description || "",

                priority: priority || "Medium",

                dueDate: dueDate || null,

                project: project || null
            },

            {
                new: true
            }

        );

        if (!task) {
            return res.status(404).send("Task not found");
        }

        res.redirect("/");

    } catch (error) {

        console.error("Error updating task:", error);

        res.status(500).send("Error updating task");

    }

});


// ==========================================
// MARK TASK COMPLETE
// ==========================================

router.post("/:id/complete", async (req, res) => {

    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {

        const task = await Task.findOneAndUpdate(

            {
                _id: req.params.id,
                user: req.session.userId
            },

            {
                status: "Completed"
            },

            {
                new: true
            }

        );

        if (!task) {
            return res.status(404).send("Task not found");
        }

        res.redirect("/");

    } catch (error) {

        console.error("Error completing task:", error);

        res.status(500).send("Error completing task");

    }

});


// ==========================================
// DELETE TASK
// ==========================================

router.post("/:id/delete", async (req, res) => {

    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {

        const task = await Task.findOneAndDelete({

            _id: req.params.id,

            user: req.session.userId

        });

        if (!task) {
            return res.status(404).send("Task not found");
        }

        res.redirect("/");

    } catch (error) {

        console.error("Error deleting task:", error);

        res.status(500).send("Error deleting task");

    }

});


module.exports = router;