const mongoose = require("mongoose");
const Experiment = require("../models/Experiment");
const AIProject = require("../models/AIProject");
const Dataset = require("../models/Dataset");
const ModelVersion = require("../models/ModelVersion");

// Projets accessibles à l'utilisateur
const projectFilter = (user) => {
    return user.role === "admin"
        ? {}
        : { members: user._id };
};

// Filtrage des expérimentations
const accessFilter = async (user) => {
    if (user.role === "admin") {
        return {};
    }

    const projects = await AIProject.find(
        projectFilter(user)
    ).select("_id");

    return {
        project: {
            $in: projects.map(project => project._id)
        }
    };
};

// Vérification projet et dataset
const validateRelations = async (
    projectId, datasetId, user
) => {
    if (
        !mongoose.isValidObjectId(projectId) ||
        !mongoose.isValidObjectId(datasetId)
    ) {
        return {
            status: 400,
            message: "Identifiant projet ou dataset invalide"
        };
    }

    const project = await AIProject.findOne({
        _id: projectId,
        ...projectFilter(user)
    });

    if (!project) {
        return {
            status: 404,
            message: "Projet introuvable ou inaccessible"
        };
    }

    const dataset = await Dataset.findById(datasetId);

    if (!dataset) {
        return {
            status: 404,
            message: "Dataset introuvable"
        };
    }

    const isAssociated = project.datasets.some(
        id => id.equals(dataset._id)
    );

    if (!isAssociated) {
        return {
            status: 400,
            message: "Le dataset doit être associé au projet"
        };
    }

    return null;
};

// Relations à charger
const relations = [
    {
        path: "project",
        select: "title domain status"
    },
    {
        path: "dataset",
        select: "name format version rows columns"
    },
    {
        path: "createdBy",
        select: "name email role"
    }
];

// GET : Liste des expérimentations
const getExperiments = async (req, res) => {
    const filter = await accessFilter(req.user);

    const experiments = await Experiment.find(filter)
        .populate(relations)
        .sort({ createdAt: -1 });

    res.status(200).json(experiments);
};

// GET : Expérimentation par ID
const getExperimentById = async (req, res) => {
    const filter = await accessFilter(req.user);

    const experiment = await Experiment.findOne({
        _id: req.params.id,
        ...filter
    }).populate(relations);

    if (!experiment) {
        return res.status(404).json({
            message: "Expérimentation introuvable ou inaccessible"
        });
    }

    res.status(200).json(experiment);
};

// POST : Création
const createExperiment = async (req, res) => {
    const {
        name,
        algorithm,
        parameters,
        metrics,
        project,
        dataset
    } = req.body;

    const error = await validateRelations(
        project, dataset, req.user
    );

    if (error) {
        return res.status(error.status).json({
            message: error.message
        });
    }

    const experiment = await Experiment.create({
        name,
        algorithm,
        parameters,
        metrics,
        project,
        dataset,
        createdBy: req.user._id
    });

    await experiment.populate(relations);

    res.status(201).json(experiment);
};

// PUT : Modification
const updateExperiment = async (req, res) => {
    const filter = await accessFilter(req.user);

    const experiment = await Experiment.findOne({
        _id: req.params.id,
        ...filter
    });

    if (!experiment) {
        return res.status(404).json({
            message: "Expérimentation introuvable ou inaccessible"
        });
    }

    if (
        req.user.role !== "admin" &&
        !experiment.createdBy.equals(req.user._id)
    ) {
        return res.status(403).json({
            message: "Modification non autorisée"
        });
    }

    const project = req.body.project ?? experiment.project;
    const dataset = req.body.dataset ?? experiment.dataset;

    const error = await validateRelations(
        project, dataset, req.user
    );

    if (error) {
        return res.status(error.status).json({
            message: error.message
        });
    }

    const fields = [
        "name",
        "algorithm",
        "parameters",
        "metrics",
        "project",
        "dataset"
    ];

    fields.forEach(field => {
        if (req.body[field] !== undefined) {
            experiment[field] = req.body[field];
        }
    });

    await experiment.save();
    await experiment.populate(relations);

    res.status(200).json(experiment);
};

// DELETE : Suppression
const deleteExperiment = async (req, res) => {
    const filter = await accessFilter(req.user);

    const experiment = await Experiment.findOne({
        _id: req.params.id,
        ...filter
    });

    if (!experiment) {
        return res.status(404).json({
            message: "Expérimentation introuvable ou inaccessible"
        });
    }

    if (
        req.user.role !== "admin" &&
        !experiment.createdBy.equals(req.user._id)
    ) {
        return res.status(403).json({
            message: "Suppression non autorisée"
        });
    }

    const hasVersions = await ModelVersion.exists({
        experiment: experiment._id
    });

    if (hasVersions) {
        return res.status(409).json({
            message: "Cette expérimentation possède des versions de modèles"
        });
    }

    await experiment.deleteOne();

    res.status(200).json({
        message: "Expérimentation supprimée avec succès"
    });
};

module.exports = {
    getExperiments,
    getExperimentById,
    createExperiment,
    updateExperiment,
    deleteExperiment
};