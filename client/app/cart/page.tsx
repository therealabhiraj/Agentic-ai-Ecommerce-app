'use client'
import { handleGetMyCart, handleUpdateCart } from "@/lib/features/cart/cartSlice";
import { handleCreateOrder } from "@/lib/features/order/orderSlice";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

function page() {
    const {cart,isLoading,error} = useAppSelector(state => state.carts)
    const dispatch = useAppDispatch()
    const searchParams = useSearchParams()
    const addressId = searchParams.get("addressId")
    const router = useRouter()
    const [isCheckingOut,setIsCheckingOut] = useState(false)
    const [checkoutError,setCheckoutError] = useState<string|null>(null)

    useEffect(()=>{
        const getMyCart = async() =>{
            await dispatch(handleGetMyCart())
        }
        getMyCart()
    },[dispatch])

    const createOrder = async () => {
    if (!addressId) {
        router.push("/address");
        return;
    }

    setCheckoutError(null)
    setIsCheckingOut(true)
    try {
        const checkout = await dispatch(
            handleCreateOrder({ shipping_address_id: addressId })
        ).unwrap();

        window.location.assign(checkout.checkout_url);
    } catch (error) {
        console.error("Could not start checkout:", error);
        setCheckoutError(String(error));
    } finally {
        setIsCheckingOut(false)
    }
};

    const increment = async ({ productId, currentQt }: { productId: string; currentQt: number }) => {
        await dispatch(handleUpdateCart({ productId, currentQt: currentQt + 1 }))
    }
    const decrement = async({productId,currentQt}:{productId:string,currentQt:number}) =>{
        if (currentQt <= 1) return
        await dispatch(handleUpdateCart({productId,currentQt:currentQt-1}))
    }
    
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-600 dark:text-amber-400">Your shopping bag</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">Shopping cart</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-300">{cart?.items?.length ?? 0} items in your cart</p>
        </div>

        {isLoading && !cart?.items?.length ? (
            <p role="status" className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">Loading your cart...</p>
        ) : error && !cart?.items?.length ? (
            <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">Could not load your cart: {String(error)}</p>
        ) : (cart?.items?.length ?? 0) === 0 ? (
            <section className="flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-2xl text-amber-800 dark:bg-amber-400/15 dark:text-amber-300" aria-hidden="true">🛍</div>
                <h2 className="mt-5 text-xl font-semibold text-slate-950 dark:text-white">Your cart is empty</h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">Find something you love and it’ll show up here.</p>
                <Link href="/" className="mt-6 rounded-xl bg-amber-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-amber-300">Continue shopping</Link>
            </section>
        ) : (
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <section aria-label="Cart items" className="space-y-4">
                    {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{String(error)}</p>}
                    <ul className="space-y-4">
                        {cart?.items?.map((item,index)=>(
                            <li key={`${item?.product?._id ?? item?.product?.name}-${index}`} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-700 dark:bg-slate-900">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                    <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                                        <img src={item?.product?.feature?.mainImage} alt={item?.product?.name} className="h-full w-full object-contain"/>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h2 className="line-clamp-2 font-semibold leading-6 text-slate-900 dark:text-white">{item?.product?.name}</h2>
                                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">₹{item?.product?.feature?.finalPrice?.toFixed(0)} each</p>
                                        <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">Item total: ₹{item?.total_price?.toFixed(0)}</p>
                                    </div>
                                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                                        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Quantity</span>
                                        <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-1 dark:border-slate-700">
                                            <button type="button" onClick={() => decrement({ productId: item?.product?._id, currentQt: item?.quantity })} disabled={item?.quantity <= 1} aria-label={`Decrease quantity of ${item?.product?.name}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-lg transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-slate-800">−</button>
                                            <span aria-live="polite" className="min-w-5 text-center text-sm font-semibold text-slate-900 dark:text-white">{item?.quantity}</span>
                                            <button type="button" onClick={() => increment({ productId: item?.product?._id, currentQt: item?.quantity })} aria-label={`Increase quantity of ${item?.product?.name}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-lg transition hover:bg-slate-100 dark:hover:bg-slate-800">+</button>
                                        </div>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>

                <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-36 dark:border-slate-700 dark:bg-slate-900">
                    <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Order summary</h2>
                    <div className="mt-5 flex justify-between border-b border-slate-200 pb-4 text-sm dark:border-slate-700">
                        <span className="text-slate-600 dark:text-slate-300">Subtotal</span>
                        <span className="font-semibold text-slate-900 dark:text-white">₹{cart?.total_amount?.toFixed(0)}</span>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-slate-500 dark:text-slate-400">Delivery and final charges are confirmed at checkout.</p>
                    {checkoutError && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{checkoutError}</p>}
                    <button onClick={createOrder} disabled={isCheckingOut} className="mt-5 w-full rounded-xl bg-amber-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60">
                        {isCheckingOut ? "Starting checkout..." : "Proceed to checkout"}
                    </button>
                </aside>
            </div>
        )}
    </main>
    
  )
}

export default page