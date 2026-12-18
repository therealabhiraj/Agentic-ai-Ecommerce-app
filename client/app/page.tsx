// 'use client'
// import { useAppDispatch, useAppSelector } from '@/lib/hooks';
// import './globals.css'
// import { useEffect } from 'react';
// import { handleGetAllProducts } from '@/lib/features/product/productSlice';
// import Link from 'next/link';

// function page() {
//   const {product,products} = useAppSelector(state => state.products)
//   const dispatch = useAppDispatch()

//     useEffect(()=>{
//       const fetchProducts =async  () =>{
//         await dispatch(handleGetAllProducts({page:1,size:20}))
//       }
//       fetchProducts()
//     },[dispatch])
//   return (
//     <>
//     <div className="m-5">
//       <ul className="flex gap-5 flex-wrap justify-center">
//         {
//           products.map((product)=>{
//             return (
//               <Link href={`/product/${product?._id}`}>
//               <li key={product?._id}>
//                 <div className=" border-2 border-black w-60 h-80 p-3 overflow-hidden ">
//                   <div className="border-2 border-black p-5 h-fit w-fit">
//                   <img src={product?.feature?.mainImage} alt={product?.name} className="w-50 h-50 object-contain"/>
//                   </div>
//                   <div className="truncate">
//                   {product?.name}
//                   </div>
//                   <div className="flex gap-2 items-center">
//                     <p className="text-sm text-red-400">-{(product?.feature?.discountPrcentage).toFixed(1)}%</p>
//                     <p className="text-xl"> ₹{(product?.feature?.finalPrice).toFixed(1)}</p>
//                     <p className="line-through text-gray-500 "> ₹{(product?.feature?.initialPrice).toFixed(1)}</p>
//                   </div>
//                 </div>
//                 </li>
//                 </Link>
//             )
//           })
//         }
//       </ul>
//     </div>
//     </>
//   )
// }

// export default page


'use client'
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import './globals.css'
import { useEffect } from 'react';
import { handleGetAllProducts } from '@/lib/features/product/productSlice';
import Link from 'next/link';

function page() {
  const {products} = useAppSelector(state => state.products)
  const dispatch = useAppDispatch()

    useEffect(()=>{
      const fetchProducts =async  () =>{
        await dispatch(handleGetAllProducts({page:1,size:20}))
      }
      fetchProducts()
    },[dispatch])

  if (!products?.length) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <p className="text-slate-500 text-center">No products found</p>
      </div>
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <ul className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => (
          <li key={product?._id} className="h-full">
            <Link href={`/product/${product?._id}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-slate-600">
              <div className="relative mx-3 mt-3 aspect-square w-auto flex-shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-600 dark:bg-slate-700/50">
                <img
                  src={product?.feature?.mainImage}
                  alt={product?.name}
                  className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                {product?.feature?.discountPrcentage && (
                  <span className="absolute left-2 top-2 z-10 rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-slate-950">
                    -{product.feature.discountPrcentage.toFixed(0)}%
                  </span>
                )}
              </div>
              <div className="p-4 flex flex-col flex-grow">
                <h3 className="line-clamp-2 text-sm font-medium text-slate-900 group-hover:text-amber-600 transition-colors dark:text-slate-100 dark:group-hover:text-amber-400 flex-grow">
                  {product?.name}
                </h3>
                <div className="mt-auto flex items-baseline gap-2">
                  <span className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    ₹{product?.feature?.finalPrice?.toFixed(0)}
                  </span>
                  {product?.feature?.initialPrice && product.feature.initialPrice > product.feature.finalPrice ? (
                    <span className="text-sm line-through text-slate-400 dark:text-slate-500">
                      ₹{product.feature.initialPrice.toFixed(0)}
                    </span>
                  ) : null}
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default page