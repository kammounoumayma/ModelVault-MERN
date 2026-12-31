const mongoose = require("mongoose");

const datasetSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            trim: true
        },
        source: {
            type: String,
            required: true
        },
        format: {
            type: String,
            enum: ["CSV", "JSON", "XLSX", "TXT", "Other"],
            required: true
        },
        rows: {
            type: Number,
            required: true,
            min: 0
        },
        columns: {
            type: Number,
            required: true,
            min: 1
        },
        version: {
            type: String,
            default: "1.0"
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

module.exports = mongoose.model("Dataset", datasetSchema);