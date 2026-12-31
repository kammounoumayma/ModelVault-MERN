const express = require("express");

const {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
} = require("../controllers/projectController");

const {
    protect,
    adminOnly
} = require("../middlewares/authMiddleware");

const router = express.Router();

// Authentification obligatoire
router.use(protect);

router.route("/")
    .get(getProjects)
    .post(adminOnly, createProject);

router.route("/:id")
    .get(getProjectById)
    .put(adminOnly, updateProject)
    .delete(adminOnly, deleteProject);

module.exports = router;