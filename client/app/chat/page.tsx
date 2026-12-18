// "use client";

// import { Thread } from "@/components/thread.aui";

// export default function ChatPage() {
//   return (
//     <div className="h-[calc(100vh-8rem)] w-full max-w-3xl mx-auto p-4">
//       <Thread />
//     </div>
//   );
// }

// "use client";

// import React, { useEffect, useRef, useState } from "react";
// import { Send, Bot, User, Loader2, RotateCcw } from "lucide-react";
// import { useAppDispatch, useAppSelector } from "@/lib/hooks";
// import { clearChat, handleChat, setSessionId } from "@/lib/features/chat/chatSlice";
// import { ProductCards } from "@/components/ProductCards";

// export default function ChatPage() {
//   const dispatch = useAppDispatch();
//   const { messages, isLoading, status, sessionId, error } = useAppSelector(
//     (state) => state.chats
//   );

//   const [input, setInput] = useState("");
//   const bottomRef = useRef<HTMLDivElement | null>(null);

//   useEffect(() => {
//     if (!sessionId) {
//       dispatch(setSessionId(crypto.randomUUID()));
//     }
//   }, [sessionId, dispatch]);

//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages, isLoading]);

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     const trimmed = input.trim();
//     if (!trimmed || isLoading || !sessionId) return;

//     if (status === "needs_input") {
//       dispatch(
//         handleChat({
//           message: "",
//           session_id: sessionId,
//           resume: trimmed,
//         })
//       );
//     } else {
//       dispatch(
//         handleChat({
//           message: trimmed,
//           session_id: sessionId,
//           resume: null,
//         })
//       );
//     }

//     setInput("");
//   };

//   const handleNewChat = () => {
//     dispatch(clearChat());
//     dispatch(setSessionId(crypto.randomUUID()));
//   };

//   return (
//     <div className="mx-auto flex h-[calc(100vh-5rem)] max-w-3xl flex-col border-x bg-white">
//       {/* Top Bar */}
//       <div className="flex items-center justify-between border-b px-4 py-3">
//         <div className="flex items-center gap-2">
//           <Bot className="h-5 w-5 text-black" />
//           <h1 className="font-semibold text-gray-900">Shopping Assistant</h1>
//         </div>
//         <button
//           type="button"
//           onClick={handleNewChat}
//           className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
//         >
//           <RotateCcw className="h-3.5 w-3.5" />
//           New Chat
//         </button>
//       </div>

//       {/* Messages Area */}
//       <div className="flex-1 space-y-4 overflow-y-auto p-4">
//         {messages.length === 0 && (
//           <div className="flex h-full flex-col items-center justify-center text-center text-gray-500">
//             <Bot className="mb-2 h-10 w-10 text-gray-400" />
//             <p className="text-lg font-medium text-gray-800">
//               How can I help you shop today?
//             </p>
//             <p className="mt-1 text-sm">
//               Ask for products, compare options, or manage your cart.
//             </p>
//           </div>
//         )}

//         {messages.map((msg:any, index:number) => {
//           const isUser = msg.role === "user";

//           return (
//             <div
//               key={index}
//               className={`flex items-start gap-3 ${
//                 isUser ? "justify-end" : "justify-start"
//               }`}
//             >
//               {!isUser && (
//                 <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white">
//                   <Bot className="h-4 w-4" />
//                 </div>
//               )}

//               <div
//                 className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
//                   isUser
//                     ? "bg-gray-900 text-white"
//                     : "bg-gray-100 text-gray-900"
//                 }`}
//               >
//                 <p className="whitespace-pre-wrap">{msg.message}</p>

//                 {!isUser && Array.isArray(msg.data?.products) && (
//                   <ProductCards products={msg.data.products} />
//                 )}
//               </div>

//               {isUser && (
//                 <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-700">
//                   <User className="h-4 w-4" />
//                 </div>
//               )}
//             </div>
//           );
//         })}

//         {isLoading && (
//           <div className="flex items-center gap-3">
//             <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-white">
//               <Bot className="h-4 w-4" />
//             </div>
//             <div className="flex items-center gap-2 rounded-2xl bg-gray-100 px-4 py-2.5 text-sm text-gray-600">
//               <Loader2 className="h-4 w-4 animate-spin" />
//               Thinking...
//             </div>
//           </div>
//         )}

