import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

export interface ChatRequest {
    message: string;
    session_id: string;
    resume?: any | null;
}

export interface ChatApiResponse {
    success: boolean;
    message: string;
    data: any;
    status: "needs_input" | "complete";
    session_id: string;
}

export interface ChatHistoryItem {
    role: "user" | "assistant";
    message: string;
    data?: any;
    status?: "needs_input" | "complete";
}

interface ChatState {
    messages: ChatHistoryItem[];
    latestMessage: string | null;
    data: any;
    status: "idle" | "needs_input" | "complete";
    sessionId: string | null;
    isLoading: boolean;
    error: string | null;
}

const initialState: ChatState = {
    messages: [],
    latestMessage: null,
    data: null,
    status: "idle",
    sessionId: null,
    isLoading: false,
    error: null,
};

export const handleChat = createAsyncThunk<ChatApiResponse, ChatRequest>(
    "chat/sendMessage",
    async (formData, thunkAPI) => {
        try {
            const res = await axios.post<ChatApiResponse>("/api/chat", formData, {
                withCredentials: true,
            });
            return res.data;
        } catch (error: any) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                error.response?.data?.error ||
                `ChatSlice frontend error: ${error.message || error}`
            );
        }
    }
);

export const chatSlice = createSlice({
    name: "chat",
    initialState,
    reducers: {
        setSessionId: (state, action: PayloadAction<string>) => {
            state.sessionId = action.payload;
        },
        clearChat: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(handleChat.fulfilled, (state, action) => {
    state.isLoading = false;

    let assistantText = action.payload.message;

    if (typeof action.payload.data === "string") {
        assistantText = action.payload.data;
    } else if (Array.isArray(action.payload.data?.products)) {
        assistantText =
            action.payload.data.products.length > 0
                ? "Here are the products I found:"
                : "No matching products found.";
    } else if (action.payload.data) {
        assistantText =
            action.payload.data.message ||
            action.payload.data.text ||
            action.payload.message;
    }

    state.latestMessage = assistantText;
    state.data = action.payload.data;
    state.status = action.payload.status;
    state.sessionId = action.payload.session_id;

    state.messages.push({
        role: "assistant",
        message: assistantText,
        data: action.payload.data,
        status: action.payload.status,
    });
})
            .addMatcher(
                (action: any) =>
                    action.type.startsWith("chat/") && action.type.endsWith("/pending"),
                (state, action: any) => {
                    state.isLoading = true;
                    state.error = null;

                    if (action.meta?.arg) {
                        state.sessionId = action.meta.arg.session_id;
                        const userText =
                            action.meta.arg.resume !== undefined && action.meta.arg.resume !== null
                                ? String(action.meta.arg.resume)
                                : action.meta.arg.message;

                        if (userText) {
                            state.messages.push({
                                role: "user",
                                message: userText,
                            });
                        }
                    }
                }
            )
            .addMatcher(
                (action: any) =>
                    action.type.startsWith("chat/") && action.type.endsWith("/rejected"),
                (state, action: any) => {
                    state.isLoading = false;
                    state.error = action.payload;
                }
            );
    },
});

export default chatSlice.reducer;
export const { setSessionId, clearChat } = chatSlice.actions;