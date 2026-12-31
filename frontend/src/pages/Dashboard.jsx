import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import {
    Users,
    FolderKanban,
    Database,
    FlaskConical,
    Boxes,
    RefreshCw
} from "lucide-react";

import dashboardService from "../features/dashboard/dashboardService";

import StatCard from "../components/dashboard/StatCard";
import ProjectStatusChart from "../components/dashboard/ProjectStatusChart";
import ExperimentPerformanceChart from "../components/dashboard/ExperimentPerformanceChart";

import "../styles/dashboard.css";

const Dashboard = () => {

    const { user } = useSelector((state) => state.auth);

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        setLoading(true);
        setError("");

        try {
            const data = await dashboardService.getDashboard();
            setDashboard(data);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Impossible de charger le Dashboard"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    if (loading) {
        return (
            <div className="dashboard-loading">
                Chargement du Dashboard...
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-error">
                <p>{error}</p>

                <button onClick={fetchDashboard}>
                    Réessayer
                </button>
            </div>
        );
    }

    const statistics = dashboard?.statistics ?? dashboard ?? {};

    return (
        <div className="dashboard">

            <div className="dashboard-header">

                <div>
                    <h2>Vue d'ensemble</h2>

                    <p>
                        Suivi de vos projets et performances IA
                    </p>
                </div>

                <button
                    className="refresh-button"
                    onClick={fetchDashboard}
                >
                    <RefreshCw size={18} />
                    Actualiser
                </button>

            </div>

            <div className="stats-grid">

                {user?.role === "admin" && (
                    <StatCard
                        title="Utilisateurs"
                        value={statistics.totalUsers}
                        icon={Users}
                        color="#7355cc"
                    />
                )}

                <StatCard
                    title="Projets IA"
                    value={statistics.totalProjects}
                    icon={FolderKanban}
                    color="#2563eb"
                />

                <StatCard
                    title="Datasets"
                    value={statistics.totalDatasets}
                    icon={Database}
                    color="#0891b2"
                />

                <StatCard
                    title="Expérimentations"
                    value={statistics.totalExperiments}
                    icon={FlaskConical}
                    color="#d97706"
                />

                <StatCard
                    title="Modèles"
                    value={statistics.totalModels}
                    icon={Boxes}
                    color="#059669"
                />

            </div>

            <div className="charts-grid">

                <ProjectStatusChart
                    projectsByStatus={
                        dashboard?.projectsByStatus ?? {}
                    }
                />

                <ExperimentPerformanceChart
                    experimentPerformance={
                        dashboard?.experimentPerformance ?? []
                    }
                />

            </div>

        </div>
    );
};

export default Dashboard;