const User = require("../models/User");
const AIProject = require("../models/AIProject");
const Dataset = require("../models/Dataset");
const Experiment = require("../models/Experiment");
const ModelVersion = require("../models/ModelVersion");

const getDashboard = async (req, res) => {
    try {
        const isAdmin = req.user.role === "admin";

        // Projets accessibles
        const projectFilter = isAdmin
            ? {}
            : { members: req.user._id };

        const projects = await AIProject.find(projectFilter);

        const projectIds = projects.map(project => project._id);

        const datasetIds = projects.flatMap(
            project => project.datasets
        );

        // Datasets accessibles
        const datasetFilter = isAdmin
            ? {}
            : {
                $or: [
                    { createdBy: req.user._id },
                    { _id: { $in: datasetIds } }
                ]
            };

        // Expérimentations accessibles
        const experiments = await Experiment.find({
            project: { $in: projectIds }
        });

        const experimentIds = experiments.map(
            experiment => experiment._id
        );

        // Statistiques
        const totalDatasets = await Dataset.countDocuments(
            datasetFilter
        );

        const totalModels = await ModelVersion.countDocuments({
            experiment: { $in: experimentIds }
        });

        const totalUsers = isAdmin
            ? await User.countDocuments()
            : undefined;

        // Répartition des projets par statut
        const projectsByStatus = {
            planned: projects.filter(
                p => p.status === "planned"
            ).length,

            in_progress: projects.filter(
                p => p.status === "in_progress"
            ).length,

            completed: projects.filter(
                p => p.status === "completed"
            ).length
        };

        // Performances des expérimentations
        const experimentPerformance = experiments.map(exp => ({
            name: exp.name,
            algorithm: exp.algorithm,
            metrics: exp.metrics
        }));

        res.status(200).json({
            statistics: {
                totalUsers,
                totalProjects: projects.length,
                totalDatasets,
                totalExperiments: experiments.length,
                totalModels
            },
            projectsByStatus,
            experimentPerformance
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Erreur lors du chargement du dashboard"
        });
    }
};

module.exports = { getDashboard };