import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Save } from "lucide-react";

import {
    createProject,
    updateProject
} from "../../features/projects/projectSlice";

import userService from "../../features/users/userService";
import api from "../../api/axios";

const ProjectForm = ({ project, onClose }) => {

    const dispatch = useDispatch();

    const { loading } = useSelector(
        (state) => state.projects
    );

    const isEditing = Boolean(project);

    const [users, setUsers] = useState([]);
    const [datasets, setDatasets] = useState([]);
    const [loadingOptions, setLoadingOptions] = useState(true);
    const [optionsError, setOptionsError] = useState("");
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        title: project?.title || "",
        description: project?.description || "",
        domain: project?.domain || "",
        status: project?.status || "planned",

        members: project?.members?.map(
            (member) => member._id || member
        ) || [],

        datasets: project?.datasets?.map(
            (dataset) => dataset._id || dataset
        ) || []
    });

    useEffect(() => {

        const loadOptions = async () => {

            try {

                const [usersData, datasetsResponse] =
                    await Promise.all([
                        userService.getUsers(),
                        api.get("/datasets")
                    ]);

                setUsers(
                    usersData.filter(
                        (user) => user.role === "user"
                    )
                );

                setDatasets(datasetsResponse.data);

            } catch (error) {

                setOptionsError(
                    error.response?.data?.message ||
                    "Impossible de charger les membres et datasets."
                );

            } finally {
                setLoadingOptions(false);
            }
        };

        loadOptions();

    }, []);

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSelection = (field, id) => {

        setFormData((previous) => ({

            ...previous,

            [field]: previous[field].includes(id)

                ? previous[field].filter(
                    (item) => item !== id
                )

                : [...previous[field], id]
        }));
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");

        const projectData = {
            ...formData,
            title: formData.title.trim(),
            description: formData.description.trim(),
            domain: formData.domain.trim()
        };

        if (
            !projectData.title ||
            !projectData.description ||
            !projectData.domain
        ) {
            setError(
                "Veuillez remplir les champs obligatoires."
            );
            return;
        }

        try {

            if (isEditing) {

                await dispatch(
                    updateProject({
                        id: project._id,
                        projectData
                    })
                ).unwrap();

            } else {

                await dispatch(
                    createProject(projectData)
                ).unwrap();

            }

            onClose();

        } catch (error) {

            setError(
                typeof error === "string"
                    ? error
                    : error?.message || "Une erreur est survenue."
            );
        }
    };

    return (

        <div className="modal-overlay">

            <div
                className="modal-card project-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="project-form-title"
            >

                <div className="modal-header">

                    <h3 id="project-form-title">
                        {isEditing
                            ? "Modifier un projet IA"
                            : "Ajouter un projet IA"}
                    </h3>

                    <button
                        type="button"
                        className="close-button"
                        aria-label="Fermer"
                        onClick={onClose}
                        disabled={loading}
                    >
                        <X size={22} />
                    </button>

                </div>

                <form
                    className="crud-form"
                    onSubmit={handleSubmit}
                >

                    {(error || optionsError) && (
                        <div className="crud-error">
                            {error || optionsError}
                        </div>
                    )}

                    <div className="form-group">

                        <label>Titre du projet <span className="required-star">*</span></label>

                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Saisir le nom du projet"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label>Description <span className="required-star">*</span></label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Saisir une description"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label>Domaine <span className="required-star">*</span></label>

                        <input
                            type="text"
                            name="domain"
                            value={formData.domain}
                            onChange={handleChange}
                            placeholder="Saisir le domaine du projet"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label>Statut</label>

                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                        >
                            <option value="planned">
                                Planifié
                            </option>

                            <option value="in_progress">
                                En cours
                            </option>

                            <option value="completed">
                                Terminé
                            </option>

                        </select>

                    </div>

                    <div className="form-group">

                        <label>
                            Membres ({formData.members.length})
                        </label>

                        <div className="selection-list">

                            {loadingOptions && (
                                <p>Chargement...</p>
                            )}

                            {users.map((user) => (

                                <label
                                    key={user._id}
                                    className="selection-item"
                                >

                                    <input
                                        type="checkbox"
                                        checked={
                                            formData.members.includes(user._id)
                                        }
                                        onChange={() =>
                                            handleSelection(
                                                "members",
                                                user._id
                                            )
                                        }
                                    />

                                    <div>
                                        <strong>{user.name}</strong>
                                        <small>{user.email}</small>
                                    </div>

                                </label>

                            ))}

                            {!loadingOptions && users.length === 0 && (
                                <p>Aucun membre disponible</p>
                            )}

                        </div>

                    </div>

                    <div className="form-group">

                        <label>
                            Datasets ({formData.datasets.length})
                        </label>

                        <div className="selection-list">

                            {loadingOptions && (
                                <p>Chargement...</p>
                            )}

                            {datasets.map((dataset) => (

                                <label
                                    key={dataset._id}
                                    className="selection-item"
                                >

                                    <input
                                        type="checkbox"
                                        checked={
                                            formData.datasets.includes(dataset._id)
                                        }
                                        onChange={() =>
                                            handleSelection(
                                                "datasets",
                                                dataset._id
                                            )
                                        }
                                    />

                                    <div>
                                        <strong>{dataset.name}</strong>

                                        <small>
                                            {dataset.format} | Version {dataset.version}
                                        </small>
                                    </div>

                                </label>

                            ))}

                            {!loadingOptions && datasets.length === 0 && (
                                <p>Aucun dataset disponible</p>
                            )}

                        </div>

                    </div>

                    <div className="modal-actions">

                        <button
                            type="button"
                            className="secondary-button"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Annuler
                        </button>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={
                                loading ||
                                loadingOptions ||
                                Boolean(optionsError)
                            }
                        >
                            <Save size={17} />

                            {loading
                                ? "Enregistrement..."
                                : "Enregistrer"}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
};

export default ProjectForm;