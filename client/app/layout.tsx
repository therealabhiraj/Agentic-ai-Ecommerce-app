'use client'
import './globals.css'
import React, { Suspense } from "react";
import StoreProvider from "./StoreProvider";
import Header from "@/components/Header";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});


function layout({children}:{children:React.ReactNode}) {
  return (
   <html className={cn("font-sans", geist.variable)}>
    <body>
      <Suspense fallback={<div>Loading...</div>}>
        <StoreProvider>
          <Header/>
          {children}
        </StoreProvider>
      </Suspense>
    </body>
   </html>
  )
}

export default layout