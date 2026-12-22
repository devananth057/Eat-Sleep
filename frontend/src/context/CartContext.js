import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import {
    getCart as fetchCart,
    addToCart as addItem,
    updateCartQuantity as updateItem,
    removeFromCart as removeItem,
    clearCart as clearItems
} from "../services/cartService";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    const { user } = useAuth();
    const [cart, setCart] = useState({ items: [], subtotal: 0, total: 0 });
    const [cartLoading, setCartLoading] = useState(false);

    const refreshCart = useCallback(async () => {
        if (!user || user.role === "admin") {
            setCart({ items: [], subtotal: 0, total: 0 });
            return;
        }
        setCartLoading(true);
        try {
            const data = await fetchCart();
            setCart(data || { items: [], subtotal: 0, total: 0 });
        } finally {
            setCartLoading(false);
        }
    }, [user]);

    useEffect(() => {
        refreshCart().catch(() => {
            setCart({ items: [], subtotal: 0, total: 0 });
        });
    }, [refreshCart]);

    const addFood = async (foodId, quantity = 1) => {
        const result = await addItem(foodId, quantity);
        if (result.cart) setCart(result.cart);
        else await refreshCart();
        return result;
    };

    const updateQuantity = async (foodId, quantity) => {
        const result = await updateItem(foodId, quantity);
        if (result.cart) setCart(result.cart);
        else await refreshCart();
        return result;
    };

    const removeFood = async (foodId) => {
        const result = await removeItem(foodId);
        setCart(result.cart || { items: [], subtotal: 0, total: 0 });
        return result;
    };

    const clear = async () => {
        const result = await clearItems();
        setCart(result.cart || { items: [], subtotal: 0, total: 0 });
        return result;
    };

    return (
        <CartContext.Provider value={{
            cart,
            cartLoading,
            refreshCart,
            addFood,
            updateQuantity,
            removeFood,
            clear
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const value = useContext(CartContext);
    if (!value) throw new Error("useCart must be used inside CartProvider");
    return value;
};
