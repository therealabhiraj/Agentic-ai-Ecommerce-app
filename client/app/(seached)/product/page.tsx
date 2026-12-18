'use client'
import '../../globals.css'
import { handleGetSearchedProduct } from '@/lib/features/product/productSlice';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import React, { useEffect } from 'react'

function page():React.JSX.Element {
    const searchParams = useSearchParams()
    const query = searchParams.get("q") ?? ""
    const dispatch = useAppDispatch()
    const {searchedProducts} = useAppSelector(state => state.products)

    useEffect(()=>{
        if (!query) return
        dispatch(handleGetSearchedProduct({ q: query }));
    },[dispatch,query])
    return (

        <>
    <div className="m-5">
        <ul className="flex gap-5 flex-wrap justify-center">
        {
            searchedProducts.map((product)=>{
            return (
                <Link href={`/product/${product?._id}`}>
                    <li key={product?._id}>
                        <div className=" border-2 border-black w-60 h-80 p-3 overflow-hidden ">
                            <div className="border-2 border-black p-5 h-fit w-fit">
                                <img src={product?.image} alt={product?.name} className="w-50 h-50 object-contain"/>
                            </div>
                            <div className="truncate">
                                {product?.name}
                            </div>
                            <div className="flex gap-2 items-center">
                            <p className="text-xl"> ₹{(product?.finalPrice).toFixed(1)}</p>
                            </div>
                        </div>
                    </li>
                </Link>
            )
            })
        }
        </ul>
    </div>
    </>
    )
}

export default page