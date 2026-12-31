const express = require("express");

const {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
} = require("../controllers/userController");

const {
    protect,
    adminOnly
} = require("../middlewares/authMiddleware");

const router = express.Router();

// Protection de toutes les routes
router.use(protect, adminOnly);

router.route("/")
    .get(getUsers)
    .post(createUser);

router.route("/:id")
    .get(getUserById)
    .put(updateUser)
    .delete(deleteUser);

module.exports = router;