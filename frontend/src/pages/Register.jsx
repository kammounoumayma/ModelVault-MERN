import { useState } from "react";
import "../styles/auth.css";
import { Link, useNavigate } from "react-router-dom";
import {
    Layers, User, Mail, Lock, Eye, EyeOff
} from "lucide-react";

import authService from "../features/auth/authService";

const Register = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (formData.password !== formData.confirmPassword) {
            setError("Les mots de passe ne correspondent pas.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Le mot de passe doit contenir au moins 8 caractères.");
            return;
        }

        setLoading(true);

        try {
            await authService.register({
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password
            });

            navigate("/login", { replace: true });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Erreur lors de la création du compte"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">

                <div className="auth-brand">
                    <Layers size={36} />
                    <h1>ModelVault</h1>
                </div>

                <h2>Créer un compte</h2>

                <p className="auth-subtitle">
                    Rejoignez votre espace de gestion IA.
                </p>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label htmlFor="name">Nom complet</label>

                        <div className="input-wrapper">
                            <User size={18} />

                            <input
                                id="name"
                                type="text"
                                name="name"
                                placeholder="Saisir votre nom complet"
                                value={formData.name}
                                onChange={handleChange}
                                autoComplete="name"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Adresse e-mail</label>

                        <div className="input-wrapper">
                            <Mail size={18} />

                            <input
                                id="email"
                                type="email"
                                name="email"
                               placeholder="Saisir votre adresse e-mail"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Mot de passe</label>

                        <div className="input-wrapper">
                            <Lock size={18} />

                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                               placeholder="Saisir votre adresse e-mail"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                minLength={8}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                aria-label={showPassword
                                    ? "Masquer le mot de passe"
                                    : "Afficher le mot de passe"}
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                            >
                                {showPassword
                                    ? <EyeOff size={18} />
                                    : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">
                            Confirmer le mot de passe
                        </label>

                        <div className="input-wrapper">
                            <Lock size={18} />

                            <input
                                id="confirmPassword"
                                type={showPassword ? "text" : "password"}
                                name="confirmPassword"
                                placeholder="Confirmer votre mot de passe"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="auth-button"
                        disabled={loading}
                    >
                        {loading
                            ? "Création en cours..."
                            : "Créer un compte"}
                    </button>

                </form>

                <p className="auth-footer">
                    Déjà un compte ?{" "}
                    <Link to="/login">Se connecter</Link>
                </p>

            </div>
        </div>
    );
};

export default Register;