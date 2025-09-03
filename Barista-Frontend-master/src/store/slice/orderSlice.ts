// orderSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Customer } from "./CustomerSlice";
import { Item } from "./itemSlice";
import axios from "axios";

interface OrderItem {
    _id?: string; // Added _id for MongoDB
    itemId: string;
    orderId?: string; // Optional if not used on client
    quantity: number;
    price: number;
    item?: Item
}

interface Order {
    _id: string; // Changed from 'id' to '_id' for MongoDB
    customerId: string | Customer; // Can be string (ID) or populated Customer object
    date: Date;
    status: 'pending' | 'preparing' | 'completed' | 'cancelled'; // Added 'preparing'
    total: number;
    orderItems: OrderItem[]; // Made orderItems required
}

interface OrderState{
    orders: Order[];
    selectedOrder: Order | null;
    loading: boolean; // Added loading state for orders
    error: string | null; // Added error state for orders
}

const initialState: OrderState = {
    orders: [],
    selectedOrder: null,
    loading: false,
    error: null,
}

const BASE_URL = 'http://localhost:3000/orders';

export const fetchOrders = createAsyncThunk(
    'order/fetchOrders',
    async (_, { rejectWithValue }) => {
        try{
            const response = await axios.get(BASE_URL);
            return response.data;
        }catch(error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
        }
    }
)

export const fetchOrderById = createAsyncThunk(
    'order/fetchOrderById',
    async (id: string, { rejectWithValue }) => {
        try{
            const response = await axios.get(`${BASE_URL}/${id}`);
            return response.data;
        }catch(error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch order');
        }
    }
)

export const creatOrder = createAsyncThunk(
    'order/createOrder',
    async (
        {customerId, orderItems, total}: { customerId: string, orderItems: Omit<OrderItem, '_id' | 'orderId' | 'item'>[]; total: number },
        {rejectWithValue}
    ) => {
        try{
            const response = await axios.post(BASE_URL, {customerId, orderItems, total});
            return response.data;
        }catch(error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to create order');
        }
    }
)

// ✅ New: Placeholder for updateOrderStatus thunk (You need to implement backend route for this)
export const updateOrderStatus = createAsyncThunk(
    'order/updateOrderStatus',
    async ({ orderId, status }: { orderId: string; status: 'pending' | 'preparing' | 'completed' | 'cancelled' }, { rejectWithValue }) => {
        try {
            // Assuming a PUT request to update order status
            const response = await axios.put(`${BASE_URL}/${orderId}/status`, { status });
            return response.data; // Return the updated order
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || 'Failed to update order status');
        }
    }
);


const orderSlice = createSlice({
    name: 'order',
    initialState,
    reducers: {},
    extraReducers: (builder) =>{
        builder
            // Fetch Orders
            .addCase(fetchOrders.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchOrders.fulfilled, (state, action: PayloadAction<Order[]>) => {
                state.loading = false;
                state.orders = action.payload;
            })
            .addCase(fetchOrders.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Fetch Order By ID
            .addCase(fetchOrderById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchOrderById.fulfilled, (state, action: PayloadAction<Order>) => {
                state.loading = false;
                state.selectedOrder = action.payload;
            })
            .addCase(fetchOrderById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Create Order
            .addCase(creatOrder.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(creatOrder.fulfilled, (state, action: PayloadAction<Order>) => {
                state.loading = false;
                state.orders.push(action.payload);
            })
            .addCase(creatOrder.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // ✅ New: Update Order Status
            .addCase(updateOrderStatus.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateOrderStatus.fulfilled, (state, action: PayloadAction<Order>) => {
                state.loading = false;
                // Find the updated order in the state and replace it
                const index = state.orders.findIndex(order => order._id === action.payload._id);
                if (index !== -1) {
                    state.orders[index] = action.payload;
                }
            })
            .addCase(updateOrderStatus.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
    }
})

export default orderSlice.reducer;