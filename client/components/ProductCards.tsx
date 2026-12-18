// "use client";

// import Link from "next/link";

// export interface ChatProduct {
//     id: string;
//     name: string;
//     color?: string | null;
//     price: number;
//     brand?: string;
//     main_image?: string;
// }

// export function ProductCards({ products }: { products: ChatProduct[] }) {
//     if (!products?.length) return null;

//     return (
//         <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
//         {products.map((product) => (
//             <div
//             key={product.id}
//             className="flex flex-col justify-between rounded-xl border bg-white p-3 shadow-sm"
//             >
//             <Link href={`/product/${product.id}`} className="group">
//                 {product.main_image && (
//                 <img
//                     src={product.main_image}
//                     alt={product.name}
//                     className="h-36 w-full rounded-lg object-cover mb-2 group-hover:opacity-90"
//                 />
//                 )}
//                 <p className="text-xs text-gray-500">{product.brand}</p>
//                 <h4 className="text-sm font-medium text-gray-900 line-clamp-2">
//                 {product.name}
//                 </h4>
//             </Link>

//             <div className="mt-2 flex items-center justify-between pt-2 border-t">
//                 <span className="font-semibold text-sm text-gray-900">
//                 ₹{product.price}
//                 </span>
//                 {product.color && (
//                 <span className="text-xs text-gray-500">{product.color}</span>
//                 )}
//             </div>
//             </div>
//         ))}
//         </div>
//     );
// }

"use client";

import Link from "next/link";

export interface ChatProduct {
    id: string;
    name: string;
    color?: string | null;
    price: number;
    brand?: string;
    main_image?: string;
}

interface ProductCardsProps {
    products: ChatProduct[];
    onSelect?: (product: ChatProduct) => void;
    selectLabel?: string;
}

export function ProductCards({
    products,
    onSelect,
    selectLabel = "Select this product",
    }: ProductCardsProps) {
    if (!products?.length) return null;

    return (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {products.map((product) => (
            <div
            key={product.id}
            className="flex flex-col justify-between rounded-xl border bg-white p-3 shadow-sm"
            >
            <Link href={`/product/${product.id}`} className="group">
                {product.main_image && (
                <img
                    src={product.main_image}
                    alt={product.name}
                    className="mb-2 h-36 w-full rounded-lg object-cover group-hover:opacity-90"
                />
                )}
                {product.brand && (
                <p className="text-xs text-gray-500">{product.brand}</p>
                )}
                <h4 className="line-clamp-2 text-sm font-medium text-gray-900">
                {product.name}
                </h4>
            </Link>

            <div className="mt-2 flex items-center justify-between border-t pt-2">
                <span className="text-sm font-semibold text-gray-900">
                ₹{product.price}
                </span>
                {product.color && (
                <span className="text-xs text-gray-500">{product.color}</span>
                )}
            </div>

            {onSelect && (
                <button
                type="button"
                onClick={() => onSelect(product)}
                className="mt-3 rounded-lg bg-black px-4 py-2 text-sm text-white hover:bg-gray-800"
                >
                {selectLabel}
                </button>
            )}
            </div>
        ))}
        </div>
    );
}