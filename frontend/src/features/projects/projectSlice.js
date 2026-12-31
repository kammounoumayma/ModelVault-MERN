import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import projectService from "./projectService";

const initialState = {
    projects: [],
    loading: false,
    error: null
};

export const fetchProjects = createAsyncThunk(
    "projects/fetchAll",
    async (_, thunkAPI) => {
        try {
            return await projectService.getProjects();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

export const createProject = createAsyncThunk(
    "projects/create",
    async (projectData, thunkAPI) => {
        try {
            await projectService.createProject(projectData);
            return await projectService.getProjects();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

export const updateProject = createAsyncThunk(
    "projects/update",
    async ({ id, projectData }, thunkAPI) => {
        try {
            await projectService.updateProject(id, projectData);
            return await projectService.getProjects();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

export const deleteProject = createAsyncThunk(
    "projects/delete",
    async (id, thunkAPI) => {
        try {
            await projectService.deleteProject(id);
            return await projectService.getProjects();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

const projectSlice = createSlice({
    name: "projects",
    initialState,

    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },

    extraReducers: (builder) => {

        [fetchProjects, createProject, updateProject, deleteProject]
            .forEach((action) => {

                builder
                    .addCase(action.pending, (state) => {
                        state.loading = true;
                        state.error = null;
                    })

                    .addCase(action.fulfilled, (state, action) => {
                        state.loading = false;
                        state.projects = action.payload;
                    })

                    .addCase(action.rejected, (state, action) => {
                        state.loading = false;
                        state.error = action.payload;
                    });

            });
    }
});

export const { clearError } = projectSlice.actions;

export default projectSlice.reducer;