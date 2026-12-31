// Gestion des routes inexistantes
const notFound = (req, res) => {
    res.status(404).json({
        message: "Route introuvable"
    });
};

// Gestion centralisée des erreurs
const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    if (err.name === "CastError") {
        return res.status(400).json({
            message: "Identifiant invalide"
        });
    }

    if (err.name === "ValidationError") {
        return res.status(400).json({
            message: "Données invalides",
            errors: Object.values(err.errors)
                .map(error => error.message)
        });
    }

    if (err.code === 11000) {
        return res.status(409).json({
            message: "Cette donnée existe déjà"
        });
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Format JSON invalide"
        });
    }

    console.error(err.name, err.code || "");

    return res.status(500).json({
        message: "Erreur interne du serveur"
    });
};

module.exports = { notFound, errorHandler };