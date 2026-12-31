import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Users as UsersIcon
} from "lucide-react";

import {
    fetchUsers,
    deleteUser
} from "../features/users/userSlice";

import UserForm from "../components/users/UserForm";

import "../styles/crud.css";

const Users = () => {

    const dispatch = useDispatch();

    const { users, loading, error } = useSelector(
        (state) => state.users
    );

    const currentUser = useSelector(
        (state) => state.auth.user
    );

    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    useEffect(() => {
        dispatch(fetchUsers());
    }, [dispatch]);

    const filteredUsers = users.filter((user) =>
        `${user.name} ${user.email} ${user.role}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const handleAdd = () => {
        setSelectedUser(null);
        setShowForm(true);
    };

    const handleEdit = (user) => {
        setSelectedUser(user);
        setShowForm(true);
    };

    const handleDelete = async (id) => {

        if (!window.confirm(
            "Voulez-vous vraiment supprimer cet utilisateur ?"
        )) return;

        try {
            await dispatch(deleteUser(id)).unwrap();
        } catch (error) {
            // L'erreur est affichée depuis Redux.
        }
    };

    return (
        <div className="crud-page">

            <div className="crud-header">

                <div>
                    <h2>Gestion des utilisateurs</h2>
                    <p>Gérez les comptes et les rôles</p>
                </div>

                <button
                    className="primary-button"
                    onClick={handleAdd}
                    disabled={loading}
                >
                    <Plus size={18} />
                    Ajouter un utilisateur
                </button>

            </div>

            <div className="crud-card">

                <div className="crud-toolbar">

                    <div className="search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Rechercher un utilisateur..."
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                        />
                    </div>

                    <span>
                        {filteredUsers.length} utilisateur(s)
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
                                    <th>Nom</th>
                                    <th>Email</th>
                                    <th>Rôle</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredUsers.map((user) => (

                                    <tr key={user._id}>

                                        <td>{user.name}</td>

                                        <td>{user.email}</td>

                                        <td>
                                            <span className={
                                                `role-badge ${user.role}`
                                            }>
                                                {user.role === "admin"
                                                    ? "Administrateur"
                                                    : "Data Scientist"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="table-actions">

                                                <button
                                                    className="edit-button"
                                                    title="Modifier"
                                                    aria-label="Modifier"
                                                    onClick={() =>
                                                        handleEdit(user)
                                                    }
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    className="delete-button"
                                                    title="Supprimer"
                                                    aria-label="Supprimer"
                                                    disabled={
                                                        user._id === currentUser?._id
                                                    }
                                                    onClick={() =>
                                                        handleDelete(user._id)
                                                    }
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </div>
                                        </td>

                                    </tr>

                                ))}

                                {filteredUsers.length === 0 && (
                                    <tr>
                                        <td colSpan={4}>
                                            <div className="crud-empty">
                                                <UsersIcon size={30} />
                                                Aucun utilisateur trouvé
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
                <UserForm
                    user={selectedUser}
                    onClose={() => setShowForm(false)}
                />
            )}

        </div>
    );
};

export default Users;