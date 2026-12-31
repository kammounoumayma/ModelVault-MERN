import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    user: JSON.parse(localStorage.getItem("user") || "null"),
    token: localStorage.getItem("token"),
    loading: false,
    error: null
};

const authSlice = createSlice({
    name: "auth",
    initialState,

    reducers: {
        setLoading: (state, action) => {
            state.loading = action.payload;
        },

        setCredentials: (state, action) => {
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.loading = false;
            state.error = null;
        },

        setError: (state, action) => {
            state.error = action.payload;
            state.loading = false;
        },

        logout: (state) => {
            state.user = null;
            state.token = null;
            state.loading = false;
            state.error = null;
        }
    }
});

export const {
    setLoading,
    setCredentials,
    setError,
    logout
} = authSlice.actions;

export default authSlice.reducer;