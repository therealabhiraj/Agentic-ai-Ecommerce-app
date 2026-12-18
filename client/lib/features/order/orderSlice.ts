import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

interface OrderItem {
    product: any;
    quantity: number;
    total_price: number;
}

interface CheckoutSessionResponse {
    order_id: string;
    checkout_url: string;
    payment_status: string;
}

interface Order {
    _id: string;
    items: OrderItem[];
    totalAmount: number;
    orderStatus:string
    user:string
    shippingAddress:string
    createdAt:Date

}


interface OrderState {
    orders: Order[];
    order: Order | null;
    isLoading: boolean;
    error: string | null;
}

const initialState:OrderState = {
    orders:[],
    order:null,
    isLoading:false,
    error:null
}

export const handleGetAllOrders = createAsyncThunk("/orderSlice/getAllOrders", async(_ ,thunkAPI)=>{
    try {
        let res = await axios.get(`/api/order/all_order`, {withCredentials:true})
        return res.data.data
    } catch (error:any) {
        console.log("Order error:", error.response?.data);

        return thunkAPI.rejectWithValue(error.response?.data?.detail || `getAllOrder orderSlice frontend error: ${error}`)
    }
})

export const handleOrderById = createAsyncThunk("/orderSlice/getOrderById", async(id ,thunkAPI)=>{
    try {
        let res = await axios.get(`/api/order/${id}`, {withCredentials:true})
        return res.data.data
    } catch (error:any) {
        console.log("Order error:", error.response?.data);

        return thunkAPI.rejectWithValue(error.response?.data?.detail || `getOrderById orderSlice frontend error: ${error}`)
    }
})

// export const handleCreateOrder = createAsyncThunk<Order,{shipping_address_id:string}>("/orderSlice/createOrder", async(shipping_address_id ,thunkAPI)=>{
//     try {
//         let res = await axios.post(`/api/order/create`, shipping_address_id,{withCredentials:true})
//         return res.data.data
//     } catch (error:any) {
//         console.log("Order error:", error.response?.data);

//         return thunkAPI.rejectWithValue(error.response?.data?.detail || `createOrder orderSlice frontend error: ${error}`)
//     }
// })


export const handleCreateOrder = createAsyncThunk<CheckoutSessionResponse,{ shipping_address_id: string }>("/orderSlice/createOrder",
    async (payload, thunkAPI) => {
        try {
            const res = await axios.post(
                `/api/order/create`,
                payload,
                { withCredentials: true }
            );

            const checkout = res.data?.data;
            if (!checkout?.checkout_url) {
                throw new Error("Checkout URL was missing from the server response");
            }

            return checkout as CheckoutSessionResponse;
        } catch (error: any) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.detail || error.message || "Could not create checkout session"
            );
        }
    }
);

export const handleUpdateOrderStatus = createAsyncThunk("/orderSlice/updateOrder", async({id,formData}:any ,thunkAPI)=>{
    try {
        let res = await axios.put(`/api/order/update/${id}`, formData,{withCredentials:true})
        return res.data.data
    } catch (error:any) {
        console.log("Order error:", error.response?.data);

        return thunkAPI.rejectWithValue(error.response?.data?.detail || `updateOrder orderSlice frontend error: ${error}`)
    }
})



export const orderSlice = createSlice({
    name:"order",
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
                    builder 
                            .addCase(handleGetAllOrders.fulfilled,(state,action:any)=>{
                                state.isLoading = false
                                state.orders = action.payload
                            })
                            .addCase(handleOrderById.fulfilled,(state,action:any)=>{
                                state.isLoading = false
                                state.order = action.payload
                            })
                            .addCase(handleCreateOrder.fulfilled, (state) => {
                            state.isLoading = false;
                            })
                            .addCase(handleUpdateOrderStatus.fulfilled, (state, action) => {
                                state.isLoading = false;
                                state.order = action.payload;

                                const index = state.orders.findIndex(
                                    item => item._id === action.payload._id
                                );

                                if (index !== -1) {
                                    state.orders[index] = action.payload;
                                }
                            })
                            .addMatcher((action:any)=> action.type.endsWith("/pending"),
                            (state,action:any)=>{
                                state.isLoading = true
                                state.error = null
                            })
                            .addMatcher((action:any)=> action.type.endsWith("/rejected"),
                            (state,action:any)=>{
                                state.isLoading = false
                                state.error = action.payload
                            })
    }
})

export default orderSlice.reducer

