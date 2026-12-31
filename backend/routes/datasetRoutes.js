const express = require("express");

const {
    getDatasets,
    getDatasetById,
    createDataset,
    updateDataset,
    deleteDataset
} = require("../controllers/datasetController");

const {
    protect
} = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(protect);

router.route("/")
    .get(getDatasets)
    .post(createDataset);

router.route("/:id")
    .get(getDatasetById)
    .put(updateDataset)
    .delete(deleteDataset);

module.exports = router;