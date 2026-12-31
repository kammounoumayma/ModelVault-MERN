import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../features/auth/authSlice";
import userReducer from "../features/users/userSlice";
import projectReducer from "../features/projects/projectSlice";
import datasetReducer from "../features/datasets/datasetSlice";

const store = configureStore({
    reducer: {
        auth: authReducer,
        users: userReducer,
        projects: projectReducer,
        datasets: datasetReducer
    }
});

export default store;