//         {error && (
//           <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
//             {error}
//           </div>
//         )}

//         <div ref={bottomRef} />
//       </div>

//       {/* Input Form */}
//       <form
//         onSubmit={handleSubmit}
//         className="flex items-center gap-2 border-t bg-white p-4"
//       >
//         <input
//           type="text"
//           value={input}
//           onChange={(e) => setInput(e.target.value)}
//           placeholder={
//             status === "needs_input"
//               ? "Reply to confirm or provide details..."
//               : "Ask about products, prices, or your cart..."
//           }
//           className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-gray-900"
//         />
//         <button
//           type="submit"
//           disabled={!input.trim() || isLoading}
//           className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white transition hover:bg-gray-800 disabled:opacity-40"
//         >
//           <Send className="h-4 w-4" />
//         </button>
//       </form>
//     </div>
//   );
// }


// "use client";

// import React, { useEffect, useRef, useState } from "react";
// import { Send, Bot, User, Loader2, RotateCcw } from "lucide-react";
// import { useAppDispatch, useAppSelector } from "@/lib/hooks";
// import {
//   clearChat,
//   handleChat,
//   setSessionId,
// } from "@/lib/features/chat/chatSlice";
// import { ProductCards } from "@/components/ProductCards";
// import {
//   AddressCards,
//   AddedToCartCard,
//   OrderPlacedCard,
//   type Address,
//   type ChatProduct,
// } from "@/components/ChatActionCard";

// type DataRecord = Record<string, unknown>;

// function isRecord(value: unknown): value is DataRecord {
//   return typeof value === "object" && value !== null && !Array.isArray(value);
// }

// function getProductPrice(product: DataRecord): number | undefined {
//   const price = product.price;

//   if (typeof price === "number") return price;
//   if (isRecord(price) && typeof price.final === "number") return price.final;

//   return undefined;
// }

// function toChatProduct(value: unknown): ChatProduct | null {
//   if (!isRecord(value)) return null;

//   const id = value.id ?? value._id;
//   if (id == null) return null;

//   return {
//     id: String(id),
//     name: typeof value.name === "string" ? value.name : "Product",
//     main_image:
//       typeof value.main_image === "string" ? value.main_image : undefined,
//     price: getProductPrice(value),
//     quantity:
//       typeof value.quantity === "number" ? value.quantity : undefined,
//   };
// }

// function findProductList(value: unknown): DataRecord[] {
//   if (Array.isArray(value)) {
//     return value.filter(
//       (item): item is DataRecord =>
//         isRecord(item) && ("name" in item || "id" in item || "_id" in item)
//     );
//   }

//   if (!isRecord(value)) return [];

//   if (Array.isArray(value.products)) {
//     return findProductList(value.products);
//   }

//   if ("data" in value) {
//     return findProductList(value.data);
//   }

//   return [];
// }

// function findAddresses(value: unknown): Address[] {
//   if (!isRecord(value)) return [];

//   if (Array.isArray(value.addresses)) {
//     return value.addresses.filter(
//       (item): item is Address =>
//         isRecord(item) &&
//         item.id != null &&
//         typeof item.streetName === "string"
//     );
//   }

//   if ("data" in value) {
//     return findAddresses(value.data);
//   }

//   return [];
// }

// function findActionProduct(
//   value: unknown
// ): { action: string | null; product: ChatProduct | null } {
//   if (!isRecord(value)) return { action: null, product: null };

//   const action =
//     typeof value.action === "string" ? value.action : null;

//   const directProduct = toChatProduct(value.product);
//   if (directProduct) return { action, product: directProduct };

//   for (const nestedValue of Object.values(value)) {
//     const found = findActionProduct(nestedValue);
//     if (found.product) {
//       return { action: action ?? found.action, product: found.product };
//     }
//   }

//   return { action, product: null };
// }

// export default function ChatPage() {
//   const dispatch = useAppDispatch();
//   const { messages, isLoading, status, sessionId, error } = useAppSelector(
//     (state) => state.chats
//   );

//   const [input, setInput] = useState("");
//   const bottomRef = useRef<HTMLDivElement | null>(null);

//   useEffect(() => {
//     if (!sessionId) {
//       dispatch(setSessionId(crypto.randomUUID()));
//     }
//   }, [sessionId, dispatch]);

