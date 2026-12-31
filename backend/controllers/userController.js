const User = require("../models/User");
const AIProject = require("../models/AIProject");
const Dataset = require("../models/Dataset");
const Experiment = require("../models/Experiment");

// GET : tous les utilisateurs
const getUsers = async (req, res) => {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json(users);
};

// GET : utilisateur par ID
const getUserById = async (req, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        return res.status(404).json({
            message: "Utilisateur introuvable"
        });
    }

    res.status(200).json(user);
};

// POST : créer un utilisateur
const createUser = async (req, res) => {
    const { name, email, password, role } = req.body;

    const exists = await User.findOne({ email });

    if (exists) {
        return res.status(409).json({
            message: "Cette adresse email existe déjà"
        });
    }

    const user = await User.create({
        name,
        email,
        password,
        role: role || "user"
    });

    res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    });
};

// PUT : modifier un utilisateur
const updateUser = async (req, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        return res.status(404).json({
            message: "Utilisateur introuvable"
        });
    }

    const { name, email, password, role } = req.body;

    if (
        user._id.equals(req.user._id) &&
        role !== undefined &&
        role !== "admin"
    ) {
        return res.status(400).json({
            message: "Impossible de retirer votre propre rôle admin"
        });
    }

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (role !== undefined) user.role = role;
    if (password !== undefined) user.password = password;

    await user.save();

    res.status(200).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    });
};

// DELETE : supprimer un utilisateur
const deleteUser = async (req, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        return res.status(404).json({
            message: "Utilisateur introuvable"
        });
    }

    if (user._id.equals(req.user._id)) {
        return res.status(400).json({
            message: "Impossible de supprimer votre propre compte"
        });
    }

    const hasRelations = await Promise.all([
        AIProject.exists({ members: user._id }),
        Dataset.exists({ createdBy: user._id }),
        Experiment.exists({ createdBy: user._id })
    ]);

    if (hasRelations.some(Boolean)) {
        return res.status(409).json({
            message: "Cet utilisateur possède des relations actives"
        });
    }

    await user.deleteOne();

    res.status(200).json({
        message: "Utilisateur supprimé avec succès"
    });
};

module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};