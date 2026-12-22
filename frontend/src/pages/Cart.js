import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/Cart.css";

function Cart() {
    const { cart, cartLoading, updateQuantity, removeFood, clear } = useCart();
    const [busyId, setBusyId] = useState("");
    
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const items = cart?.items || [];

    const runAction = async (id, action) => {
        setBusyId(id);
        setError("");

        try {
            await action();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update your cart.");
        } finally {
            setBusyId("");
        }
    };

    if (cartLoading) return <div className="phase4-page"><p className="phase4-loading">Loading your cart...</p></div>;

    return (
        <main className="phase4-page">
            <div className="phase4-heading">
                <div>
                    <h1>Your Cart</h1>
                    <p>Review your items before placing your order.</p>
                </div>
                <Link className="phase4-back-link" to="/restaurants">Continue Shopping</Link>
            </div>


            {error && <div className="phase4-alert error">{error}</div>}

            {items.length === 0 ? (
                <section className="phase4-empty">
                    <div className="phase4-empty-icon">🛒</div>
                    <h2>Your cart is empty</h2>
                    <p>Add something delicious from your favourite restaurant.</p>
                    <Link to="/restaurants" className="phase4-primary-btn">Explore Restaurants</Link>
                </section>
            ) : (
                <div className="phase4-cart-layout">
                    <section className="phase4-panel phase4-cart-items">
                        {cart.restaurant?.name && <div className="phase4-restaurant-name">Order from {cart.restaurant.name}</div>}
                        {items.map((item) => (
                            <article className="phase4-cart-item" key={item.food}>
                                <img src={item.image || "/images/fallback.webp"} alt={item.name}
                                    onError={(e) => { if (!e.currentTarget.src.endsWith("/images/fallback.webp")) e.currentTarget.src = "/images/fallback.webp"; }} />
                                <div className="phase4-item-info">
                                    <h3>{item.name}</h3>
                                    <p>₹{Number(item.price).toFixed(2)} each</p>
                                    {item.isAvailable === false && <span className="phase4-unavailable">Currently unavailable</span>}
                                </div>
                                <div className="phase4-item-actions">
                                    <div className="phase4-quantity">
                                        <button disabled={Boolean(busyId) || item.quantity <= 1 || item.isAvailable === false}
                                            onClick={() => runAction(item.food, () => updateQuantity(item.food, item.quantity - 1))}>−</button>
                                        <span>{item.quantity}</span>
                                        <button disabled={Boolean(busyId) || item.isAvailable === false}
                                            onClick={() => runAction(item.food, () => updateQuantity(item.food, item.quantity + 1))}>+</button>
                                    </div>
                                    <strong>₹{Number(item.itemTotal ?? item.price * item.quantity).toFixed(2)}</strong>
                                    <button className="phase4-remove" disabled={Boolean(busyId)}
                                        onClick={() => runAction(item.food, () => removeFood(item.food))}>Remove</button>
                                </div>
                            </article>
                        ))}
                        <button className="phase4-text-btn" disabled={Boolean(busyId)} onClick={() => { if(window.confirm("Remove all items from your cart?")) runAction("clear", clear); }}>Clear cart</button>
                    </section>

                    <aside className="phase4-panel phase4-summary">
                        <h2>Order Summary</h2>
                        <div className="phase4-summary-row"><span>Subtotal</span><strong>₹{Number(cart.subtotal || 0).toFixed(2)}</strong></div>
                        <div className="phase4-summary-row"><span>Delivery</span><strong>₹0.00</strong></div>
                        <div className="phase4-summary-total"><span>Total</span><strong>₹{Number(cart.total ?? cart.subtotal ?? 0).toFixed(2)}</strong></div>
                        <button className="phase4-primary-btn phase4-full-btn"
                            disabled={items.some(item => item.isAvailable === false)}
                            onClick={() => navigate("/checkout")}>Proceed to Checkout</button>
                        <p className="phase4-safe-note">Your order total is calculated using the latest menu prices.</p>
                    </aside>
                </div>
            )}
        </main>
    );
}

export default Cart;
