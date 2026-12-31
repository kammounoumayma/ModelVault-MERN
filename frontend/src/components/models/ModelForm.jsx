import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X } from "lucide-react";

import {
    createModel,
    updateModel
} from "../../features/models/modelSlice";

import experimentService from "../../features/experiments/experimentService";

const ModelForm = ({ model, onClose }) => {
    const dispatch = useDispatch();

    const { loading } = useSelector(
        (state) => state.models
    );

    const [experiments, setExperiments] = useState([]);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        name: model?.name || "",
        version: model?.version || "",
        experiment:
            model?.experiment?._id ||
            model?.experiment ||
            "",
        artifactUrl: model?.artifactUrl || "",
        status: model?.status || "draft"
    });

    useEffect(() => {
        const loadExperiments = async () => {
            try {
                const data =
                    await experimentService.getExperiments();

                setExperiments(data);
            } catch (err) {
                setError(
                    "Impossible de charger les expérimentations"
                );
            }
        };

        loadExperiments();
    }, []);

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

        if (
            !formData.name.trim() ||
            !formData.version.trim() ||
            !formData.experiment ||
            !formData.artifactUrl.trim()
        ) {
            setError("Veuillez remplir tous les champs");
            return;
        }

        try {
            const url = new URL(formData.artifactUrl);

            if (!["http:", "https:"].includes(url.protocol)) {
                throw new Error("URL invalide");
            }
        } catch {
            setError("Veuillez saisir une URL HTTP ou HTTPS valide");
            return;
        }

        try {
            if (model) {
                await dispatch(
                    updateModel({
                        id: model._id,
                        modelData: formData
                    })
                ).unwrap();
            } else {
                await dispatch(
                    createModel(formData)
                ).unwrap();
            }

            onClose();

        } catch (err) {
            setError(
                typeof err === "string"
                    ? err
                    : err.message || "Une erreur est survenue"
            );
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-card">

                <div className="modal-header">
                    <h2>
                        {model
                            ? "Modifier la version"
                            : "Nouvelle version de modèle"}
                    </h2>

                    <button
                        type="button"
                        className="close-button"
                        onClick={onClose}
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
                        <label>Nom du modèle <span className="required-star">*</span></label>

                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Saisir le nom du modèle"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Version <span className="required-star">*</span></label>

                        <input
                            type="text"
                            name="version"
                            value={formData.version}
                            onChange={handleChange}
                            placeholder="Saisir la version"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Expérimentation associée <span className="required-star">*</span></label>

                        <select
                            name="experiment"
                            value={formData.experiment}
                            onChange={handleChange}
                            required
                        >
                            <option value="">
                                Sélectionner une expérimentation
                            </option>

                            {experiments.map((experiment) => (
                                <option
                                    key={experiment._id}
                                    value={experiment._id}
                                >
                                    {experiment.name}
                                </option>
                            ))}
                        </select>

                        {experiments.length === 0 && (
                            <small className="form-help">
                                Aucune expérimentation disponible.
                            </small>
                        )}
                    </div>

                    <div className="form-group">
                        <label>Lien du fichier modèle <span className="required-star">*</span></label>

                        <input
                            type="url"
                            name="artifactUrl"
                            value={formData.artifactUrl}
                            onChange={handleChange}
                            placeholder="Saisir l'URL du fichier modèle"
                            required
                        />

                        <small className="form-help">
                            Lien vers le fichier du modèle entraîné.
                        </small>
                    </div>

                    <div className="form-group">
                        <label>Statut</label>

                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                        >
                            <option value="draft">
                                Brouillon
                            </option>

                            <option value="validated">
                                Validé
                            </option>

                            <option value="archived">
                                Archivé
                            </option>
                        </select>
                    </div>

                    <div className="modal-actions">

                        <button
                            type="button"
                            className="secondary-button"
                            onClick={onClose}
                        >
                            Annuler
                        </button>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={
                                loading ||
                                experiments.length === 0
                            }
                        >
                            {loading
                                ? "Enregistrement..."
                                : model
                                    ? "Modifier"
                                    : "Créer"}
                        </button>

                    </div>
                </form>
            </div>
        </div>
    );
};

export default ModelForm;