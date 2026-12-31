import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Database
} from "lucide-react";

import {
    fetchDatasets,
    deleteDataset
} from "../features/datasets/datasetSlice";

import DatasetForm from "../components/datasets/DatasetForm";

import "../styles/crud.css";

const Datasets = () => {

    const dispatch = useDispatch();

    const { datasets, loading, error } = useSelector(
        (state) => state.datasets
    );

    const { user } = useSelector(
        (state) => state.auth
    );

    const [search, setSearch] = useState("");
    const [formatFilter, setFormatFilter] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [selectedDataset, setSelectedDataset] = useState(null);

    useEffect(() => {
        dispatch(fetchDatasets());
    }, [dispatch]);

    const canManage = (dataset) => {

        const ownerId =
            dataset.createdBy?._id || dataset.createdBy;

        return user?.role === "admin" ||
            Boolean(user?._id && ownerId === user._id);
    };

    const filteredDatasets = datasets.filter((dataset) => {

        const matchesSearch =
            `${dataset.name} ${dataset.description} ${dataset.source}`
                .toLowerCase()
                .includes(search.toLowerCase());

        const matchesFormat =
            !formatFilter ||
            dataset.format === formatFilter;

        return matchesSearch && matchesFormat;
    });

    const formats = [
        ...new Set(
            datasets.map((dataset) => dataset.format)
                .filter(Boolean)
        )
    ];

    const handleAdd = () => {
        setSelectedDataset(null);
        setShowForm(true);
    };

    const handleEdit = (dataset) => {
        setSelectedDataset(dataset);
        setShowForm(true);
    };

    const handleDelete = async (id) => {

        if (!window.confirm(
            "Voulez-vous vraiment supprimer ce dataset ?"
        )) return;

        try {
            await dispatch(deleteDataset(id)).unwrap();
        } catch {
            // L'erreur est affichée depuis Redux.
        }
    };

    return (

        <div className="crud-page">

            <div className="crud-header">

                <div>
                    <h2>Gestion des datasets</h2>

                    <p>
                        Gérez vos jeux de données et leurs versions
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={handleAdd}
                    disabled={loading}
                >
                    <Plus size={18} />
                    Ajouter un dataset
                </button>

            </div>

            <div className="crud-card">

                <div className="crud-toolbar">

                    <div className="search-box">

                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Rechercher un dataset..."
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                        />

                    </div>

                    <select
                        className="filter-select"
                        aria-label="Filtrer par format"
                        value={formatFilter}
                        onChange={(e) =>
                            setFormatFilter(e.target.value)
                        }
                    >

                        <option value="">
                            Tous les formats
                        </option>

                        {formats.map((format) => (
                            <option
                                key={format}
                                value={format}
                            >
                                {format}
                            </option>
                        ))}

                    </select>

                    <span>
                        {filteredDatasets.length} dataset(s)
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
                                    <th>Dataset</th>
                                    <th>Source</th>
                                    <th>Format</th>
                                    <th>Lignes</th>
                                    <th>Colonnes</th>
                                    <th>Version</th>
                                    <th>Créé par</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredDatasets.map((dataset) => (

                                    <tr key={dataset._id}>

                                        <td>

                                            <strong>
                                                {dataset.name}
                                            </strong>

                                            <p className="table-description">
                                                {dataset.description}
                                            </p>

                                        </td>

                                        <td>{dataset.source}</td>

                                        <td>
                                            <span className="format-badge">
                                                {dataset.format}
                                            </span>
                                        </td>

                                        <td>
                                            {dataset.rows?.toLocaleString("fr-FR")}
                                        </td>

                                        <td>{dataset.columns}</td>

                                        <td>
                                            <span className="version-badge">
                                                V{dataset.version}
                                            </span>
                                        </td>

                                        <td>
                                            {dataset.createdBy?.name ||
                                                (dataset.createdBy === user?._id
                                                    ? user.name
                                                    : "Non renseigné")}
                                        </td>

                                        <td>

                                            {canManage(dataset) ? (

                                                <div className="table-actions">

                                                    <button
                                                        className="edit-button"
                                                        title="Modifier"
                                                        aria-label="Modifier"
                                                        onClick={() =>
                                                            handleEdit(dataset)
                                                        }
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        className="delete-button"
                                                        title="Supprimer"
                                                        aria-label="Supprimer"
                                                        onClick={() =>
                                                            handleDelete(dataset._id)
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

                                        </td>

                                    </tr>

                                ))}

                                {filteredDatasets.length === 0 && (

                                    <tr>

                                        <td colSpan={8}>

                                            <div className="crud-empty">
                                                <Database size={30} />
                                                Aucun dataset disponible
                                            </div>

                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {showForm && (
                <DatasetForm
                    dataset={selectedDataset}
                    onClose={() => setShowForm(false)}
                />
            )}

        </div>

    );
};

export default Datasets;