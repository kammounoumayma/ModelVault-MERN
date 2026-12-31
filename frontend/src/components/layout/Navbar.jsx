import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { CalendarDays } from "lucide-react";

const Navbar = () => {
    const { user } = useSelector((state) => state.auth);
    const location = useLocation();

    const pageTitles = {
        "/dashboard": "Dashboard",
        "/users": "Gestion des utilisateurs",
        "/projects": "Projets IA",
        "/datasets": "Gestion des datasets",
        "/experiments": "Expérimentations",
        "/models": "Versions des modèles",
        "/profile": "Mon profil"
    };

    const currentTitle =
        pageTitles[location.pathname] || "ModelVault";

    const currentDate = new Date().toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    return (
        <header className="navbar">

            <div className="navbar-title">
                <h1>{currentTitle}</h1>
                <p>Bienvenue, {user?.name}</p>
            </div>

            <div className="navbar-right">

                <div className="navbar-date">
                    <CalendarDays size={18} />
                    <span>{currentDate}</span>
                </div>

                <div className="navbar-user">

                    <div className="navbar-avatar">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>

                    <div className="navbar-user-info">
                        <strong>{user?.name}</strong>

                        <span>
                            {user?.role === "admin"
                                ? "Administrateur"
                                : "Data Scientist"}
                        </span>
                    </div>

                </div>

            </div>

        </header>
    );
};

export default Navbar;