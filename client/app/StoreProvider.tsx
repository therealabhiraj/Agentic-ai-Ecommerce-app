'use client'
import { ChatProvide } from "@/components/ChatProvide";
import { AppStore, makeStore } from "@/lib/store";
import React, { useRef } from "react";
import { Provider } from "react-redux";

function StoreProvider({children}:{children:React.ReactNode}) {

    const storeRef = useRef<AppStore| null>(null)

    if (!storeRef.current){
        storeRef.current = makeStore()

    }
  return (
    <Provider store={storeRef.current}>
          {children}
    </Provider>
  )
}

export default StoreProvider