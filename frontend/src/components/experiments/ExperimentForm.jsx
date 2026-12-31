import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Save } from "lucide-react";

import {
    createExperiment,
    updateExperiment
} from "../../features/experiments/experimentSlice";

import projectService from "../../features/projects/projectService";
import datasetService from "../../features/datasets/datasetService";

const ExperimentForm = ({ experiment, onClose }) => {

    const dispatch = useDispatch();

    const { loading } = useSelector(
        (state) => state.experiments
    );

    const isEditing = Boolean(experiment);

    const [projects, setProjects] = useState([]);
    const [datasets, setDatasets] = useState([]);
    const [loadingOptions, setLoadingOptions] = useState(true);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        name: experiment?.name || "",
        algorithm: experiment?.algorithm || "",
        project: experiment?.project?._id ||
            experiment?.project || "",
        dataset: experiment?.dataset?._id ||
            experiment?.dataset || "",
        parameters: JSON.stringify(
            experiment?.parameters || {},
            null,
            2
        ),
        accuracy: experiment?.metrics?.accuracy ?? "",
        precision: experiment?.metrics?.precision ?? "",
        recall: experiment?.metrics?.recall ?? "",
        f1_score: experiment?.metrics?.f1_score ?? ""
    });

    useEffect(() => {

        const loadOptions = async () => {
            try {

                const [projectData, datasetData] =
                    await Promise.all([
                        projectService.getProjects(),
                        datasetService.getDatasets()
                    ]);

                setProjects(projectData);
                setDatasets(datasetData);

            } catch (error) {

                setError(
                    error.response?.data?.message ||
                    error.message
                );

            } finally {
                setLoadingOptions(false);
            }
        };

        loadOptions();

    }, []);

    const selectedProject = projects.find(
        (project) => project._id === formData.project
    );

    const associatedDatasetIds = (
        selectedProject?.datasets || []
    ).map((dataset) => dataset._id || dataset);

    const availableDatasets = datasets.filter(
        (dataset) => associatedDatasetIds.includes(dataset._id)
    );

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
            ...(name === "project" ? { dataset: "" } : {})
        }));
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");

        if (
            !formData.name.trim() ||
            !formData.algorithm.trim() ||
            !formData.project ||
            !formData.dataset
        ) {
            setError("Veuillez remplir les champs obligatoires.");
            return;
        }

        if (!associatedDatasetIds.includes(formData.dataset)) {
            setError("Le dataset doit être associé au projet.");
            return;
        }

        let parameters;

        try {

            parameters = JSON.parse(formData.parameters);

            if (
                !parameters ||
                typeof parameters !== "object" ||
                Array.isArray(parameters)
            ) {
                throw new Error("Objet JSON attendu");
            }

        } catch {

            setError(
                "Les hyperparamètres doivent être un objet JSON valide."
            );

            return;
        }

        const metrics = {};

        for (const key of [
            "accuracy",
            "precision",
            "recall",
            "f1_score"
        ]) {

            if (formData[key] !== "") {

                const value = Number(formData[key]);

                if (
                    !Number.isFinite(value) ||
                    value < 0 ||
                    value > 1
                ) {
                    setError(
                        "Les métriques doivent être comprises entre 0 et 1."
                    );
                    return;
                }

                metrics[key] = value;
            }
        }

        const experimentData = {
            name: formData.name.trim(),
            algorithm: formData.algorithm.trim(),
            project: formData.project,
            dataset: formData.dataset,
            parameters,
            metrics
        };

        try {

            if (isEditing) {

                await dispatch(
                    updateExperiment({
                        id: experiment._id,
                        experimentData
                    })
                ).unwrap();

            } else {

                await dispatch(
                    createExperiment(experimentData)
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
                className="modal-card experiment-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="experiment-form-title"
            >

                <div className="modal-header">

                    <h3 id="experiment-form-title">
                        {isEditing
                            ? "Modifier une expérimentation"
                            : "Nouvelle expérimentation"}
                    </h3>

                    <button
                        type="button"
                        className="close-button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Fermer"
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

                        <label>Nom de l'expérimentation <span className="required-star">*</span></label>

                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Saisir le nom de l'expérimentation"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label>Algorithme <span className="required-star">*</span></label>

                        <input
                            type="text"
                            name="algorithm"
                            value={formData.algorithm}
                            onChange={handleChange}
                            placeholder="Saisir le nom de l'algorithme"
                            list="algorithm-options"
                            required
                        />

                        <datalist id="algorithm-options">
                            <option value="Random Forest" />
                            <option value="Logistic Regression" />
                            <option value="Decision Tree" />
                            <option value="SVM" />
                            <option value="XGBoost" />
                            <option value="KNN" />
                            <option value="Neural Network" />
                        </datalist>

                    </div>

                    <div className="form-group">

                        <label>Projet IA <span className="required-star">*</span></label>

                        <select
                            name="project"
                            value={formData.project}
                            onChange={handleChange}
                            disabled={loadingOptions}
                            required
                        >

                            <option value="">
                                Sélectionner un projet
                            </option>

                            {projects.map((project) => (

                                <option
                                    key={project._id}
                                    value={project._id}
                                >
                                    {project.title}
                                </option>

                            ))}

                        </select>

                    </div>

                    <div className="form-group">

                        <label>Dataset associé <span className="required-star">*</span></label>

                        <select
                            name="dataset"
                            value={formData.dataset}
                            onChange={handleChange}
                            disabled={
                                loadingOptions ||
                                !formData.project
                            }
                            required
                        >

                            <option value="">
                                Sélectionner un dataset
                            </option>

                            {availableDatasets.map((dataset) => (

                                <option
                                    key={dataset._id}
                                    value={dataset._id}
                                >
                                    {dataset.name}
                                </option>

                            ))}

                        </select>

                        {formData.project &&
                            !loadingOptions &&
                            availableDatasets.length === 0 && (

                            <small className="form-help">
                                Aucun dataset associé à ce projet.
                            </small>

                        )}

                    </div>

                    <div className="form-group">

                        <label>Hyperparamètres (JSON) <span className="required-star">*</span></label>

                        <textarea
                            className="json-input"
                            name="parameters"
                            value={formData.parameters}
                            onChange={handleChange}
                            rows={5}
                            spellCheck={false}
                            required
                        />

                        <small className="form-help">
                            Exemple : {"{\"n_estimators\": 100}"}
                        </small>

                    </div>

                    <h4 className="form-section-title">
                        Métriques de performance
                    </h4>

                    <small className="form-help">
                        Saisir des valeurs entre 0 et 1.
                        Exemple : 0.95 correspond à 95 %.
                    </small>

                    <div className="form-row">

                        {[
                            ["Accuracy", "accuracy"],
                            ["Precision", "precision"],
                            ["Recall", "recall"],
                            ["F1-score", "f1_score"]
                        ].map(([label, key]) => (

                            <div
                                className="form-group"
                                key={key}
                            >

                                <label htmlFor={`metric-${key}`}>
                                    {label}
                                </label>

                                <input
                                    id={`metric-${key}`}
                                    type="number"
                                    name={key}
                                    min="0"
                                    max="1"
                                    step="any"
                                    value={formData[key]}
                                    onChange={handleChange}
                                    placeholder="Valeur entre 0 et 1"
                                />

                            </div>

                        ))}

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
                            disabled={loading || loadingOptions}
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

export default ExperimentForm;