//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages, isLoading]);

//   const resumeChat = (resume: unknown) => {
//     if (!sessionId || isLoading) return;

//     dispatch(
//       handleChat({
//         message: "",
//         session_id: sessionId,
//         resume,
//       })
//     );
//   };

//   const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
//     event.preventDefault();

//     const trimmed = input.trim();
//     if (!trimmed || isLoading || !sessionId) return;

//     if (status === "needs_input") {
//       resumeChat(trimmed);
//     } else {
//       dispatch(
//         handleChat({
//           message: trimmed,
//           session_id: sessionId,
//           resume: null,
//         })
//       );
//     }

//     setInput("");
//   };

//   const handleNewChat = () => {
//     dispatch(clearChat());
//     dispatch(setSessionId(crypto.randomUUID()));
//   };

//   return (
//     <div className="mx-auto flex h-[calc(100vh-5rem)] max-w-3xl flex-col border-x bg-white">
//       <div className="flex items-center justify-between border-b px-4 py-3">
//         <div className="flex items-center gap-2">
//           <Bot className="h-5 w-5 text-black" />
//           <h1 className="font-semibold text-gray-900">Shopping Assistant</h1>
//         </div>

//         <button
//           type="button"
//           onClick={handleNewChat}
//           className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
//         >
//           <RotateCcw className="h-3.5 w-3.5" />
//           New Chat
//         </button>
//       </div>

//       <div className="flex-1 space-y-4 overflow-y-auto p-4">
//         {messages.length === 0 && (
//           <div className="flex h-full flex-col items-center justify-center text-center text-gray-500">
//             <Bot className="mb-2 h-10 w-10 text-gray-400" />
//             <p className="text-lg font-medium text-gray-800">
//               How can I help you shop today?
//             </p>
//             <p className="mt-1 text-sm">
//               Ask for products, compare options, or manage your cart.
//             </p>
//           </div>
//         )}

//         {messages.map((msg, index) => {
//           const isUser = msg.role === "user";
//           const data: unknown = msg.data;

//           const addresses = !isUser ? findAddresses(data) : [];
//           const productList = !isUser ? findProductList(data) : [];
//           const actionResult = !isUser
//             ? findActionProduct(data)
//             : { action: null, product: null };

//           const messageText = msg.message.toLowerCase();
//           const action =
//             actionResult.action ??
//             (messageText.includes("order")
//               ? "order_placed"
//               : messageText.includes("cart")
//                 ? "added_to_cart"
//                 : null);

//           return (
//             <div
//               key={index}
//               className={`flex items-start gap-3 ${
//                 isUser ? "justify-end" : "justify-start"
//               }`}
//             >
//               {!isUser && (
//                 <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white">
//                   <Bot className="h-4 w-4" />
//                 </div>
//               )}

//               <div
//                 className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
//                   isUser
//                     ? "bg-gray-900 text-white"
//                     : "bg-gray-100 text-gray-900"
//                 }`}
//               >
//                 <p className="whitespace-pre-wrap">{msg.message}</p>

//                 {!isUser && addresses.length > 0 && (
//                   <AddressCards
//                     addresses={addresses}
//                     onSelect={(addressId:any) => resumeChat(addressId)}
//                   />
//                 )}

//                 {!isUser && productList.length > 0 && (
//                   <ProductCards
//                     products={productList
//                       .map(toChatProduct)
//                       .filter(
//                         (product): product is ChatProduct => product !== null
//                       )
//                       .map((product) => ({
//                         ...product,
//                         main_image: product.main_image ?? undefined,
//                         price: product.price ?? 0,
//                       }))}
//                   />
//                 )}

//                 {!isUser &&
//                   action === "order_placed" &&
//                   actionResult.product && (
//                     <OrderPlacedCard product={actionResult.product} />
//                   )}

//                 {!isUser &&
//                   action === "added_to_cart" &&
//                   actionResult.product && (
//                     <AddedToCartCard product={actionResult.product} />
//                   )}
//               </div>

//               {isUser && (
//                 <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-700">
//                   <User className="h-4 w-4" />
//                 </div>
//               )}
//             </div>
//           );
//         })}

