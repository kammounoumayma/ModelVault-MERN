import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Projects from "./pages/Projects";
import Datasets from "./pages/Datasets";
import Experiments from "./pages/Experiments";

import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";
import MainLayout from "./layouts/MainLayout";

import "./styles/auth.css";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Routes publiques */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Routes protégées */}
                <Route element={<ProtectedRoute />}>

                    <Route element={<MainLayout />}>

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/projects"
                            element={<Projects />}
                        />

                        <Route
                            path="/datasets"
                            element={<Datasets />}
                        />

                        <Route
                            path="/experiments"
                            element={<Experiments />}
                        />

                        {/* Routes Admin */}
                        <Route element={<AdminRoute />}>

                            <Route
                                path="/users"
                                element={<Users />}
                            />

                        </Route>

                    </Route>

                </Route>

                {/* Redirections */}
                <Route
                    path="/"
                    element={<Navigate to="/dashboard" replace />}
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;