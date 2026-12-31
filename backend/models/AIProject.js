const mongoose = require("mongoose");

const aiProjectSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            required: true
        },
        domain: {
            type: String,
            required: true,
            trim: true
        },
        status: {
            type: String,
            enum: ["planned", "in_progress", "completed"],
            default: "planned"
        },
        members: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ],
        datasets: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Dataset"
            }
        ]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("AIProject", aiProjectSchema);