"use client";

import Link from "next/link";

export interface Address {
    id: string;
    houseNo: string | number;
    streetName: string;
    area: string;
    state: string;
    pin: string | number;
}

export interface ChatProduct {
    id: string;
    name: string;
    main_image?: string | null;
    price?: number | null;
    quantity?: number;
}

export function AddressCards({
    addresses,
    onSelect,
}: {
    addresses: Address[];
    onSelect: (addressId: string) => void;
}) {
    if (!addresses?.length) return <p>No saved addresses found.</p>;

    return (
        <div className="mt-3 grid gap-3">
            {addresses.map((address) => (
                <div key={address.id} className="rounded-xl border bg-white p-4 shadow-sm">
                    <p className="font-medium">
                        {address.houseNo}, {address.streetName}
                    </p>
                    <p className="text-sm text-gray-600">
                        {address.area}, {address.state} {address.pin}
                    </p>
                    <button
                        type="button"
                        onClick={() => onSelect(address.id)}
                        className="mt-3 rounded-lg bg-black px-4 py-2 text-sm text-white"
                    >
                        Deliver here
                    </button>
                </div>
            ))}
        </div>
    );
}

function ProductActionCard({
    product,
    statusText,
}: {
    product: ChatProduct;
    statusText: string;
}) {
    return (
        <div className="mt-3 flex items-center gap-4 rounded-xl border bg-white p-3 shadow-sm">
            <Link href={`/product/${product.id}`} className="shrink-0">
                {product.main_image ? (
                    <img
                        src={product.main_image}
                        alt={product.name}
                        className="h-24 w-24 rounded-lg object-cover"
                    />
                ) : (
                    <div className="h-24 w-24 rounded-lg bg-gray-100" />
                )}
            </Link>

            <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-900">{statusText}</p>
                <Link
                    href={`/product/${product.id}`}
                    className="line-clamp-2 text-sm text-gray-700 hover:underline"
                >
                    {product.name}
                </Link>
                <p className="mt-1 text-sm text-gray-600">
                    {product.quantity != null && <>Quantity: {product.quantity} · </>}
                    {product.price != null && `₹${product.price}`}
                </p>
            </div>
        </div>
    );
}

export function OrderPlacedCard({ product }: { product: ChatProduct }) {
    return <ProductActionCard product={product} statusText="Order placed successfully" />;
}

export function AddedToCartCard({ product }: { product: ChatProduct }) {
    return <ProductActionCard product={product} statusText="Added to cart" />;
}