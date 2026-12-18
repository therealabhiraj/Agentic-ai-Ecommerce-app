// 'use client'

// import { handleCreateCart } from "@/lib/features/cart/cartSlice";
// import { handleGetProductById } from "@/lib/features/product/productSlice";
// import { useAppDispatch, useAppSelector } from "@/lib/hooks";
// import Link from "next/link";
// import { useParams } from "next/navigation";
// import { useEffect, useState } from "react";

// type CartFeedback = {
//     kind: "success" | "error";
//     message: string;
// };

// function readPrice(value: unknown): number | null {
//     if (value === null || value === undefined || value === "") return null;
//     const price = typeof value === "number" ? value : Number(value);
//     return Number.isFinite(price) ? price : null;
// }

// function formatPrice(price: number): string {
//     return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(price);
// }

// export default function ProductPage() {
//     const { productId } = useParams<{ productId: string }>();
//     const dispatch = useAppDispatch();
//     const product = useAppSelector(state => state.products.product);
//     const { isLoading, error } = useAppSelector(state => state.products);

//     const [requestedProductId, setRequestedProductId] = useState<string | null>(null);
//     const [selectedImage, setSelectedImage] = useState<string | null>(null);
//     const [quantity, setQuantity] = useState(1);
//     const [isAddingToCart, setIsAddingToCart] = useState(false);
//     const [cartFeedback, setCartFeedback] = useState<CartFeedback | null>(null);

//     useEffect(() => {
//         setRequestedProductId(productId);
//         setSelectedImage(null);
//         setQuantity(1);
//         setCartFeedback(null);
//         void dispatch(handleGetProductById(productId));
//     }, [dispatch, productId]);

//     const isCurrentProduct = Boolean(product && String(product._id) === productId);
//     const isLoadingProduct = isLoading || requestedProductId !== productId;

//     const addToCart = async () => {
//         if (!product?._id || !isCurrentProduct) return;

//         setCartFeedback(null);
//         setIsAddingToCart(true);
//         try {
//             await dispatch(
//                 handleCreateCart({ items: [{ product_id: product._id, quantity }] })
//             ).unwrap();
//             setCartFeedback({ kind: "success", message: "Added to your cart." });
//         } catch (requestError) {
//             setCartFeedback({
//                 kind: "error",
//                 message: requestError instanceof Error
//                     ? requestError.message
//                     : typeof requestError === "string"
//                         ? requestError
//                         : "Could not add this item. Please try again.",
//             });
//         } finally {
//             setIsAddingToCart(false);
//         }
//     };

//     if (!product || !isCurrentProduct) {
//         const hasLoadError = Boolean(error) && !isLoadingProduct;

//         return (
//             <main className="flex min-h-[65vh] items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
//                 <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
//                     <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl text-slate-500 dark:bg-slate-800 dark:text-slate-300" aria-hidden="true">
//                         {hasLoadError ? "!" : isLoadingProduct ? "..." : "?"}
//                     </div>
//                     <h1 className="mt-5 text-xl font-semibold text-slate-950 dark:text-white">
//                         {hasLoadError ? "Product couldn’t be loaded" : isLoadingProduct ? "Loading product" : "Product not found"}
//                     </h1>
//                     <p role={hasLoadError ? "alert" : "status"} className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
//                         {hasLoadError
//                             ? String(error)
//                             : isLoadingProduct
//                                 ? "Please wait while we load the product details."
//                                 : "This product may have been removed or the link may be incorrect."}
//                     </p>
//                     {!isLoadingProduct && (
//                         <Link href="/" className="mt-6 inline-flex rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300">
//                             Back to shopping
//                         </Link>
//                     )}
//                 </section>
//             </main>
//         );
//     }

