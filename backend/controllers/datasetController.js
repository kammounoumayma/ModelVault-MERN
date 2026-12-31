const Dataset = require("../models/Dataset");
const AIProject = require("../models/AIProject");
const Experiment = require("../models/Experiment");

// Filtrage des datasets accessibles
const accessFilter = async (user) => {
    if (user.role === "admin") {
        return {};
    }

    const projects = await AIProject.find({
        members: user._id
    }).select("datasets");

    const datasetIds = projects.flatMap(
        project => project.datasets
    );

    return {
        $or: [
            { createdBy: user._id },
            { _id: { $in: datasetIds } }
        ]
    };
};

// GET : Liste des datasets
const getDatasets = async (req, res) => {
    const filter = await accessFilter(req.user);

    const datasets = await Dataset.find(filter)
        .populate("createdBy", "name email role")
        .sort({ createdAt: -1 });

    res.status(200).json(datasets);
};

// GET : Dataset par ID
const getDatasetById = async (req, res) => {
    const filter = await accessFilter(req.user);

    const dataset = await Dataset.findOne({
        _id: req.params.id,
        ...filter
    }).populate("createdBy", "name email role");

    if (!dataset) {
        return res.status(404).json({
            message: "Dataset introuvable ou inaccessible"
        });
    }

    res.status(200).json(dataset);
};

// POST : Création d'un dataset
const createDataset = async (req, res) => {
    const {
        name,
        description,
        source,
        format,
        rows,
        columns,
        version
    } = req.body;

    const dataset = await Dataset.create({
        name,
        description,
        source,
        format,
        rows,
        columns,
        version,
        createdBy: req.user._id
    });

    await dataset.populate("createdBy", "name email role");

    res.status(201).json(dataset);
};

// PUT : Modification d'un dataset
const updateDataset = async (req, res) => {
    const filter = await accessFilter(req.user);

    const dataset = await Dataset.findOne({
        _id: req.params.id,
        ...filter
    });

    if (!dataset) {
        return res.status(404).json({
            message: "Dataset introuvable ou inaccessible"
        });
    }

    if (
        req.user.role !== "admin" &&
        !dataset.createdBy.equals(req.user._id)
    ) {
        return res.status(403).json({
            message: "Modification réservée au créateur ou à l'administrateur"
        });
    }

    const fields = [
        "name",
        "description",
        "source",
        "format",
        "rows",
        "columns",
        "version"
    ];

    fields.forEach(field => {
        if (req.body[field] !== undefined) {
            dataset[field] = req.body[field];
        }
    });

    await dataset.save();
    await dataset.populate("createdBy", "name email role");

    res.status(200).json(dataset);
};

// DELETE : Suppression d'un dataset
const deleteDataset = async (req, res) => {
    const filter = await accessFilter(req.user);

    const dataset = await Dataset.findOne({
        _id: req.params.id,
        ...filter
    });

    if (!dataset) {
        return res.status(404).json({
            message: "Dataset introuvable ou inaccessible"
        });
    }

    if (
        req.user.role !== "admin" &&
        !dataset.createdBy.equals(req.user._id)
    ) {
        return res.status(403).json({
            message: "Suppression réservée au créateur ou à l'administrateur"
        });
    }

    const hasRelations = await Promise.all([
        AIProject.exists({ datasets: dataset._id }),
        Experiment.exists({ dataset: dataset._id })
    ]);

    if (hasRelations.some(Boolean)) {
        return res.status(409).json({
            message: "Ce dataset est utilisé dans un projet ou une expérimentation"
        });
    }

    await dataset.deleteOne();

    res.status(200).json({
        message: "Dataset supprimé avec succès"
    });
};

module.exports = {
    getDatasets,
    getDatasetById,
    createDataset,
    updateDataset,
    deleteDataset
};