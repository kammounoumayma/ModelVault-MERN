const mongoose = require("mongoose");

const experimentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        algorithm: {
            type: String,
            required: true,
            trim: true
        },
        parameters: {
            type: mongoose.Schema.Types.Mixed,
            default: () => ({})
        },
        metrics: {
            type: mongoose.Schema.Types.Mixed,
            default: () => ({})
        },
        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "AIProject",
            required: true
        },
        dataset: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Dataset",
            required: true
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Experiment", experimentSchema);