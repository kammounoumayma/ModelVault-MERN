const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Génération du token JWT
const generateToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );
};

// Inscription
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Tous les champs sont obligatoires"
            });
        }

        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({
                message: "Le mot de passe doit contenir au moins 8 caractères"
            });
        }

        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(409).json({
                message: "Cette adresse email existe déjà"
            });
        }

        const user = await User.create({
            name,
            email,
            password,
            role: "user"
        });

        return res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id)
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Cette adresse email existe déjà"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Données invalides"
            });
        }

        return res.status(500).json({
            message: "Erreur lors de l'inscription"
        });
    }
};

// Connexion
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== "string" ||
            typeof password !== "string" ||
            !email || !password) {
            return res.status(400).json({
                message: "Email et mot de passe obligatoires"
            });
        }

        const user = await User.findOne({ email })
            .select("+password");

        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect"
            });
        }

        return res.status(200).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id)
        });

    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la connexion"
        });
    }
};

// Profil utilisateur
const getProfile = async (req, res) => {
    return res.status(200).json({
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role
    });
};

module.exports = {
    register,
    login,
    getProfile
};