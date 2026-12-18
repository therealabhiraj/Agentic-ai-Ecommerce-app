import { configureStore } from "@reduxjs/toolkit";
import AddressReducer from './features/address/addressSlice'
import CartReducer from './features/cart/cartSlice'
import OrderReducer from './features/order/orderSlice'
import ProductReducer from './features/product/productSlice'
import UserReducer from './features/user/userSlice'
import ChatReducer from './features/chat/chatSlice'
export const makeStore = () =>{
    return configureStore({
        reducer:{
            addresses:AddressReducer,
            carts:CartReducer,
            orders:OrderReducer,
            products:ProductReducer,
            users:UserReducer,
            chats:ChatReducer
        }
    })
}

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']