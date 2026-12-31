import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    FlaskConical
} from "lucide-react";

import {
    fetchExperiments,
    deleteExperiment
} from "../features/experiments/experimentSlice";

import ExperimentForm from "../components/experiments/ExperimentForm";

import "../styles/crud.css";

const Experiments = () => {

    const dispatch = useDispatch();

    const { experiments, loading, error } = useSelector(
        (state) => state.experiments
    );

    const { user } = useSelector(
        (state) => state.auth
    );

    const [search, setSearch] = useState("");
    const [algorithmFilter, setAlgorithmFilter] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [selectedExperiment, setSelectedExperiment] = useState(null);

    useEffect(() => {
        dispatch(fetchExperiments());
    }, [dispatch]);

    const canManage = (experiment) => {

        const ownerId =
            experiment.createdBy?._id || experiment.createdBy;

        return user?.role === "admin" ||
            Boolean(user?._id && ownerId === user._id);
    };

    const filteredExperiments = experiments.filter((experiment) => {

        const matchesSearch =
            `${experiment.name} ${experiment.algorithm} ${experiment.project?.title || ""}`
                .toLowerCase()
                .includes(search.toLowerCase());

        const matchesAlgorithm =
            !algorithmFilter ||
            experiment.algorithm === algorithmFilter;

        return matchesSearch && matchesAlgorithm;
    });

    const algorithms = [
        ...new Set(
            experiments.map((experiment) => experiment.algorithm)
                .filter(Boolean)
        )
    ];

    const handleAdd = () => {
        setSelectedExperiment(null);
        setShowForm(true);
    };

    const handleEdit = (experiment) => {
        setSelectedExperiment(experiment);
        setShowForm(true);
    };

    const handleDelete = async (id) => {

        if (!window.confirm(
            "Voulez-vous vraiment supprimer cette expérimentation ?"
        )) return;

        try {
            await dispatch(deleteExperiment(id)).unwrap();
        } catch {
            // L'erreur est affichée depuis Redux.
        }
    };

    const formatMetric = (value) => {

        if (
            value === undefined ||
            value === null ||
            value === ""
        ) return "—";

        const number = Number(value);

        if (!Number.isFinite(number)) return "—";

        return `${(number * 100).toLocaleString("fr-FR", {
            maximumFractionDigits: 2
        })} %`;
    };

    return (

        <div className="crud-page">

            <div className="crud-header">

                <div>
                    <h2>Gestion des expérimentations</h2>
                    <p>
                        Suivez et comparez les performances de vos algorithmes
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={handleAdd}
                    disabled={loading}
                >
                    <Plus size={18} />
                    Nouvelle expérimentation
                </button>

            </div>

            <div className="crud-card">

                <div className="crud-toolbar">

                    <div className="search-box">

                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Rechercher une expérimentation..."
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                        />

                    </div>

                    <select
                        className="filter-select"
                        aria-label="Filtrer par algorithme"
                        value={algorithmFilter}
                        onChange={(e) =>
                            setAlgorithmFilter(e.target.value)
                        }
                    >

                        <option value="">
                            Tous les algorithmes
                        </option>

                        {algorithms.map((algorithm) => (
                            <option
                                key={algorithm}
                                value={algorithm}
                            >
                                {algorithm}
                            </option>
                        ))}

                    </select>

                    <span>
                        {filteredExperiments.length} expérimentation(s)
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

                ) : filteredExperiments.length === 0 ? (

                    <div className="crud-empty">
                        <FlaskConical size={30} />
                        Aucune expérimentation disponible
                    </div>

                ) : (

                    <div className="experiments-grid">

                        {filteredExperiments.map((experiment) => (

                            <article
                                className="experiment-card"
                                key={experiment._id}
                            >

                                <div className="experiment-header">

                                    <div className="experiment-icon">
                                        <FlaskConical size={24} />
                                    </div>

                                    <div>
                                        <h3>{experiment.name}</h3>
                                        <span className="algorithm-badge">
                                            {experiment.algorithm}
                                        </span>
                                    </div>

                                </div>

                                <div className="experiment-info">

                                    <p>
                                        <strong>Projet :</strong>{" "}
                                        {experiment.project?.title || "Non renseigné"}
                                    </p>

                                    <p>
                                        <strong>Dataset :</strong>{" "}
                                        {experiment.dataset?.name || "Non renseigné"}
                                    </p>

                                    <p>
                                        <strong>Créé par :</strong>{" "}
                                        {experiment.createdBy?.name ||
                                            (experiment.createdBy === user?._id
                                                ? user.name
                                                : "Non renseigné")}
                                    </p>

                                </div>

                                <h4>Métriques de performance</h4>

                                <div className="experiment-metrics">

                                    {[
                                        ["Accuracy", "accuracy"],
                                        ["Precision", "precision"],
                                        ["Recall", "recall"],
                                        ["F1-score", "f1_score"]
                                    ].map(([label, key]) => (

                                        <div
                                            className="metric-item"
                                            key={key}
                                        >
                                            <span>{label}</span>

                                            <strong>
                                                {formatMetric(
                                                    experiment.metrics?.[key]
                                                )}
                                            </strong>

                                        </div>

                                    ))}

                                </div>

                                <h4>Hyperparamètres</h4>

                                <div className="parameters-list">

                                    {Object.entries(
                                        experiment.parameters || {}
                                    ).map(([key, value]) => (

                                        <span
                                            className="parameter-badge"
                                            key={key}
                                        >
                                            {key} : {
                                                typeof value === "object"
                                                    ? JSON.stringify(value)
                                                    : String(value)
                                            }
                                        </span>

                                    ))}

                                    {Object.keys(
                                        experiment.parameters || {}
                                    ).length === 0 && (
                                        <span>Aucun hyperparamètre</span>
                                    )}

                                </div>

                                <div className="experiment-footer">

                                    {canManage(experiment) ? (

                                        <div className="table-actions">

                                            <button
                                                className="edit-button"
                                                title="Modifier"
                                                aria-label="Modifier"
                                                onClick={() =>
                                                    handleEdit(experiment)
                                                }
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                className="delete-button"
                                                title="Supprimer"
                                                aria-label="Supprimer"
                                                onClick={() =>
                                                    handleDelete(experiment._id)
                                                }
                                            >
                                                <Trash2 size={17} />
                                            </button>

                                        </div>

                                    ) : (

                                        <span className="readonly-label">
                                            Lecture seule
                                        </span>

                                    )}

                                </div>

                            </article>

                        ))}

                    </div>

                )}

            </div>

            {showForm && (
                <ExperimentForm
                    experiment={selectedExperiment}
                    onClose={() => setShowForm(false)}
                />
            )}

        </div>

    );
};

export default Experiments;