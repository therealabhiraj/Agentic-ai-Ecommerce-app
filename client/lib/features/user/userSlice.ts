import { createAsyncThunk, createSlice, isRejectedWithValue } from "@reduxjs/toolkit";
import axios from "axios";

interface User {
    name: string;
    email: string;
    mobileNo?: string;
    role?: string;
}

interface UserState {
    user: User | null;
    error: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
}

const initialState: UserState = {
    user: null,
    error: null,
    isLoading: false,
    isAuthenticated: false,
};



export const handleSignupUser = createAsyncThunk("/userSlice/userSignup", async(formData,thunkAPI)=>{
    try {
        let res =await  axios.post("/api/user/signup", formData)
        return res.data.data
    } catch (error:any) {
        return thunkAPI.rejectWithValue(error.response?.data?.error || `userSignup frontend error:${error}`)
    }
})

export const handleUserLogin = createAsyncThunk("/userSlice/userLogin", async(formData,thunkAPI)=>{
    try {
        let res = await axios.post("/api/user/login",formData,{withCredentials:true})
        return res.data.data
    } catch (error:any) {
        console.log(error)
        return thunkAPI.rejectWithValue(error.response?.data?.error || `userLogin Frontend error:${error}`)
    }
})

export const handleUserLogout = createAsyncThunk("/userSlice/userLogout", async(_,thunkAPI)=>{
    try {
        let res = await axios.post("/api/user/logout",{withCredentials:true})
        return res.data.data
    } catch (error:any) {
        return thunkAPI.rejectWithValue(error.response?.data?.error || `userLogout Frontend error: ${error}`)
    }
})

export const handleCurrentUser = createAsyncThunk("/userSlice/currentUser",async(_,thunkAPI)=>{
    try {
        let res = await axios.get("/api/user/my_profile",{withCredentials:true})
        return res.data.data
    } catch (error:any) {
        return thunkAPI.rejectWithValue(error.response?.data?.error || `currentUser Frontend userSlice error :${error}`)
    }
})

export const userSlice = createSlice({
    name:'user',
    initialState,
    reducers:{},
    extraReducers:(builder) =>{
            builder
                    .addCase(handleSignupUser.fulfilled,(state,action:any)=>{
                        state.isLoading = false
                        state.error = null
                    })
                    .addCase(handleUserLogin.fulfilled,(state,action:any)=>{
                        state.isLoading = false
                        state.isAuthenticated =true
                        state.error = null
                    })
                    .addCase(handleUserLogout.fulfilled,(state,action:any)=>{
                        state.isLoading = false
                        state.isAuthenticated =false
                        state.error = null
                    })
                    .addCase(handleCurrentUser.fulfilled,(state,action:any)=>{
                        state.isLoading = false
                        state.user = action.payload
                        state.isAuthenticated = true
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


export default userSlice.reducer