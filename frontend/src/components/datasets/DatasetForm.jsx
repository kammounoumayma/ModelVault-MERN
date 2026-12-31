import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Save } from "lucide-react";

import {
    createDataset,
    updateDataset
} from "../../features/datasets/datasetSlice";

const DatasetForm = ({ dataset, onClose }) => {

    const dispatch = useDispatch();

    const { loading } = useSelector(
        (state) => state.datasets
    );

    const isEditing = Boolean(dataset);

    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        name: dataset?.name || "",
        description: dataset?.description || "",
        source: dataset?.source || "",
        format: dataset?.format || "CSV",
        rows: dataset?.rows ?? "",
        columns: dataset?.columns ?? "",
        version: dataset?.version || ""
    });

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");

        const datasetData = {
            ...formData,
            name: formData.name.trim(),
            description: formData.description.trim(),
            source: formData.source.trim(),
            version: formData.version.trim(),
            rows: Number(formData.rows),
            columns: Number(formData.columns)
        };

        if (
            !datasetData.name ||
            !datasetData.description ||
            !datasetData.source ||
            !datasetData.version
        ) {
            setError("Veuillez remplir les champs obligatoires.");
            return;
        }

        if (
            formData.rows === "" ||
            formData.columns === "" ||
            !Number.isInteger(datasetData.rows) ||
            !Number.isInteger(datasetData.columns) ||
            datasetData.rows < 1 ||
            datasetData.columns < 1
        ) {
            setError(
                "Le nombre de lignes et de colonnes doit être un entier positif."
            );
            return;
        }

        try {

            if (isEditing) {

                await dispatch(
                    updateDataset({
                        id: dataset._id,
                        datasetData
                    })
                ).unwrap();

            } else {

                await dispatch(
                    createDataset(datasetData)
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
                className="modal-card"
                role="dialog"
                aria-modal="true"
                aria-labelledby="dataset-form-title"
            >

                <div className="modal-header">

                    <h3 id="dataset-form-title">
                        {isEditing
                            ? "Modifier un dataset"
                            : "Ajouter un dataset"}
                    </h3>

                    <button
                        type="button"
                        className="close-button"
                        onClick={onClose}
                        aria-label="Fermer"
                        disabled={loading}
                    >
                        <X size={22} />
                    </button>

                </div>

                <form
                    className="crud-form"
                    onSubmit={handleSubmit}
                >

                    {error && (
                        <div className="crud-error">
                            {error}
                        </div>
                    )}

                    <div className="form-group">

                        <label htmlFor="dataset-name">
                            Nom du dataset <span className="required-star">*</span></label>

                        <input
                            id="dataset-name"
                            type="text"
                            name="name"
                            value={formData.name}
                            placeholder="Saisir le nom du dataset"
                            onChange={handleChange}
                            
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="dataset-description">
                            Description <span className="required-star">*</span></label>

                        <textarea
                            id="dataset-description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Saisir une description"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="dataset-source">
                            Source <span className="required-star">*</span></label>

                        <input
                            id="dataset-source"
                            type="text"
                            name="source"
                            value={formData.source}
                            onChange={handleChange}
                            placeholder="Saisir la source des données"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="dataset-format">
                            Format <span className="required-star">*</span></label>

                        <select
                            id="dataset-format"
                            name="format"
                            value={formData.format}
                            onChange={handleChange}
                            required
                        >
                            {[...new Set([
                                "CSV",
                                "JSON",
                                "XLSX",
                                "TXT",
                                "Parquet",
                                "Autre",
                                formData.format
                            ])].map((format) => (
                                <option key={format} value={format}>
                                    {format}
                                </option>
                            ))}
                        </select>

                    </div>

                    <div className="form-row">

                        <div className="form-group">

                            <label htmlFor="dataset-rows">
                                Nombre de lignes <span className="required-star">*</span></label>

                            <input
                                id="dataset-rows"
                                type="number"
                                name="rows"
                                min="1"
                                step="1"
                                value={formData.rows}
                                onChange={handleChange}
                                placeholder="Nombre de lignes"
                                required
                            />

                        </div>

                        <div className="form-group">

                            <label htmlFor="dataset-columns">
                                Nombre de colonnes <span className="required-star">*</span></label>

                            <input
                                id="dataset-columns"
                                type="number"
                                name="columns"
                                min="1"
                                step="1"
                                value={formData.columns}
                                onChange={handleChange}
                                placeholder="Nombre de colonnes"
                                required
                            />

                        </div>

                    </div>

                    <div className="form-group">

                        <label htmlFor="dataset-version">
                            Version <span className="required-star">*</span></label>

                        <input
                            id="dataset-version"
                            type="text"
                            name="version"
                            value={formData.version}
                            onChange={handleChange}
                            placeholder="Saisir la version"
                            required
                        />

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
                            disabled={loading}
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

export default DatasetForm;