//         {isLoading && (
//           <div className="flex items-center gap-3">
//             <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-white">
//               <Bot className="h-4 w-4" />
//             </div>
//             <div className="flex items-center gap-2 rounded-2xl bg-gray-100 px-4 py-2.5 text-sm text-gray-600">
//               <Loader2 className="h-4 w-4 animate-spin" />
//               Thinking...
//             </div>
//           </div>
//         )}

//         {error && (
//           <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
//             {error}
//           </div>
//         )}

//         <div ref={bottomRef} />
//       </div>

//       <form
//         onSubmit={handleSubmit}
//         className="flex items-center gap-2 border-t bg-white p-4"
//       >
//         <input
//           type="text"
//           value={input}
//           onChange={(event) => setInput(event.target.value)}
//           placeholder={
//             status === "needs_input"
//               ? "Reply to confirm or provide details..."
//               : "Ask about products, prices, or your cart..."
//           }
//           className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-gray-900"
//         />
//         <button
//           type="submit"
//           disabled={!input.trim() || isLoading}
//           className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white transition hover:bg-gray-800 disabled:opacity-40"
//         >
//           <Send className="h-4 w-4" />
//         </button>
//       </form>
//     </div>
//   );
// }


"use client";

import React, { useEffect, useRef, useState } from "react";
import { Send, Bot, User, Loader2, RotateCcw } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import {
  clearChat,
  handleChat,
  setSessionId,
} from "@/lib/features/chat/chatSlice";
import {
  ProductCards,
  type ChatProduct as ProductCardProduct,
} from "@/components/ProductCards";
import {
  AddressCards,
  AddedToCartCard,
  OrderPlacedCard,
  type Address,
  type ChatProduct as ActionCardProduct,
} from "@/components/ChatActionCard";

type DataRecord = Record<string, unknown>;

function isRecord(value: unknown): value is DataRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getProductPrice(product: DataRecord): number | undefined {
  const price = product.price;

  if (typeof price === "number") return price;
  if (isRecord(price) && typeof price.final === "number") {
    return price.final;
  }

  return undefined;
}

function toProductCardProduct(value: unknown): ProductCardProduct | null {
  if (!isRecord(value)) return null;

  const id = value.id ?? value._id;
  if (id == null) return null;

  return {
    id: String(id),
    name: typeof value.name === "string" ? value.name : "Product",
    color:
      typeof value.color === "string" || value.color === null
        ? value.color
        : undefined,
    brand: typeof value.brand === "string" ? value.brand : undefined,
    main_image:
      typeof value.main_image === "string" ? value.main_image : undefined,
    price: getProductPrice(value) ?? 0,
  };
}

function toActionCardProduct(value: unknown): ActionCardProduct | null {
  if (!isRecord(value)) return null;

  const id = value.id ?? value._id;
  if (id == null) return null;

  return {
    id: String(id),
    name: typeof value.name === "string" ? value.name : "Product",
    main_image:
      typeof value.main_image === "string" ? value.main_image : null,
    price: getProductPrice(value),
    quantity:
      typeof value.quantity === "number" ? value.quantity : undefined,
  };
}

function findProductList(value: unknown): DataRecord[] {
  if (Array.isArray(value)) {
    return value.filter(
      (item): item is DataRecord =>
        isRecord(item) && ("name" in item || "id" in item || "_id" in item)
    );
  }

  if (!isRecord(value)) return [];

  if (Array.isArray(value.products)) {
    return findProductList(value.products);
  }

  if ("data" in value) {
    return findProductList(value.data);
  }

  return [];
}

function findAddresses(value: unknown): Address[] {
  if (!isRecord(value)) return [];

  if (Array.isArray(value.addresses)) {
    return value.addresses.filter(
      (item): item is Address =>
        isRecord(item) &&
        item.id != null &&
        typeof item.streetName === "string"
    );
  }

  if ("data" in value) {
    return findAddresses(value.data);
  }

  return [];
}

function findActionProduct(
  value: unknown
): { action: string | null; product: ActionCardProduct | null } {
  if (!isRecord(value)) {
    return { action: null, product: null };
  }

  const action = typeof value.action === "string" ? value.action : null;
  const directProduct = toActionCardProduct(value.product);

  if (directProduct) {
    return { action, product: directProduct };
  }

  for (const nestedValue of Object.values(value)) {
    const found = findActionProduct(nestedValue);

    if (found.product) {
      return {
        action: action ?? found.action,
        product: found.product,
      };
    }
  }

  return { action, product: null };
}

