const express = require("express");
const cors = require("cors");

require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const datasetRoutes = require("./routes/datasetRoutes");
const experimentRoutes = require("./routes/experimentRoutes");
const modelVersionRoutes = require("./routes/modelVersionRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const {
    notFound,
    errorHandler
} = require("./middlewares/errorMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        message: "ModelVault API is running"
    });
});

// Routes API
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/datasets", datasetRoutes);
app.use("/api/experiments", experimentRoutes);
app.use("/api/models", modelVersionRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Gestion des erreurs
app.use(notFound);
app.use(errorHandler);

// Démarrage du serveur
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`ModelVault server running on port ${PORT}`);
    });
});