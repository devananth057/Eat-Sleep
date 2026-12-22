import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
export default function CartBar() {
    const {cart} = useCart();
    const count = (cart?.items || []).reduce((sum, item) => sum + item.quantity, 0);
    if (!count) return null;
    return <aside className="cart-dock"><div><strong>{count} {count === 1 ? "item" : "items"} in cart</strong><span>₹{Number(cart.total || 0).toFixed(2)} · {cart.restaurant?.name || "Your order"}</span></div><Link to="/cart" className="cart-dock-button">View Cart <span>→</span></Link></aside>;
}