export default function ChatPage() {
  const dispatch = useAppDispatch();
  const { messages, isLoading, status, sessionId, error } = useAppSelector(
    (state) => state.chats
  );

  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sessionId) {
      dispatch(setSessionId(crypto.randomUUID()));
    }
  }, [sessionId, dispatch]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const resumeChat = (resume: unknown) => {
    if (!sessionId || isLoading) return;

    dispatch(
      handleChat({
        message: "",
        session_id: sessionId,
        resume,
      })
    );
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = input.trim();
    if (!trimmed || isLoading || !sessionId) return;

    if (status === "needs_input") {
      resumeChat(trimmed);
    } else {
      dispatch(
        handleChat({
          message: trimmed,
          session_id: sessionId,
          resume: null,
        })
      );
    }

    setInput("");
  };

  const handleNewChat = () => {
    dispatch(clearChat());
    dispatch(setSessionId(crypto.randomUUID()));
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-5rem)] max-w-3xl flex-col border-x bg-white">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-black" />
          <h1 className="font-semibold text-gray-900">Shopping Assistant</h1>
        </div>

        <button
          type="button"
          onClick={handleNewChat}
          className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Chat
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center text-gray-500">
            <Bot className="mb-2 h-10 w-10 text-gray-400" />
            <p className="text-lg font-medium text-gray-800">
              How can I help you shop today?
            </p>
            <p className="mt-1 text-sm">
              Ask for products, compare options, or manage your cart.
            </p>
          </div>
        )}

        {messages.map((msg, index) => {
          const isUser = msg.role === "user";
          const data: unknown = msg.data;

          const checkoutUrl =
            !isUser &&
            isRecord(data) &&
            typeof data.checkout_url === "string"
              ? data.checkout_url
              : null;

          const addresses = !isUser ? findAddresses(data) : [];
          const productList = !isUser ? findProductList(data) : [];
          const actionResult = !isUser
            ? findActionProduct(data)
            : { action: null, product: null };

          const messageText = msg.message.toLowerCase();
          const isProductSelection =
            !isUser &&
            productList.length > 0 &&
            (messageText.includes("which product") ||
              messageText.includes("select a product") ||
              messageText.includes("choose a product"));

          const selectLabel = messageText.includes("order")
            ? "Order this"
            : "Add this to cart";

          return (
            <div
              key={index}
              className={`flex items-start gap-3 ${
                isUser ? "justify-end" : "justify-start"
              }`}
            >
              {!isUser && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  isUser
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-900"
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.message}</p>
                                {!isUser &&
                  actionResult.action === "payment_required" &&
                  checkoutUrl && (
                    <a
                      href={checkoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-block rounded-lg bg-black px-4 py-2 text-sm text-white hover:bg-gray-800"
                    >
                      Complete payment
                    </a>
                  )}

                {!isUser && addresses.length > 0 && (
                  <AddressCards
                    addresses={addresses}
                    onSelect={(addressId) => resumeChat(addressId)}
                  />
                )}

                {!isUser && productList.length > 0 && (
                  <ProductCards
                    products={productList
                      .map(toProductCardProduct)
                      .filter(
                        (product): product is ProductCardProduct =>
                          product !== null
                      )}
                    selectLabel={selectLabel}
                    onSelect={
                      isProductSelection
                        ? (product) => resumeChat(product.id)
                        : undefined
                    }
                  />
                )}

                {!isUser &&
                  actionResult.action === "order_placed" &&
                  actionResult.product && (
                    <OrderPlacedCard product={actionResult.product} />
                  )}

                {!isUser &&
                  actionResult.action === "added_to_cart" &&
                  actionResult.product && (
                    <AddedToCartCard product={actionResult.product} />
                  )}
              </div>

              {isUser && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-700">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-white">
              <Bot className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-gray-100 px-4 py-2.5 text-sm text-gray-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              Thinking...
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t bg-white p-4"
      >
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={
            status === "needs_input"
              ? "Reply to confirm or provide details..."
              : "Ask about products, prices, or your cart..."
          }
          className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-gray-900"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white transition hover:bg-gray-800 disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}