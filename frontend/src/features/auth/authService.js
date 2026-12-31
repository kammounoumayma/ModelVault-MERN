import api from "../../api/axios";

// Inscription
const register = async (userData) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
};

// Connexion
const login = async (userData) => {
    const response = await api.post("/auth/login", userData);

    const { _id, name, email, role, token } = response.data;

    if (!token || !_id || !role) {
        throw new Error("Réponse d'authentification invalide");
    }

    const user = {
        _id,
        name,
        email,
        role
    };

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    return { user, token };
};

// Récupération du profil
const getProfile = async () => {
    const response = await api.get("/auth/profile");
    return response.data;
};

// Déconnexion
const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
};

const authService = {
    register,
    login,
    getProfile,
    logout
};

export default authService;