import { useEffect, useState } from "react";
import {
    UserCircle,
    Mail,
    Shield,
    Fingerprint,
    RefreshCw
} from "lucide-react";

import authService from "../features/auth/authService";
import "../styles/profile.css";

const Profile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadProfile = async () => {
        setLoading(true);
        setError("");

        try {
            const data = await authService.getProfile();
            setProfile(data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Impossible de charger le profil"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProfile();
    }, []);

    const initials = profile?.name
        ?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase();

    const roleLabel =
        profile?.role === "admin"
            ? "Administrateur"
            : "Data Scientist";

    return (
        <div className="profile-page">

            <div className="profile-header">
                <div>
                    <h1>Mon profil</h1>
                    <p>
                        Consultez vos informations personnelles
                        et votre rôle.
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={loadProfile}
                    disabled={loading}
                >
                    <RefreshCw size={18} />
                    Actualiser
                </button>
            </div>

            {loading && (
                <div className="profile-message">
                    Chargement du profil...
                </div>
            )}

            {error && (
                <div className="crud-error">
                    {error}
                </div>
            )}

            {!loading && profile && !error && (
                <div className="profile-card">

                    <div className="profile-banner">

                        <div className="profile-avatar">
                            {initials || <UserCircle size={42} />}
                        </div>

                        <h2>{profile.name}</h2>

                        <span className="profile-role">
                            {roleLabel}
                        </span>

                    </div>

                    <div className="profile-information">

                        <h3>Informations personnelles</h3>

                        <div className="profile-info-grid">

                            <div className="profile-info-item">
                                <UserCircle size={22} />

                                <div>
                                    <small>Nom complet</small>
                                    <p>{profile.name}</p>
                                </div>
                            </div>

                            <div className="profile-info-item">
                                <Mail size={22} />

                                <div>
                                    <small>Adresse email</small>
                                    <p>{profile.email}</p>
                                </div>
                            </div>

                            <div className="profile-info-item">
                                <Shield size={22} />

                                <div>
                                    <small>Rôle</small>
                                    <p>{roleLabel}</p>
                                </div>
                            </div>

                            <div className="profile-info-item">
                                <Fingerprint size={22} />

                                <div>
                                    <small>
                                        Identifiant utilisateur
                                    </small>
                                    <p>{profile._id}</p>
                                </div>
                            </div>

                        </div>

                        <div className="profile-security">
                            <Shield size={20} />

                            <p>
                                Votre compte est protégé par
                                une authentification JWT.
                            </p>
                        </div>

                    </div>

                </div>
            )}

        </div>
    );
};

export default Profile;