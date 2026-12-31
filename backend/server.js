const express = require("express");
const cors = require("cors");

require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Route principale
app.get("/", (req, res) => {
    res.status(200).json({
        message: "ModelVault API is running"
    });
});

// Routes d'authentification
app.use("/api/auth", authRoutes);

// Démarrage du serveur
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`ModelVault server running on port ${PORT}`);
    });
});