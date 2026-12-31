import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import userService from "./userService";

const initialState = {
    users: [],
    loading: false,
    error: null
};

export const fetchUsers = createAsyncThunk(
    "users/fetchAll",
    async (_, thunkAPI) => {
        try {
            return await userService.getUsers();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

export const createUser = createAsyncThunk(
    "users/create",
    async (userData, thunkAPI) => {
        try {
            await userService.createUser(userData);
            return await userService.getUsers();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

export const updateUser = createAsyncThunk(
    "users/update",
    async ({ id, userData }, thunkAPI) => {
        try {
            await userService.updateUser(id, userData);
            return await userService.getUsers();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

export const deleteUser = createAsyncThunk(
    "users/delete",
    async (id, thunkAPI) => {
        try {
            await userService.deleteUser(id);
            return await userService.getUsers();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
);

const userSlice = createSlice({
    name: "users",
    initialState,

    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },

    extraReducers: (builder) => {

        [fetchUsers, createUser, updateUser, deleteUser]
            .forEach((action) => {

                builder
                    .addCase(action.pending, (state) => {
                        state.loading = true;
                        state.error = null;
                    })

                    .addCase(action.fulfilled, (state, action) => {
                        state.loading = false;
                        state.users = action.payload;
                    })

                    .addCase(action.rejected, (state, action) => {
                        state.loading = false;
                        state.error = action.payload;
                    });

            });
    }
});

export const { clearError } = userSlice.actions;

export default userSlice.reducer;