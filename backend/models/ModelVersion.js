const mongoose = require("mongoose");

const modelVersionSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        version: {
            type: String,
            required: true,
            trim: true
        },
        experiment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Experiment",
            required: true
        },
        artifactUrl: {
            type: String,
            trim: true
        },
        status: {
            type: String,
            enum: ["draft", "validated", "archived"],
            default: "draft"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("ModelVersion", modelVersionSchema);