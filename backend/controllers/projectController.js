const mongoose = require("mongoose");
const AIProject = require("../models/AIProject");
const User = require("../models/User");
const Dataset = require("../models/Dataset");
const Experiment = require("../models/Experiment");

// Vérification des références
const validReferences = async (Model, ids) => {
    if (!Array.isArray(ids)) return false;

    if (!ids.every(id => mongoose.isObjectIdOrHexString(id))) {
        return false;
    }

    const uniqueIds = [...new Set(ids.map(String))];

    const count = await Model.countDocuments({
        _id: { $in: uniqueIds }
    });

    return count === uniqueIds.length;
};

// Filtrage selon le rôle
const accessFilter = (user) => {
    return user.role === "admin"
        ? {}
        : { members: user._id };
};

// GET : Liste des projets
const getProjects = async (req, res) => {
    const projects = await AIProject
        .find(accessFilter(req.user))
        .populate("members", "name email role")
        .populate("datasets")
        .sort({ createdAt: -1 });

    res.status(200).json(projects);
};

// GET : Projet par ID
const getProjectById = async (req, res) => {
    const project = await AIProject.findOne({
        _id: req.params.id,
        ...accessFilter(req.user)
    })
        .populate("members", "name email role")
        .populate("datasets");

    if (!project) {
        return res.status(404).json({
            message: "Projet introuvable ou inaccessible"
        });
    }

    res.status(200).json(project);
};

// POST : Création d'un projet
const createProject = async (req, res) => {
    const {
        title,
        description,
        domain,
        status,
        members = [],
        datasets = []
    } = req.body;

    if (!(await validReferences(User, members)) ||
        !(await validReferences(Dataset, datasets))) {
        return res.status(400).json({
            message: "Membres ou datasets invalides"
        });
    }

    const project = await AIProject.create({
        title,
        description,
        domain,
        status,
        members: [...new Set(members.map(String))],
        datasets: [...new Set(datasets.map(String))]
    });

    await project.populate("members", "name email role");
    await project.populate("datasets");

    res.status(201).json(project);
};

// PUT : Modification d'un projet
const updateProject = async (req, res) => {
    const project = await AIProject.findById(req.params.id);

    if (!project) {
        return res.status(404).json({
            message: "Projet introuvable"
        });
    }

    const {
        title,
        description,
        domain,
        status,
        members,
        datasets
    } = req.body;

    if (members !== undefined) {
        if (!(await validReferences(User, members))) {
            return res.status(400).json({
                message: "Membres invalides"
            });
        }

        project.members = [...new Set(members.map(String))];
    }

    if (datasets !== undefined) {
        if (!(await validReferences(Dataset, datasets))) {
            return res.status(400).json({
                message: "Datasets invalides"
            });
        }

        const removedDatasets = project.datasets.filter(
            id => !datasets.map(String).includes(String(id))
        );

        const usedDataset = await Experiment.exists({
            project: project._id,
            dataset: { $in: removedDatasets }
        });

        if (usedDataset) {
            return res.status(409).json({
                message: "Un dataset est utilisé dans une expérimentation"
            });
        }

        project.datasets = [...new Set(datasets.map(String))];
    }

    if (title !== undefined) project.title = title;
    if (description !== undefined) project.description = description;
    if (domain !== undefined) project.domain = domain;
    if (status !== undefined) project.status = status;

    await project.save();

    await project.populate("members", "name email role");
    await project.populate("datasets");

    res.status(200).json(project);
};

// DELETE : Suppression d'un projet
const deleteProject = async (req, res) => {
    const project = await AIProject.findById(req.params.id);

    if (!project) {
        return res.status(404).json({
            message: "Projet introuvable"
        });
    }

    const hasExperiments = await Experiment.exists({
        project: project._id
    });

    if (hasExperiments) {
        return res.status(409).json({
            message: "Ce projet contient des expérimentations"
        });
    }

    await project.deleteOne();

    res.status(200).json({
        message: "Projet supprimé avec succès"
    });
};

module.exports = {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};