//     const mainImage = typeof product.feature?.mainImage === "string" ? product.feature.mainImage : "";
//     const additionalImages: unknown[] = Array.isArray(product.feature?.images) ? product.feature.images : [];
//     const images = Array.from(
//         new Set(
//             [mainImage, ...additionalImages].filter(
//                 (image): image is string => typeof image === "string" && image.trim().length > 0
//             )
//         )
//     );
//     const activeImage = selectedImage && images.includes(selectedImage) ? selectedImage : images[0];
//     const finalPrice = readPrice(product.feature?.finalPrice);
//     const originalPrice = readPrice(product.feature?.initialPrice);
//     const hasDiscount = finalPrice !== null && originalPrice !== null && originalPrice > finalPrice;
//     const discountPercent = hasDiscount
//         ? Math.round(((originalPrice - finalPrice) / originalPrice) * 100)
//         : 0;
//     const color = typeof product.feature?.color === "string" ? product.feature.color : "";
//     const sizes: unknown[] = Array.isArray(product.feature?.size) ? product.feature.size : [];
//     const description = typeof product.feature?.description === "string"
//         ? product.feature.description.trim()
//         : "";

//     return (
//         <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
//             <div className="mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-6 sm:pt-8 lg:px-8">
//                 <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm">
//                     <Link href="/" className="font-medium text-slate-500 transition hover:text-slate-950 dark:text-slate-400 dark:hover:text-white">
//                         Shop
//                     </Link>
//                     <span aria-hidden="true" className="text-slate-300">/</span>
//                     <span className="truncate font-medium text-slate-800 dark:text-slate-200">{product.name}</span>
//                 </nav>

//                 <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(350px,0.9fr)] lg:gap-12">
//                     <section aria-label="Product images" className="min-w-0">
//                         <div className="rounded-3xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
//                             <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-slate-100 p-5 sm:p-10 dark:bg-slate-800">
//                                 {activeImage ? (
//                                     <img
//                                         src={activeImage}
//                                         alt={product.name ?? "Product"}
//                                         className="h-full w-full object-contain transition-transform duration-300 hover:scale-[1.03]"
//                                     />
//                                 ) : (
//                                     <p className="text-sm text-slate-500 dark:text-slate-400">No product image available</p>
//                                 )}
//                                 {discountPercent > 0 && (
//                                     <span className="absolute left-4 top-4 rounded-full bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950">
//                                         {discountPercent}% OFF
//                                     </span>
//                                 )}
//                             </div>

//                             {images.length > 1 && (
//                                 <ul aria-label="Select product image" className="mt-4 flex gap-3 overflow-x-auto px-1 pb-1">
//                                     {images.map((image, index) => (
//                                         <li key={`${image}-${index}`} className="shrink-0">
//                                             <button
//                                                 type="button"
//                                                 onClick={() => setSelectedImage(image)}
//                                                 aria-label={`View product image ${index + 1}`}
//                                                 aria-pressed={activeImage === image}
//                                                 className={`flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border bg-white p-2 transition sm:h-20 sm:w-20 dark:bg-slate-800 ${
//                                                     activeImage === image
//                                                         ? "border-slate-900 ring-2 ring-slate-900 ring-offset-2 dark:border-white dark:ring-white dark:ring-offset-slate-900"
//                                                         : "border-slate-200 hover:border-slate-400 dark:border-slate-700"
//                                                 }`}
//                                             >
//                                                 <img src={image} alt="" className="h-full w-full object-contain" />
//                                             </button>
//                                         </li>
//                                     ))}
//                                 </ul>
//                             )}
//                         </div>
//                     </section>

//                     <section className="min-w-0">
//                         <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
//                             Product details
//                         </p>
//                         <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl dark:text-white">
//                             {product.name}
//                         </h1>

//                         <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
//                             <span className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
//                                 {finalPrice === null ? "Price unavailable" : `₹${formatPrice(finalPrice)}`}
//                             </span>
//                             {hasDiscount && (
//                                 <>
//                                     <span className="text-lg text-slate-400 line-through">₹{formatPrice(originalPrice)}</span>
//                                     <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300">
//                                         Save {discountPercent}%
//                                     </span>
//                                 </>
//                             )}
//                         </div>

