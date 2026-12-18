import { createAsyncThunk, createSlice, isRejected } from "@reduxjs/toolkit";
import axios from "axios";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

interface Product {
    [key: string]: any;
}

const initialState: {
    products: Product[];
    searchedProducts:Product[]
    product: Product | null;
    isLoading: boolean;
    error: string | null;
} = {
    products:[],
    searchedProducts:[],
    product:null,
    isLoading:false,
    error:null,
}

interface ProductQueryParams{
    page:number;
    size:number;
}

interface SearchedProdctsQueryParams{
    q:string|null
}

export const handleGetAllProducts = createAsyncThunk("/productSlice/allProducts", async({page,size}:ProductQueryParams,thunkAPI)=>{
    try {
        let res = await axios.get("/api/product/all_product",{params:{page,size}})
        return res.data.data

    } catch (error:any) {
        console.log("Products error: ", error.response?.data);
        return thunkAPI.rejectWithValue(error.response?.data?.detail || `allProductd Frontend produvtSliceError :${error}`)
    }
})

export const handleGetProductById = createAsyncThunk("/productSlice/productById",async(productId:string ,thunkAPI)=>{
    try {
        let res = await axios.get(`/api/product/${productId}`)
        return res.data.data
    } catch (error:any) {
        console.log("Products error: ", error.response?.data);
        return thunkAPI.rejectWithValue(error.response?.data?.detail || `productById ProductSlice Frontend error: ${error}`)
        
    }
})

export const handleGetSearchedProduct = createAsyncThunk("/productSlice/searchedProducts",async({q}:SearchedProdctsQueryParams ,thunkAPI)=>{
    try {
        let res = await axios.get(`/api/product/searchedProduct`, {params:{q}})
        return res.data.data
    } catch (error:any) {
        console.log("Products error: ", error.response?.data);
        return thunkAPI.rejectWithValue(error.response?.data?.detail || `searchedProducts ProductSlice Frontend error: ${error}`)
        
    }
})

export const handleUploadProduct = createAsyncThunk("/productSlice/uploadProduct", async(formData ,thunkAPI)=>{
    try {
        let res = await axios.post("/api/product/upload", formData, {withCredentials:true})
        return res.data.data
    } catch (error:any) {
        console.log("Products error: ", error.response?.data);
        return thunkAPI.rejectWithValue(error.response?.data?.detail || `uploadProduct productSlice frontend error: ${error} `)
    }
})


export const handleUpdateProduct = createAsyncThunk("/productSlice/updateProduct", async({productId,formData}:any ,thunkAPI)=>{
    try {
        let res = await axios.put(`/api/product/update/${productId}`, formData,{withCredentials:true})
        return res.data.data
    } catch (error:any) {
        console.log("Products error: ", error.response?.data);
        return thunkAPI.rejectWithValue(error.response?.data?.detail || `uploadProduct productSlice frontend error: ${error} `)
    }
})

export const handleDeleteProduct = createAsyncThunk("/productSlice/deleteProduct", async(productId ,thunkAPI)=>{
    try {
        let res = await axios.put(`/api/product/delete/${productId}`,{withCredentials:true})
        return res.data.data
    } catch (error:any) {
        console.log("Products error: ", error.response?.data);
        return thunkAPI.rejectWithValue(error.response?.data?.detail || `uploadProduct productSlice frontend error: ${error} `)
    }
})


export const productSlice = createSlice({
    name:'product',
    initialState,
    reducers:{},
    extraReducers:(builder) =>{
                builder
                        .addCase(handleGetAllProducts.fulfilled,(state,action:any)=>{
                            state.isLoading =false
                            state.products = action.payload
                        })
                        .addCase(handleGetProductById.fulfilled,(state,action:any)=>{
                            state.isLoading = false
                            state.product = action.payload
                        })
                        .addCase(handleGetSearchedProduct.fulfilled,(state,action:any)=>{
                            state.isLoading = false
                            state.searchedProducts = action.payload
                        })
                        .addCase(handleUploadProduct.fulfilled,(state,action:any)=>{
                            state.isLoading = false
                            state.products.unshift(action.payload)
                        })
                        .addCase(handleUpdateProduct.fulfilled,(state,action:any)=>{
                            state.isLoading = false
                            const index = state.products.findIndex(item => item._id === action.payload._id)
                            if(index !== -1) state.products[index] = action.payload
                        })
                        .addCase(handleDeleteProduct.fulfilled,(state,action)=>{
                            state.isLoading =false
                            state.products = state.products.filter(item => item._id !== action.payload._id)
                        })
                        .addMatcher((action:any)=> action.type.endsWith("/pending"),
                        (state,action)=>{
                            state.isLoading = true
                            state.error =null
                        })
                        .addMatcher((action:any)=> action.type.endsWith("/rejected"),
                        (state,action:any)=>{
                            state.isLoading = false
                            state.error =action.payload
                        })

    }
})

export default productSlice.reducer