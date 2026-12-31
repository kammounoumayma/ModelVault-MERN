import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { Layers, Mail, Lock, Eye, EyeOff } from "lucide-react";
import "../styles/auth.css";

import authService from "../features/auth/authService";

import {
    setLoading,
    setCredentials,
    setError
} from "../features/auth/authSlice";

const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { loading, error } = useSelector(
        (state) => state.auth
    );

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        dispatch(setError(null));
        dispatch(setLoading(true));

        try {
            const data = await authService.login(formData);

            dispatch(setCredentials(data));

            navigate("/dashboard", { replace: true });

        } catch (error) {
            dispatch(
                setError(
                    error.response?.data?.message ||
                    error.message ||
                    "Erreur de connexion"
                )
            );
        }
    };

    return (
        <div className="auth-page">

            <div className="auth-card">

                <div className="auth-brand">
                    <Layers size={36} />
                    <h1>ModelVault</h1>
                </div>

                <h2>Bienvenue</h2>

                <p className="auth-subtitle">
                    Connectez-vous à votre espace de gestion IA.
                </p>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label htmlFor="email">
                            Adresse e-mail
                        </label>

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
                        <label htmlFor="password">
                            Mot de passe
                        </label>

                        <div className="input-wrapper">
                            <Lock size={18} />

                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Saisir votre mot de passe"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="current-password"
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
                                    : <Eye size={18} />
                                }
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="auth-button"
                        disabled={loading}
                    >
                        {loading
                            ? "Connexion en cours..."
                            : "Se connecter"}
                    </button>

                </form>

                <p className="auth-footer">
                    Pas encore de compte ?{" "}
                    <Link to="/register">
                        Créer un compte
                    </Link>
                </p>

            </div>
        </div>
    );
};

export default Login;