import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Boxes,
    ExternalLink,
    FlaskConical
} from "lucide-react";

import {
    fetchModels,
    deleteModel,
    clearModelError
} from "../features/models/modelSlice";

import ModelForm from "../components/models/ModelForm";

import "../styles/crud.css";

const Models = () => {
    const dispatch = useDispatch();

    const { models, loading, error } = useSelector(
        (state) => state.models
    );

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [selectedModel, setSelectedModel] = useState(null);

    useEffect(() => {
        dispatch(fetchModels());
    }, [dispatch]);

    const statusLabels = {
        draft: "Brouillon",
        validated: "Validé",
        archived: "Archivé"
    };

    const filteredModels = models.filter((model) => {
        const matchesSearch = [
            model.name,
            model.version,
            model.experiment?.name
        ].some((value) =>
            String(value || "")
                .toLowerCase()
                .includes(search.toLowerCase())
        );

        const matchesStatus =
            !statusFilter || model.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const handleCreate = () => {
        dispatch(clearModelError());
        setSelectedModel(null);
        setShowForm(true);
    };

    const handleEdit = (model) => {
        dispatch(clearModelError());
        setSelectedModel(model);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Voulez-vous supprimer cette version de modèle ?"
        );

        if (!confirmed) return;

        try {
            await dispatch(deleteModel(id)).unwrap();
        } catch (err) {
            // L'erreur est affichée depuis le store Redux.
        }
    };

    const handleClose = () => {
        setShowForm(false);
        setSelectedModel(null);
        dispatch(fetchModels());
    };

    return (
        <div className="crud-page">

            <div className="crud-header">
                <div>
                    <h1>Versions de modèles IA</h1>
                    <p>
                        Gérez et suivez les versions de vos
                        modèles d'intelligence artificielle.
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={handleCreate}
                >
                    <Plus size={18} />
                    Nouvelle version
                </button>
            </div>

            {error && !showForm && (
                <div className="crud-error">
                    {error}
                </div>
            )}

            <div className="model-toolbar">

                <div className="model-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Rechercher un modèle..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) =>
                        setStatusFilter(e.target.value)
                    }
                >
                    <option value="">Tous les statuts</option>
                    <option value="draft">Brouillon</option>
                    <option value="validated">Validé</option>
                    <option value="archived">Archivé</option>
                </select>

            </div>

            <p className="model-count">
                {filteredModels.length} version(s)
            </p>

            {loading && !showForm ? (
                <div className="model-empty">
                    Chargement...
                </div>
            ) : filteredModels.length === 0 ? (
                <div className="model-empty">
                    <Boxes size={48} />
                    <h3>Aucun modèle disponible</h3>
                    <p>
                        Aucune version de modèle ne correspond
                        à votre recherche.
                    </p>
                </div>
            ) : (
                <div className="model-grid">

                    {filteredModels.map((model) => (
                        <div
                            className="model-card"
                            key={model._id}
                        >

                            <div className="model-card-header">

                                <div className="model-icon">
                                    <Boxes size={24} />
                                </div>

                                <span
                                    className={
                                        `model-status ${model.status}`
                                    }
                                >
                                    {statusLabels[model.status]
                                        || model.status}
                                </span>

                            </div>

                            <h3>{model.name}</h3>

                            <span className="model-version">
                                Version {model.version}
                            </span>

                            <div className="model-details">

                                <div className="model-detail">
                                    <FlaskConical size={17} />

                                    <div>
                                        <small>
                                            Expérimentation
                                        </small>

                                        <p>
                                            {model.experiment?.name
                                                || "Non disponible"}
                                        </p>
                                    </div>
                                </div>

                                <div className="model-detail">
                                    <ExternalLink size={17} />

                                    <div>
                                        <small>Fichier modèle</small>

                                        {/^https?:\/\//i.test(
                                            model.artifactUrl || ""
                                        ) ? (
                                            <a
                                                href={model.artifactUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Consulter le fichier
                                            </a>
                                        ) : (
                                            <p>Lien non disponible</p>
                                        )}
                                    </div>
                                </div>

                            </div>

                            <div className="model-card-footer">

                                <small>
                                    Créé le{" "}
                                    {model.createdAt
                                        ? new Date(
                                            model.createdAt
                                        ).toLocaleDateString("fr-FR")
                                        : "Non disponible"}
                                </small>

                                <div className="model-actions">

                                    <button
                                        className="model-edit"
                                        title="Modifier"
                                        aria-label="Modifier"
                                        onClick={() =>
                                            handleEdit(model)
                                        }
                                    >
                                        <Pencil size={17} />
                                    </button>

                                    <button
                                        className="model-delete"
                                        title="Supprimer"
                                        aria-label="Supprimer"
                                        onClick={() =>
                                            handleDelete(model._id)
                                        }
                                    >
                                        <Trash2 size={17} />
                                    </button>

                                </div>
                            </div>

                        </div>
                    ))}

                </div>
            )}

            {showForm && (
                <ModelForm
                    model={selectedModel}
                    onClose={handleClose}
                />
            )}

        </div>
    );
};

export default Models;