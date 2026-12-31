import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import datasetService from "./datasetService";

const initialState = {
    datasets: [],
    loading: false,
    error: null
};

export const fetchDatasets = createAsyncThunk(
    "datasets/fetchAll",
    async (_, thunkAPI) => {
        try {
            return await datasetService.getDatasets();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

export const createDataset = createAsyncThunk(
    "datasets/create",
    async (datasetData, thunkAPI) => {
        try {
            await datasetService.createDataset(datasetData);
            return await datasetService.getDatasets();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

export const updateDataset = createAsyncThunk(
    "datasets/update",
    async ({ id, datasetData }, thunkAPI) => {
        try {
            await datasetService.updateDataset(id, datasetData);
            return await datasetService.getDatasets();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

export const deleteDataset = createAsyncThunk(
    "datasets/delete",
    async (id, thunkAPI) => {
        try {
            await datasetService.deleteDataset(id);
            return await datasetService.getDatasets();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

const datasetSlice = createSlice({
    name: "datasets",
    initialState,

    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },

    extraReducers: (builder) => {
        [
            fetchDatasets,
            createDataset,
            updateDataset,
            deleteDataset
        ].forEach((action) => {
            builder
                .addCase(action.pending, (state) => {
                    state.loading = true;
                    state.error = null;
                })
                .addCase(action.fulfilled, (state, action) => {
                    state.loading = false;
                    state.datasets = action.payload;
                })
                .addCase(action.rejected, (state, action) => {
                    state.loading = false;
                    state.error = action.payload;
                });
        });
    }
});

export const { clearError } = datasetSlice.actions;

export default datasetSlice.reducer;