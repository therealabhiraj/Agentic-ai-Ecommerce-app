import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

interface CreateCartItem {
  product_id: string;
  quantity: number;
}

interface CreateCartPayload {
  items: CreateCartItem[];
}


interface CartItem {
    product: any;
    quantity: number;
    total_price: number;
}


interface Cart {
    items: CartItem[];
    total_amount: number;
}


interface CartState {
    cart: Cart | null;
    isLoading: boolean;
    error: string | null;
}

const initialState: CartState= {
    cart: null,
    isLoading:false,
    error:null
}


export const handleGetMyCart = createAsyncThunk("cartSlice/myCart", async(_ ,thunkAPI)=>{
    try {
        let res = await axios.get(`/api/cart/my_cart`, {withCredentials:true})
        return res.data.data
    } catch (error:any) {
        return thunkAPI.rejectWithValue(error.response?.data?.error || `myCart CartSlice Frontend error: ${error}`)
    }
})

export const handleCreateCart = createAsyncThunk<Cart,CreateCartPayload>("cartSlice/createCart", async(formData,thunkAPI)=>{
    try {
        let res = await axios.post(`/api/cart/create_cart`,formData, {withCredentials:true})
        return res.data.data
    } catch (error:any) {
        return thunkAPI.rejectWithValue(error.response?.data?.error || `createCart CartSlice Frontend error: ${error}`)
    }
})

export const handleUpdateCart = createAsyncThunk<Cart,{productId:string,currentQt:number}>("cartSlice/updateCart", async({productId,currentQt},thunkAPI)=>{
    try {
        let res = await axios.put(`/api/cart/update/${productId}`,{ quantity: currentQt }, {withCredentials:true})
        return res.data.data
    } catch (error:any) {
        return thunkAPI.rejectWithValue(error.response?.data?.error || `updateCart CartSlice Frontend error: ${error}`)
    }
})

export const handleDeleteCart = createAsyncThunk("cartSlice/deleteCart", async(productId,thunkAPI)=>{
    try {
        let res = await axios.delete(`/api/cart/delete/${productId}`,{withCredentials:true})
        return res.data.data
    } catch (error:any) {
        return thunkAPI.rejectWithValue(error.response?.data?.error || `deleteCart CartSlice Frontend error: ${error}`)
    }
})


export const cartSlice = createSlice({
    name:"cart",
    initialState,
    reducers:{
        clearCart: (state) => {
        if (state.cart) {
            state.cart.items = [];
            state.cart.total_amount = 0;
      }
    },
    },
    extraReducers:(builder)=>{
                    builder
                            .addCase(handleGetMyCart.fulfilled, (state, action) => {
                                state.isLoading = false;
                                state.cart = action.payload;
                            })
                            .addCase(handleCreateCart.fulfilled, (state, action) => {
                                state.isLoading = false;
                                state.cart = action.payload;
                            })
                            .addCase(handleUpdateCart.fulfilled, (state, action) => {
                                state.isLoading = false;
                                state.cart = action.payload;
                            })
                            .addCase(handleDeleteCart.fulfilled, (state, action) => {
                                state.isLoading = false;
                                state.cart = action.payload;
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

export default cartSlice.reducer
export const { clearCart } = cartSlice.actions;