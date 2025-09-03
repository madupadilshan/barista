import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

interface AuthState {
    user: any;
    isAuthenticated: boolean;
    role: 'customer' | 'barista' | null; // New role state
}

const initialState: AuthState = {
    user: null,
    isAuthenticated: localStorage.getItem('user') ? true : false,
    role: (localStorage.getItem('userRole') as 'customer' | 'barista') || null, // Retrieve role from localStorage
};

const BASE_URL = 'http://localhost:3000/users';

// 🔑 LOGIN
export const login = createAsyncThunk(
    'auth/login',
    async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
        try {
            const response = await axios.post(`${BASE_URL}/login`, { email, password });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to login');
        }
    }
);

// ✅ UPDATED: SIGNUP route now accepts 'telephone' and 'role'
export const signup = createAsyncThunk(
    'auth/signup',
    async (
        { name, email, password, telephone, role, secretKey }:
        { name: string; email: string; password: string; telephone?: string; role: 'customer' | 'barista'; secretKey?: string },
        { rejectWithValue }
    ) => {
        try {
            const payload: any = { name, email, password, telephone, role };
            if (role === 'barista') {
                payload.secretKey = secretKey;
            }
            const response = await axios.post(`${BASE_URL}/signup`, payload);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.error || 'Failed to signup');
        }
    }
);

// 🚪 LOGOUT
export const logout = createAsyncThunk(
    'auth/logout',
    async () => {
        localStorage.removeItem('user');
        localStorage.removeItem('userRole'); // Remove the user role from local storage
        return null;
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(login.fulfilled, (state, action) => {
                state.user = action.payload;
                state.isAuthenticated = true;
                state.role = action.payload.sendingUser.role; // Set the role from the login response
                localStorage.setItem('userRole', action.payload.sendingUser.role);
            })
            .addCase(signup.fulfilled, (state, action) => {
                state.user = action.payload;
                state.isAuthenticated = true;
                state.role = action.payload.role; // Set the role from the signup response
                localStorage.setItem('userRole', action.payload.role);
            })
            .addCase(logout.fulfilled, (state) => {
                state.user = null;
                state.isAuthenticated = false;
                state.role = null;
            });
    }
});

export default authSlice.reducer;