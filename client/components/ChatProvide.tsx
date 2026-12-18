    "use client";
    import { useAppDispatch, useAppSelector } from "@/lib/hooks";
    import React, { useEffect } from "react";
    import {
    AssistantRuntimeProvider,
    useExternalStoreRuntime,
    ThreadMessageLike,
    AppendMessage,
    } from "@assistant-ui/react";
    import { ChatHistoryItem, handleChat, setSessionId } from "../lib/features/chat/chatSlice"


export function ChatProvide({children}:{children:React.ReactNode}) {
    const dispatch = useAppDispatch()
    const {messages,isLoading,sessionId,status} = useAppSelector(state => state.chats)

    useEffect(()=>{
        if(!sessionId){
            dispatch(setSessionId(`session-${Date.now()}`))
        }
    },[sessionId,dispatch])

    // 3. Translator: Convert your Redux message format -> assistant-ui message format
    const convertMessage = (msg: ChatHistoryItem): ThreadMessageLike => ({
            role: msg.role,
            content: [{ type: "text", text: msg.message }],
            metadata: {
                custom: {
                data: msg.data,
                },
            },
            });

    // 4. What happens when the user types in the box and hits Send
    const onNew = async (message:AppendMessage) =>{
            const textPart = message.content.find((part)=>part.type === "text")
            const userText = textPart && "text" in textPart ? textPart.text : ""

            if (!userText || !sessionId) return

            await dispatch(handleChat(
                {
                    message:userText,
                    session_id:sessionId ? sessionId:"",
                    resume: status === "needs_input" ? userText : null
                }
            )
        )
    }

    // 5. Connect Redux to assistant-ui
    const runTime = useExternalStoreRuntime({
        isRunning:isLoading,
        messages:messages,
        convertMessage,
        onNew
    })


    return (
        <AssistantRuntimeProvider runtime={runTime}>
            {children}
        </AssistantRuntimeProvider>
    )
}
