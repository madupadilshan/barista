// CustomerSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

export interface Customer {
    _id: string; // Changed from 'id: number' to '_id: string' for MongoDB compatibility
    name: string;
    email: string;
    telephone: string;
}

interface CustomerState {
    customers: Customer[];
    loading: boolean; // Added loading state
    error: string | null; // Added error state
}

const initialState: CustomerState = {
    customers: [],
    loading: false, // Initialize loading to false
    error: null,    // Initialize error to null
}

const BASE_URL = 'http://localhost:3000/customers';

export const fetchCustomers = createAsyncThunk(
    'customer/fetchCustomers',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(BASE_URL);
            console.log(response.data);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch customers');
        }
    }
);

// ✅ Modified: addCustomer thunk (aligned with backend fields)
export const addCustomer = createAsyncThunk(
    'customer/addCustomer',
    async (customerData: { name: string; email: string; telephone: string }, { rejectWithValue }) => {
        try {
            const response = await axios.post(BASE_URL, customerData);
            return response.data; // Return the newly created customer
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to add customer');
        }
    }
);

export const updateCustomer = createAsyncThunk('customer/updateCustomer', async (customer: Customer, { rejectWithValue }) => {
    try {
        const response = await axios.put(`${BASE_URL}/${customer._id}`, customer); // Use _id
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data?.message || 'failed to update customer');
    }
});

export const deleteCustomer = createAsyncThunk('customer/deleteCustomer', async (id: string, { rejectWithValue }) => {
    try {
        await axios.delete(`${BASE_URL}/${id}`);
        return id;
    } catch (error: any) {
        return rejectWithValue(error.response?.data?.message || 'failed to delete customer');
    }
});


const customerSlice = createSlice({
    name: 'customer',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch Customers
            .addCase(fetchCustomers.pending, (state) => {
                state.loading = true;
                state.error = null;
                console.log("fetchCustomers pending");
            })
            .addCase(fetchCustomers.fulfilled, (state, action: PayloadAction<Customer[]>) => {
                state.loading = false;
                state.customers = action.payload;
                console.log("fetchCustomers fulfilled");
            })
            .addCase(fetchCustomers.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
                console.log("fetchCustomers rejected");
            })
            // ✅ New: Add Customer
            .addCase(addCustomer.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addCustomer.fulfilled, (state, action: PayloadAction<Customer>) => {
                state.loading = false;
                state.customers.push(action.payload); // Add the new customer to the list
            })
            .addCase(addCustomer.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Update Customer (adjusting for _id)
            .addCase(updateCustomer.fulfilled, (state, action: PayloadAction<Customer>) => {
                const index = state.customers.findIndex(customer => customer._id === action.payload._id); // Use _id
                if (index !== -1) {
                    state.customers[index] = action.payload;
                }
            })
            // Delete Customer (adjusting for _id)
            .addCase(deleteCustomer.fulfilled, (state, action: PayloadAction<string>) => {
                state.customers = state.customers.filter(customer => customer._id !== action.payload); // Use _id
            });
    }
});

export default customerSlice.reducer;