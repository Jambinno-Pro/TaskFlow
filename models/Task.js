const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },

        description: {
            type: String,
            default: ""
        },

        priority: {
            type: String,
            default: "Medium"
        },

        dueDate: {
            type: Date
        },

        status: {
            type: String,
            default: "Pending"
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            default: null
        }
    },

    {
        timestamps: true
    }
);

module.exports = mongoose.model("Task", taskSchema);