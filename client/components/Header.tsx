import '../app/globals.css'
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import React, { useEffect, useState } from "react";
import { MdOutlineShoppingCart } from "react-icons/md";
import { LuPackage2 } from "react-icons/lu";
import { FaRegUserCircle } from "react-icons/fa";
import { handleCurrentUser } from '@/lib/features/user/userSlice';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { handleGetSearchedProduct } from '@/lib/features/product/productSlice';
import { IoIosSearch } from "react-icons/io";
import { BsChatDots } from "react-icons/bs";
import { handleGetMyCart } from '@/lib/features/cart/cartSlice';


function Header():React.JSX.Element {
    
    const router = useRouter()
    const pathname = usePathname()
    const dispatch = useAppDispatch()
    const {isAuthenticated, user} = useAppSelector(state => state.users)
    const {searchedProducts} = useAppSelector(state => state.products)
    const {cart} = useAppSelector(state => state.carts)
    const cartItemCount = cart?.items?.reduce((total, item) => total + item.quantity, 0) ?? 0
    const [search,setSearch] = useState<string>('')
    useEffect(() => {
    dispatch(handleCurrentUser());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
        dispatch(handleGetMyCart());
    }
  }, [dispatch, isAuthenticated, user]);

  useEffect(()=>{
    const getSearchedProducts = async()=>{
        const query = search.trim()
        if (!query) return;
        await dispatch(handleGetSearchedProduct({q:query}))
    }
    getSearchedProducts()
  },[dispatch,search])

    const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = search.trim();

    if (!query) return;

    router.push(`/product?q=${encodeURIComponent(query)}`);
    setSearch("");
};

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:h-20 sm:flex-nowrap sm:px-6 sm:py-0 lg:px-8">
            <div className="shrink-0">
                <img src="/logo.PNG" alt="Ecommerce App" className="h-10 w-auto max-w-32 object-contain sm:h-12 sm:max-w-40"/>
            </div>
            {
                isAuthenticated && user ? (
                    <div className="order-3 w-full sm:order-none sm:mx-auto sm:w-auto sm:max-w-2xl sm:flex-1">
                        <div className="relative">
                            <form onSubmit={handleSearchSubmit} className="flex h-11 items-center overflow-hidden rounded-full bg-white shadow-sm ring-1 ring-white/20 transition focus-within:ring-2 focus-within:ring-amber-400">
                                <input type="text" aria-label="Search products" className="h-full min-w-0 flex-1 bg-transparent px-5 text-sm text-slate-900 outline-none placeholder:text-slate-400" placeholder="Search products..." value={search} onChange={(e)=> setSearch(e.target.value)}/>
                                <button type="submit" aria-label="Search" className="flex h-full w-12 shrink-0 items-center justify-center bg-amber-400 text-xl text-slate-950 transition-colors hover:bg-amber-300">
                                    <IoIosSearch />
                                </button>
                            </form>
                            {
                                search.trim() !== "" ? (
                                    <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 text-slate-800 shadow-2xl">
                                        <ul className="max-h-80 overflow-y-auto">
                                            {
                                                searchedProducts.map(product => (
                                                    <li key={product._id}>
                                                        <Link href={`/product/${product?._id}`} onClick={()=> setSearch("")} className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-slate-100">
                                                            <img src={product?.image} alt={product?.name} className="h-11 w-11 shrink-0 rounded-lg bg-slate-50 object-contain"/>
                                                            <span className="truncate text-sm font-medium">{product?.name}</span>
                                                        </Link>
                                                    </li>
                                                ))
                                            }
                                        </ul>
                                    </div>
                                ) : null
                            }
                        </div>
                    </div>
                ) : null
            }
            <div className="ml-auto shrink-0 sm:ml-0">
                {
                    isAuthenticated && user ? (
                        <div className="flex items-center gap-1 sm:gap-2">
                            <Link href="/chat" title="Chat Assistant" aria-label="Chat Assistant" className="rounded-full p-2.5 text-xl text-slate-300 transition-colors hover:bg-white/10 hover:text-amber-400">
                                <BsChatDots />
                            </Link>
                            <Link href="/cart" title="Shopping Cart" aria-label={`Shopping Cart, ${cartItemCount} items`} className="relative rounded-full p-2.5 text-xl text-slate-300 transition-colors hover:bg-white/10 hover:text-amber-400">
                                <MdOutlineShoppingCart />
                                {
                                    cartItemCount > 0 ? (
                                        <span key={cartItemCount} aria-hidden="true" className="absolute -right-1 -top-1 flex h-5 min-w-5 animate-in zoom-in-50 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-slate-950 ring-2 ring-slate-900 duration-300">
                                            {cartItemCount > 99 ? "99+" : cartItemCount}
                                        </span>
                                    ) : null
                                }
                            </Link>
                            <div title="Orders" className="rounded-full p-2.5 text-xl text-slate-300 transition-colors hover:bg-white/10 hover:text-amber-400"><LuPackage2 /></div>
                            <div title="Account" className="rounded-full p-2.5 text-xl text-slate-300 transition-colors hover:bg-white/10 hover:text-amber-400"><FaRegUserCircle /></div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link href="/signup" className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${pathname === '/signup' ? 'bg-white/10 text-amber-400' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>Signup</Link>
                            <Link href="/login" className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${pathname === '/login' ? 'bg-amber-300 text-slate-950' : 'bg-amber-400 text-slate-950 hover:bg-amber-300'}`}>Login</Link>
                        </div>
                    )
                }
            </div>
        </div>
        <nav aria-label="Primary navigation" className="border-t border-white/10 bg-black/10">
            <div className="mx-auto flex h-11 max-w-7xl items-center overflow-x-auto px-4 text-sm sm:px-6 lg:px-8">
                {
                    isAuthenticated && user ? (
                        <ul className="flex items-center gap-7">
                            <li><Link href="/" className={`whitespace-nowrap transition-colors ${pathname === '/' ? 'font-semibold text-amber-400' : 'text-slate-300 hover:text-white'}`}>Home</Link></li>
                            <li>
                                <button type="button" className="whitespace-nowrap text-slate-400 hover:text-amber-400 transition-colors font-medium cursor-pointer">Electronics</button>
                            </li>
                            <li>
                                <button type="button" className="whitespace-nowrap text-slate-400 hover:text-amber-400 transition-colors font-medium cursor-pointer">Furniture</button>
                            </li>
                            <li>
                                <button type="button" className="whitespace-nowrap text-slate-400 hover:text-amber-400 transition-colors font-medium cursor-pointer">Clothing</button>
                            </li>
                        </ul>
                    ) : (
                        <span className="text-slate-300">Home</span>
                    )
                }
            </div>
        </nav>
    </header>
  )
}

export default Header