//                         {color && (
//                             <div className="mt-6 flex items-center gap-3">
//                                 <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Color</span>
//                                 <span className="text-sm text-slate-600 dark:text-slate-300">{color}</span>
//                                 {color.toLowerCase() !== "multicolor" && (
//                                     <span
//                                         aria-hidden="true"
//                                         className="h-5 w-5 rounded-full border border-slate-300 shadow-sm dark:border-slate-600"
//                                         style={{ backgroundColor: color }}
//                                     />
//                                 )}
//                             </div>
//                         )}

//                         {sizes.length > 0 && (
//                             <div className="mt-6">
//                                 <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Available sizes</h2>
//                                 <ul className="mt-2 flex flex-wrap gap-2">
//                                     {sizes.map((size, index) => (
//                                         <li key={`${String(size)}-${index}`} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm capitalize text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
//                                             {String(size)}
//                                         </li>
//                                     ))}
//                                 </ul>
//                             </div>
//                         )}

//                         {description && (
//                             <div className="mt-7 border-t border-slate-200 pt-6 dark:border-slate-800">
//                                 <h2 className="text-sm font-semibold text-slate-900 dark:text-white">About this item</h2>
//                                 <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600 dark:text-slate-300">
//                                     {description}
//                                 </p>
//                             </div>
//                         )}

//                         <section aria-label="Purchase options" className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
//                             <div className="flex items-center justify-between gap-4">
//                                 <div>
//                                     <p className="text-sm font-semibold text-slate-900 dark:text-white">Quantity</p>
//                                     <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Select how many you need</p>
//                                 </div>
//                                 <div className="flex items-center rounded-xl border border-slate-200 p-1 dark:border-slate-700">
//                                     <button
//                                         type="button"
//                                         onClick={() => setQuantity(current => Math.max(1, current - 1))}
//                                         disabled={quantity <= 1}
//                                         aria-label="Decrease quantity"
//                                         className="h-9 w-9 rounded-lg text-lg transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-slate-800"
//                                     >
//                                         -
//                                     </button>
//                                     <span aria-live="polite" className="min-w-10 text-center text-sm font-semibold">{quantity}</span>
//                                     <button
//                                         type="button"
//                                         onClick={() => setQuantity(current => current + 1)}
//                                         aria-label="Increase quantity"
//                                         className="h-9 w-9 rounded-lg text-lg transition hover:bg-slate-100 dark:hover:bg-slate-800"
//                                     >
//                                         +
//                                     </button>
//                                 </div>
//                             </div>

//                             {finalPrice !== null && quantity > 1 && (
//                                 <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
//                                     <span className="text-slate-500 dark:text-slate-400">Subtotal</span>
//                                     <span className="font-semibold text-slate-900 dark:text-white">₹{formatPrice(finalPrice * quantity)}</span>
//                                 </div>
//                             )}

//                             <button
//                                 type="button"
//                                 onClick={addToCart}
//                                 disabled={isAddingToCart || finalPrice === null}
//                                 className="mt-5 w-full rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 disabled:cursor-not-allowed disabled:opacity-50"
//                             >
//                                 {isAddingToCart ? "Adding to cart..." : "Add to cart"}
//                             </button>

//                             {cartFeedback && (
//                                 <div
//                                     role={cartFeedback.kind === "error" ? "alert" : "status"}
//                                     className={`mt-4 rounded-xl px-4 py-3 text-sm ${
//                                         cartFeedback.kind === "success"
//                                             ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300"
//                                             : "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
//                                     }`}
//                                 >
//                                     {cartFeedback.message}
//                                     {cartFeedback.kind === "success" && (
//                                         <Link href="/cart" className="ml-2 font-semibold underline underline-offset-2">View cart</Link>
//                                     )}
//                                 </div>
//                             )}

