
const express = require("express");
const router = express.Router();

const {
    createModelVersion,
    getModelVersions,
    getModelVersionById,
    updateModelVersion,
    deleteModelVersion
} = require("../controllers/modelVersionController");

const { protect } = require("../middlewares/authMiddleware");

router.use(protect);

router.route("/")
    .get(getModelVersions)
    .post(createModelVersion);

router.route("/:id")
    .get(getModelVersionById)
    .put(updateModelVersion)
    .delete(deleteModelVersion);

module.exports = router;
