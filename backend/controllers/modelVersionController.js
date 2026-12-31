
const mongoose = require("mongoose");
const ModelVersion = require("../models/ModelVersion");
const Experiment = require("../models/Experiment");
const AIProject = require("../models/AIProject");

// Vérifier les expérimentations accessibles
const getAccessibleExperiments = async (user) => {
    if (user.role === "admin") {
        return {};
    }

    const projects = await AIProject.find({
        members: user._id
    }).select("_id");

    return {
        project: { $in: projects.map(p => p._id) }
    };
};

// Enrichir les références
const populateVersion = (query) => {
    return query.populate({
        path: "experiment",
        populate: [
            { path: "project", select: "title status" },
            { path: "dataset", select: "name version" },
            { path: "createdBy", select: "name email role" }
        ]
    });
};

// Gestion des erreurs
const handleError = (res, error) => {
    if (error.name === "ValidationError" ||
        error.name === "CastError") {
        return res.status(400).json({
            message: error.message
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            message: "Cette version existe déjà"
        });
    }

    console.error(error);

    return res.status(500).json({
        message: "Erreur serveur"
    });
};

// CREATE
exports.createModelVersion = async (req, res) => {
    try {
        const {
            name, version, experiment,
            artifactUrl, status
        } = req.body;

        if (!mongoose.isValidObjectId(experiment)) {
            return res.status(400).json({
                message: "Identifiant expérimentation invalide"
            });
        }

        const access = await getAccessibleExperiments(req.user);

        const exp = await Experiment.findOne({
            _id: experiment,
            ...access
        });

        if (!exp) {
            return res.status(404).json({
                message: "Expérimentation introuvable ou inaccessible"
            });
        }

        if (req.user.role !== "admin" &&
            exp.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Création non autorisée"
            });
        }

        const model = await ModelVersion.create({
            name,
            version,
            experiment,
            artifactUrl,
            status
        });

        const result = await populateVersion(
            ModelVersion.findById(model._id)
        );

        res.status(201).json(result);

    } catch (error) {
        handleError(res, error);
    }
};

// READ ALL
exports.getModelVersions = async (req, res) => {
    try {
        const access = await getAccessibleExperiments(req.user);

        const experiments = await Experiment.find(access)
            .select("_id");

        const models = await populateVersion(
            ModelVersion.find({
                experiment: {
                    $in: experiments.map(e => e._id)
                }
            }).sort({ createdAt: -1 })
        );

        res.status(200).json(models);

    } catch (error) {
        handleError(res, error);
    }
};

// READ BY ID
exports.getModelVersionById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Identifiant invalide"
            });
        }

        const access = await getAccessibleExperiments(req.user);

        const experiments = await Experiment.find(access)
            .select("_id");

        const model = await populateVersion(
            ModelVersion.findOne({
                _id: req.params.id,
                experiment: {
                    $in: experiments.map(e => e._id)
                }
            })
        );

        if (!model) {
            return res.status(404).json({
                message: "Version introuvable ou inaccessible"
            });
        }

        res.status(200).json(model);

    } catch (error) {
        handleError(res, error);
    }
};

// UPDATE
exports.updateModelVersion = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Identifiant invalide"
            });
        }

        const model = await ModelVersion.findById(req.params.id);

        if (!model) {
            return res.status(404).json({
                message: "Version introuvable"
            });
        }

        const access = await getAccessibleExperiments(req.user);

        const exp = await Experiment.findOne({
            _id: model.experiment,
            ...access
        });

        if (!exp) {
            return res.status(404).json({
                message: "Version introuvable ou inaccessible"
            });
        }

        if (req.user.role !== "admin" &&
            exp.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Modification non autorisée"
            });
        }

        const fields = [
            "name", "version", "artifactUrl", "status"
        ];

        fields.forEach(field => {
            if (req.body[field] !== undefined) {
                model[field] = req.body[field];
            }
        });

        await model.save();

        const result = await populateVersion(
            ModelVersion.findById(model._id)
        );

        res.status(200).json(result);

    } catch (error) {
        handleError(res, error);
    }
};

// DELETE
exports.deleteModelVersion = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Identifiant invalide"
            });
        }

        const model = await ModelVersion.findById(req.params.id);

        if (!model) {
            return res.status(404).json({
                message: "Version introuvable"
            });
        }

        const access = await getAccessibleExperiments(req.user);

        const exp = await Experiment.findOne({
            _id: model.experiment,
            ...access
        });

        if (!exp) {
            return res.status(404).json({
                message: "Version introuvable ou inaccessible"
            });
        }

        if (req.user.role !== "admin" &&
            exp.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Suppression non autorisée"
            });
        }

        await model.deleteOne();

        res.status(200).json({
            message: "Version supprimée avec succès"
        });

    } catch (error) {
        handleError(res, error);
    }
};
