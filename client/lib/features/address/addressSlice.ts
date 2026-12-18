import { createAsyncThunk,createSlice } from "@reduxjs/toolkit";
import axios from "axios";

interface Address{
    [key: string]: any;
}


interface AddressInput{
    addresses:Address[],
    address:Address|null,
    isLoading:boolean,
    error:string|null
}

const initialState:AddressInput= {
    addresses:[],
    address:null,
    isLoading:false,
    error:null
}


export const handleGetAllAddress = createAsyncThunk("/addressThunk/getAllAddress" ,async(_ ,thunkAPI)=>{
    try {
        let res = await axios.get("/api/address/all_address",{withCredentials:true})
        return res.data.data
    } catch (error:any) {
        console.log("Order error:", error.response?.data);

        return thunkAPI.rejectWithValue(error.response?.data?.detail || `getAllAddress addressSlice frontend error :${error}`) 
    }
})

export const handleGetMyAddress = createAsyncThunk("/addressThunk/getMyAddress" ,async(_ ,thunkAPI)=>{
    try {
        let res = await axios.get("/api/address/my_address",{withCredentials:true})
        return res.data.data
    } catch (error:any) {
        console.log("Order error:", error.response?.data);

        return thunkAPI.rejectWithValue(error.response?.data?.detail || `getMyAddress addressSlice frontend error :${error}`) 
    }
})

export const handleAddAddress = createAsyncThunk("/addressThunk/addAddress" ,async(formData,thunkAPI)=>{
    try {
        let res = await axios.post(`/api/address/create`,formData,{withCredentials:true})
        return res.data.data
    } catch (error:any) {
        console.log("Order error:", error.response?.data);

        return thunkAPI.rejectWithValue(error.response?.data?.detail || `addAddress addressSlice frontend error :${error}`) 
    }
})


export const handleUpdateAddress = createAsyncThunk("/addressThunk/updateAddress" ,async({addressId,formData}:any,thunkAPI)=>{
    try {
        let res = await axios.put(`/api/address/update/${addressId}`,formData,{withCredentials:true})
        return res.data.data
    } catch (error:any) {
        console.log("Order error:", error.response?.data);

        return thunkAPI.rejectWithValue(error.response?.data?.detail || `updateAddress addressSlice frontend error :${error}`) 
    }
})


export const handleDeleteAddress = createAsyncThunk("/addressThunk/deleteAddress" ,async(addressId,thunkAPI)=>{
    try {
        let res = await axios.delete(`/api/address/delete/${addressId}`,{withCredentials:true})
        return res.data.data
    } catch (error:any) {
        console.log("Order error:", error.response?.data);

        return thunkAPI.rejectWithValue(error.response?.data?.detail || `deleteAddress addressSlice frontend error :${error}`) 
    }
})


export const addressSlice = createSlice({
    name:'address',
    initialState,
    reducers:{},
    extraReducers:(builder) =>{
                builder
                        .addCase(handleGetAllAddress.fulfilled,(state,action:any)=>{
                            state.isLoading =false
                            state.addresses = action.payload
                        })
                        .addCase(handleGetMyAddress.fulfilled,(state,action:any)=>{
                            state.isLoading =false
                            state.addresses = action.payload
                        })
                        .addCase(handleAddAddress.fulfilled,(state,action:any)=>{
                            state.isLoading =false
                            state.addresses.unshift(action.payload)
                        })
                        .addCase(handleUpdateAddress.fulfilled,(state,action:any)=>{
                            state.isLoading =false
                            let index = state.addresses.findIndex(address => address._id === action.payload._id)
                            if(index !== -1) state.addresses[index] = action.payload
                        })
                        .addCase(handleDeleteAddress.fulfilled,(state,action:any)=>{
                            state.isLoading =false
                            state.addresses = state.addresses.filter(address => address._id !== action.payload._id)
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


export default addressSlice.reducer