//                             <p className="mt-4 border-t border-slate-100 pt-4 text-sm leading-6 text-slate-500 dark:border-slate-800 dark:text-slate-400">
//                                 Delivery options will be available after you choose an address at checkout.
//                             </p>
//                         </section>
//                     </section>
//                 </div>
//             </div>
//         </main>
//     );
// }


'use client'
import { handleCreateCart } from "@/lib/features/cart/cartSlice";
import "../../globals.css"
import { handleGetProductById } from '@/lib/features/product/productSlice';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { useParams } from 'next/navigation';
import React, { useEffect, useState } from 'react'

function page() {
    const [quantity,setQuantity] = useState<number>(1)
    const [selectedImage,setSelectedImage] = useState<string|null>(null)
    const {productId} = useParams<{productId:string}>()
    const dispatch = useAppDispatch()
    const {product,isLoading,error} = useAppSelector(state => state.products)

    useEffect(()=>{
        if (!productId) return
        const fetchProduct = async() =>{
            await dispatch(handleGetProductById(productId))
        }
        fetchProduct()
    },[dispatch,productId])

    const addToCart = async () =>{
        if (!product?._id) return

        const resultAction = await dispatch(handleCreateCart({items:[{product_id:product._id, quantity}]}))
        if (handleCreateCart.fulfilled.match(resultAction)) {
            console.log("Product added to cart");
        }
    }

    const increment = ()=>{
        setQuantity(current => current + 1)
    }
    const decrement = ()=>{
        setQuantity(current => Math.max(1, current - 1))
    }

    if (!product) {
        return (
            <main className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
                <p role={error ? "alert" : "status"} className="rounded-2xl border border-slate-200 bg-white px-6 py-5 text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {error ? String(error) : isLoading ? "Loading product details..." : "Product not found."}
                </p>
            </main>
        )
    }

    const mainImage = product?.feature?.mainImage
    const images: string[] = Array.from(
        new Set(
            [mainImage, ...(Array.isArray(product?.feature?.images) ? product.feature.images : [])]
                .filter((image): image is string => typeof image === "string" && image.trim().length > 0)
        )
    )
    const activeImage = selectedImage && images.includes(selectedImage) ? selectedImage : images[0]
    const price = product?.feature?.finalPrice
    const initialPrice = product?.feature?.initialPrice
    const discount = product?.feature?.discountPrcentage

    return (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_18rem]">
                <section aria-label="Product images" className="rounded-3xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 dark:border-slate-700 dark:bg-slate-900">
                    <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 via-white to-amber-50 p-5 sm:p-8 dark:from-slate-800 dark:via-slate-800 dark:to-slate-700">
                        {activeImage ? (
                            <img
                                src={activeImage}
                                alt={product?.name ?? "Product"}
                                className="h-full w-full object-contain transition-transform duration-300 hover:scale-[1.03]"
                            />
                        ) : (
                            <p className="text-sm text-slate-500 dark:text-slate-400">No product image available</p>
                        )}
                        {images.length > 1 && (
                            <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-slate-600 shadow-sm backdrop-blur dark:bg-slate-900/90 dark:text-slate-300">
                                {images.indexOf(activeImage ?? "") + 1} / {images.length}
                            </span>
                        )}
                    </div>
                    {images.length > 1 && (
                        <ul
                            aria-label="Choose a product image"
                            tabIndex={0}
                            className="mt-4 flex snap-x snap-mandatory flex-nowrap gap-2 overflow-x-auto overscroll-x-contain scroll-smooth pb-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 sm:gap-3"
                        >
                            {images.map((image: string, index: number) => (
                                <li key={`${image}-${index}`} className="w-16 shrink-0 snap-start sm:w-20">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedImage(image)}
                                        aria-label={`View product image ${index + 1}`}
                                        aria-pressed={activeImage === image}
                                        className={`group flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border bg-white p-2 transition dark:bg-slate-800 ${
                                            activeImage === image
                                                ? "border-amber-400 ring-2 ring-amber-200 dark:ring-amber-400/20"
                                                : "border-slate-200 hover:border-slate-400 dark:border-slate-700"
                                        }`}
                                    >
                                        <img src={image} alt="" className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"/>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-700 dark:bg-slate-900">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Product details</p>
                    <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-slate-950 sm:text-3xl dark:text-white">
                        {product?.name}
                    </h1>

                    <div className="mt-6 border-y border-slate-200 py-5 dark:border-slate-700">
                        <div className="flex flex-wrap items-baseline gap-3">
                            <span className="text-3xl font-bold text-slate-950 dark:text-white">₹{price?.toFixed(0)}</span>
                            {initialPrice > price && (
                                <span className="text-base text-slate-400 line-through">₹{initialPrice?.toFixed(0)}</span>
                            )}
                            {discount > 0 && (
                                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-400/15 dark:text-amber-300">
                                    {discount?.toFixed(0)}% off
                                </span>
                            )}
                        </div>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Price shown before checkout</p>
                    </div>

                    <div className="space-y-5 py-5">
                        {product?.feature?.color && (
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Color</span>
                                {product.feature.color.toLowerCase() === "multicolor" ? (
                                    <span className="text-sm text-slate-600 dark:text-slate-300">Multicolor</span>
                                ) : (
                                    <span className="h-6 w-6 rounded-full border border-slate-300 shadow-sm dark:border-slate-600" style={{backgroundColor:product.feature.color}} aria-label={product.feature.color}/>
                                )}
                            </div>
                        )}
                        {product?.feature?.size?.length > 0 && (
                            <div>
                                <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Available sizes</p>
                                <ul className="flex flex-wrap gap-2">
                                    {product.feature.size.map((size:string,index:number)=>(
                                        <li key={`${size}-${index}`} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm capitalize text-slate-700 dark:border-slate-700 dark:text-slate-200">{size}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Delivery and returns</p>
                            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">Free delivery tomorrow · Free returns</p>
                        </div>
                    </div>

                    {product?.feature?.description && (
                        <div className="border-t border-slate-200 pt-5 dark:border-slate-700">
                            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">About this product</h2>
                            <ul className="mt-3 space-y-2 pl-5 text-sm leading-6 text-slate-600 marker:text-amber-500 dark:text-slate-300">
                                {product.feature.description.split('.').filter(Boolean).map((description:string,index:number)=>(
                                    <li key={`${description}-${index}`} className="list-disc">{description.trim()}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </section>

                <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-36 dark:border-slate-700 dark:bg-slate-900">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Your order</p>
                    <p className="mt-3 text-3xl font-bold text-slate-950 dark:text-white">₹{price?.toFixed(0)}</p>
                    <div className="mt-5 space-y-3 rounded-2xl bg-slate-50 p-4 text-sm dark:bg-slate-800">
                        <p className="font-semibold text-emerald-700 dark:text-emerald-400">Free delivery tomorrow</p>
                        <p className="text-slate-600 dark:text-slate-300">Delivery to Delhi 110047</p>
                        <p className="text-slate-500 dark:text-slate-400">Sold by Marketplace · Free returns</p>
                    </div>
                    <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 p-2 dark:border-slate-700">
                        <span className="px-2 text-sm font-medium text-slate-700 dark:text-slate-200">Quantity</span>
                        <div className="flex items-center gap-3">
                            <button type="button" onClick={decrement} disabled={quantity <= 1} aria-label="Decrease quantity" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-lg transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800">−</button>
                            <span aria-live="polite" className="min-w-5 text-center text-sm font-semibold">{quantity}</span>
                            <button type="button" onClick={increment} aria-label="Increase quantity" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-lg transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">+</button>
                        </div>
                    </div>
                    <button type="button" onClick={addToCart} className="mt-4 w-full rounded-xl bg-amber-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500">
                        Add to cart
                    </button>
                </aside>
            </div>
        </main>
    );
}

export default page
