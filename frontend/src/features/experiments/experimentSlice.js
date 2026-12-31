import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import experimentService from "./experimentService";

const initialState = {
    experiments: [],
    loading: false,
    error: null
};

export const fetchExperiments = createAsyncThunk(
    "experiments/fetchAll",
    async (_, thunkAPI) => {
        try {
            return await experimentService.getExperiments();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

export const createExperiment = createAsyncThunk(
    "experiments/create",
    async (experimentData, thunkAPI) => {
        try {
            await experimentService.createExperiment(experimentData);
            return await experimentService.getExperiments();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

export const updateExperiment = createAsyncThunk(
    "experiments/update",
    async ({ id, experimentData }, thunkAPI) => {
        try {
            await experimentService.updateExperiment(id, experimentData);
            return await experimentService.getExperiments();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

export const deleteExperiment = createAsyncThunk(
    "experiments/delete",
    async (id, thunkAPI) => {
        try {
            await experimentService.deleteExperiment(id);
            return await experimentService.getExperiments();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

const experimentSlice = createSlice({
    name: "experiments",
    initialState,

    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },

    extraReducers: (builder) => {
        [
            fetchExperiments,
            createExperiment,
            updateExperiment,
            deleteExperiment
        ].forEach((action) => {
            builder
                .addCase(action.pending, (state) => {
                    state.loading = true;
                    state.error = null;
                })
                .addCase(action.fulfilled, (state, action) => {
                    state.loading = false;
                    state.experiments = action.payload;
                })
                .addCase(action.rejected, (state, action) => {
                    state.loading = false;
                    state.error = action.payload;
                });
        });
    }
});

export const { clearError } = experimentSlice.actions;

export default experimentSlice.reducer;