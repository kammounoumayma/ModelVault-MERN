import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Save } from "lucide-react";

import {
    createUser,
    updateUser
} from "../../features/users/userSlice";

const UserForm = ({ user, onClose }) => {

    const dispatch = useDispatch();

    const { loading } = useSelector(
        (state) => state.users
    );

    const isEditing = Boolean(user);

    const [formData, setFormData] = useState({
        name: user?.name || "",
        email: user?.email || "",
        password: "",
        role: user?.role || "user"
    });

    const [error, setError] = useState("");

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

        const userData = {
            name: formData.name.trim(),
            email: formData.email.trim(),
            role: formData.role
        };

        if (!userData.name || !userData.email) {
            setError("Veuillez remplir les champs obligatoires.");
            return;
        }

        if (!isEditing || formData.password) {

            if (formData.password.length < 8) {
                setError(
                    "Le mot de passe doit contenir au moins 8 caractères."
                );
                return;
            }

            userData.password = formData.password;
        }

        try {

            if (isEditing) {

                await dispatch(
                    updateUser({
                        id: user._id,
                        userData
                    })
                ).unwrap();

            } else {

                await dispatch(
                    createUser(userData)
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
                aria-labelledby="user-form-title"
            >

                <div className="modal-header">

                    <h3 id="user-form-title">
                        {isEditing
                            ? "Modifier un utilisateur"
                            : "Ajouter un utilisateur"}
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

                    {error && (
                        <div className="crud-error">
                            {error}
                        </div>
                    )}

                    <div className="form-group">

                        <label htmlFor="user-name">
                            Nom complet <span className="required-star">*</span></label>

                        <input
                            id="user-name"
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Saisir le nom complet"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="user-email">
                            Adresse email <span className="required-star">*</span></label>

                        <input
                            id="user-email"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Saisir l'adresse e-mail"
                            required
                        />

                    </div>

                    <div className="form-group">
<label htmlFor="user-password">
    Mot de passe
    {!isEditing && (
        <span className="required-star">*</span>
    )}
</label>
                        <input
                            id="user-password"
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder={
                                isEditing
                                    ? "Laisser vide pour conserver"
                                    : "8 caractères minimum"
                            }
                            minLength={8}
                            autoComplete="new-password"
                            required={!isEditing}
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="user-role">
                            Rôle <span className="required-star">*</span></label>

                        <select
                            id="user-role"
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            required
                        >
                            <option value="user">
                                Data Scientist
                            </option>

                            <option value="admin">
                                Administrateur
                            </option>
                        </select>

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

export default UserForm;