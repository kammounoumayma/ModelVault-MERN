import { NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

import {
    Layers,
    LayoutDashboard,
    Users,
    FolderKanban,
    Database,
    FlaskConical,
    Boxes,
    UserCircle,
    LogOut
} from "lucide-react";

import authService from "../../features/auth/authService";
import { logout } from "../../features/auth/authSlice";

const Sidebar = () => {
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const menuItems = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Utilisateurs",
            path: "/users",
            icon: Users,
            adminOnly: true
        },
        {
            name: "Projets IA",
            path: "/projects",
            icon: FolderKanban
        },
        {
            name: "Datasets",
            path: "/datasets",
            icon: Database
        },
        {
            name: "Expérimentations",
            path: "/experiments",
            icon: FlaskConical
        },
        {
            name: "Modèles",
            path: "/models",
            icon: Boxes
        },
        {
            name: "Mon profil",
            path: "/profile",
            icon: UserCircle
        }
    ];

    const handleLogout = () => {
        authService.logout();
        dispatch(logout());
        navigate("/login", { replace: true });
    };

    return (
        <aside className="sidebar">

            <div className="sidebar-brand">
                <Layers size={32} />

                <div>
                    <h2>ModelVault</h2>
                    <span>AI Management Platform</span>
                </div>
            </div>

            <div className="sidebar-section-title">
                MENU PRINCIPAL
            </div>

            <nav className="sidebar-nav">

                {menuItems
                    .filter(
                        (item) =>
                            !item.adminOnly ||
                            user?.role === "admin"
                    )
                    .map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                aria-label={item.name}
                                title={item.name}
                                className={({ isActive }) =>
                                    `sidebar-link ${
                                        isActive ? "active" : ""
                                    }`
                                }
                            >
                                <Icon size={20} />
                                <span>{item.name}</span>
                            </NavLink>
                        );
                    })}

            </nav>

            <div className="sidebar-bottom">

                <div className="sidebar-user">
                    <div className="sidebar-avatar">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <strong>{user?.name}</strong>

                        <span>
                            {user?.role === "admin"
                                ? "Administrateur"
                                : "Data Scientist"}
                        </span>
                    </div>
                </div>

                <button
                    className="sidebar-logout"
                    onClick={handleLogout}
                    aria-label="Se déconnecter"
                >
                    <LogOut size={20} />
                    <span>Se déconnecter</span>
                </button>

            </div>

        </aside>
    );
};

export default Sidebar;