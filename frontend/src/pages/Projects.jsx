import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    FolderKanban
} from "lucide-react";

import {
    fetchProjects,
    deleteProject
} from "../features/projects/projectSlice";

import ProjectForm from "../components/projects/ProjectForm";

import "../styles/crud.css";

const statusLabels = {
    planned: "Planifié",
    in_progress: "En cours",
    completed: "Terminé"
};

const Projects = () => {

    const dispatch = useDispatch();

    const { projects, loading, error } = useSelector(
        (state) => state.projects
    );

    const { user } = useSelector(
        (state) => state.auth
    );

    const isAdmin = user?.role === "admin";

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [selectedProject, setSelectedProject] = useState(null);

    useEffect(() => {
        dispatch(fetchProjects());
    }, [dispatch]);

    const filteredProjects = projects.filter((project) => {

        const matchesSearch =
            `${project.title} ${project.domain} ${project.description}`
                .toLowerCase()
                .includes(search.toLowerCase());

        const matchesStatus =
            !statusFilter || project.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const handleAdd = () => {
        setSelectedProject(null);
        setShowForm(true);
    };

    const handleEdit = (project) => {
        setSelectedProject(project);
        setShowForm(true);
    };

    const handleDelete = async (id) => {

        if (!window.confirm(
            "Voulez-vous vraiment supprimer ce projet ?"
        )) return;

        try {
            await dispatch(deleteProject(id)).unwrap();
        } catch {
            // L'erreur est affichée depuis Redux.
        }
    };

    return (
        <div className="crud-page">

            <div className="crud-header">

                <div>
                    <h2>Gestion des projets IA</h2>

                    <p>
                        Suivez vos projets, équipes et datasets
                    </p>
                </div>

                {isAdmin && (
                    <button
                        className="primary-button"
                        onClick={handleAdd}
                        disabled={loading}
                    >
                        <Plus size={18} />
                        Ajouter un projet
                    </button>
                )}

            </div>

            <div className="crud-card">

                <div className="crud-toolbar">

                    <div className="search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Rechercher un projet..."
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                        />
                    </div>

                    <select
                        className="filter-select"
                        aria-label="Filtrer par statut"
                        value={statusFilter}
                        onChange={(e) =>
                            setStatusFilter(e.target.value)
                        }
                    >
                        <option value="">Tous les statuts</option>
                        <option value="planned">Planifié</option>
                        <option value="in_progress">En cours</option>
                        <option value="completed">Terminé</option>
                    </select>

                    <span>
                        {filteredProjects.length} projet(s)
                    </span>

                </div>

                {error && (
                    <div className="crud-error">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="crud-empty">
                        Chargement...
                    </div>
                ) : (
                    <div className="table-responsive">

                        <table className="crud-table">

                            <thead>
                                <tr>
                                    <th>Projet</th>
                                    <th>Domaine</th>
                                    <th>Statut</th>
                                    <th>Membres</th>
                                    <th>Datasets</th>
                                    {isAdmin && <th>Actions</th>}
                                </tr>
                            </thead>

                            <tbody>

                                {filteredProjects.map((project) => (

                                    <tr key={project._id}>

                                        <td>
                                            <strong>
                                                {project.title}
                                            </strong>

                                            <p className="table-description">
                                                {project.description}
                                            </p>
                                        </td>

                                        <td>{project.domain}</td>

                                        <td>
                                            <span className={
                                                `status-badge ${project.status}`
                                            }>
                                                {statusLabels[project.status]
                                                    || project.status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="relation-list">

                                                {project.members?.length > 0
                                                    ? project.members.map(
                                                        (member) => (
                                                            <span
                                                                key={member._id || member}
                                                                className="relation-badge"
                                                            >
                                                                {member.name || member}
                                                            </span>
                                                        )
                                                    )
                                                    : "Aucun membre"}

                                            </div>
                                        </td>

                                        <td>
                                            <div className="relation-list">

                                                {project.datasets?.length > 0
                                                    ? project.datasets.map(
                                                        (dataset) => (
                                                            <span
                                                                key={dataset._id || dataset}
                                                                className="relation-badge"
                                                            >
                                                                {dataset.name || dataset}
                                                            </span>
                                                        )
                                                    )
                                                    : "Aucun dataset"}

                                            </div>
                                        </td>

                                        {isAdmin && (
                                            <td>
                                                <div className="table-actions">

                                                    <button
                                                        className="edit-button"
                                                        title="Modifier"
                                                        aria-label="Modifier"
                                                        onClick={() =>
                                                            handleEdit(project)
                                                        }
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        className="delete-button"
                                                        title="Supprimer"
                                                        aria-label="Supprimer"
                                                        onClick={() =>
                                                            handleDelete(project._id)
                                                        }
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>

                                                </div>
                                            </td>
                                        )}

                                    </tr>

                                ))}

                                {filteredProjects.length === 0 && (
                                    <tr>
                                        <td colSpan={isAdmin ? 6 : 5}>

                                            <div className="crud-empty">
                                                <FolderKanban size={30} />
                                                Aucun projet disponible
                                            </div>

                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>

            {showForm && isAdmin && (
                <ProjectForm
                    project={selectedProject}
                    onClose={() => setShowForm(false)}
                />
            )}

        </div>
    );
};

export default Projects;