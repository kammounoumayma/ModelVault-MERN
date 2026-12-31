import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import modelService from "./modelService";

const initialState = {
    models: [],
    loading: false,
    error: null
};

// Récupérer les modèles
export const fetchModels = createAsyncThunk(
    "models/fetchModels",
    async (_, { rejectWithValue }) => {
        try {
            return await modelService.getModels();
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

// Créer une version
export const createModel = createAsyncThunk(
    "models/createModel",
    async (modelData, { rejectWithValue }) => {
        try {
            return await modelService.createModel(modelData);
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

// Modifier une version
export const updateModel = createAsyncThunk(
    "models/updateModel",
    async ({ id, modelData }, { rejectWithValue }) => {
        try {
            return await modelService.updateModel(id, modelData);
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

// Supprimer une version
export const deleteModel = createAsyncThunk(
    "models/deleteModel",
    async (id, { rejectWithValue }) => {
        try {
            await modelService.deleteModel(id);
            return id;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

const modelSlice = createSlice({
    name: "models",
    initialState,

    reducers: {
        clearModelError: (state) => {
            state.error = null;
        }
    },

    extraReducers: (builder) => {
        builder

            // GET
            .addCase(fetchModels.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchModels.fulfilled, (state, action) => {
                state.loading = false;
                state.models = action.payload;
            })
            .addCase(fetchModels.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // POST
            .addCase(createModel.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createModel.fulfilled, (state, action) => {
                state.loading = false;
                state.models.push(action.payload);
            })
            .addCase(createModel.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // PUT
            .addCase(updateModel.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateModel.fulfilled, (state, action) => {
                state.loading = false;

                const index = state.models.findIndex(
                    (model) => model._id === action.payload._id
                );

                if (index !== -1) {
                    state.models[index] = action.payload;
                }
            })
            .addCase(updateModel.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // DELETE
            .addCase(deleteModel.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteModel.fulfilled, (state, action) => {
                state.loading = false;

                state.models = state.models.filter(
                    (model) => model._id !== action.payload
                );
            })
            .addCase(deleteModel.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const { clearModelError } = modelSlice.actions;

export default modelSlice.reducer;