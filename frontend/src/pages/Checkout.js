import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { createPaymentOrder, verifyPayment } from "../services/paymentService";
import "../styles/Checkout.css";

const loadRazorpayScript = () => new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
});

function Checkout() {
    const { cart, cartLoading, refreshCart } = useCart();
    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const navigate = useNavigate();
    const items = cart?.items || [];

    const handlePayment = async () => {
        setPlacing(true);
        setError("");
        setNotice("");

        try {
            const loaded = await loadRazorpayScript();
            if (!loaded) throw new Error("Unable to load Razorpay checkout. Check your internet connection.");

            const paymentOrder = await createPaymentOrder();
            const options = {
                key: paymentOrder.key,
                amount: paymentOrder.amount,
                currency: paymentOrder.currency,
                name: paymentOrder.businessName || "Eat & Sleep",
                description: "Food order payment",
                order_id: paymentOrder.razorpayOrderId,
                theme: { color: "#e85d2a" },
                handler: async (response) => {
                    try {
                        const result = await verifyPayment(response);
                        await refreshCart().catch(() => {});
                        navigate("/my-orders", {
                            replace: true,
                            state: {
                                successMessage: "Payment successful. Your order has been placed.",
                                newOrderId: result.order?._id
                            }
                        });
                    } catch (verificationError) {
                        setError(verificationError.response?.data?.message ||
                            "Payment was received but verification failed. Please contact support with your Razorpay payment ID: " +
                            (response.razorpay_payment_id || "unavailable"));
                        setPlacing(false);
                    }
                },
                modal: {
                    ondismiss: () => {
                        setNotice("Payment window closed. Your order has not been placed.");
                        setPlacing(false);
                    }
                }
            };

            const razorpay = new window.Razorpay(options);
            razorpay.on("payment.failed", (response) => {
                setError(response.error?.description || "Payment failed. Please try again.");
                setPlacing(false);
            });
            razorpay.open();
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Unable to start payment. Please try again.");
            setPlacing(false);
        }
    };

    if (cartLoading) return <main className="phase4-page"><p className="phase4-loading">Loading checkout...</p></main>;

    if (!items.length) {
        return (
            <main className="phase4-page">
                <section className="phase4-empty">
                    <h2>Your cart is empty</h2>
                    <p>Add items before proceeding to checkout.</p>
                    <Link to="/restaurants" className="phase4-primary-btn">Browse Restaurants</Link>
                </section>
            </main>
        );
    }

    const total = Number(cart.total ?? cart.subtotal ?? 0);

    return (
        <main className="phase4-page">
            <div className="phase4-heading">
                <div><h1>Checkout</h1><p>Confirm your order details.</p></div>
                <Link className="phase4-back-link" to="/cart">← Back to Cart</Link>
            </div>
            {error && <div className="phase4-alert error" role="alert">{error}</div>}
            {notice && <div className="phase4-alert">{notice}</div>}
            <div className="phase4-cart-layout">
                <section className="phase4-panel phase4-checkout-items">
                    <h2>Order Items</h2>
                    {cart.restaurant?.name && <p className="phase4-muted">Restaurant: {cart.restaurant.name}</p>}
                    {items.map(item => (
                        <div className="phase4-checkout-item" key={item.food}>
                            <img src={item.image || "/images/fallback.webp"} alt={item.name}
                                onError={e => { if (!e.currentTarget.src.endsWith("/images/fallback.webp")) e.currentTarget.src = "/images/fallback.webp"; }} />
                            <div><h3>{item.name}</h3><p>Qty: {item.quantity} × ₹{Number(item.price).toFixed(2)}</p></div>
                            <strong>₹{Number(item.itemTotal ?? item.price * item.quantity).toFixed(2)}</strong>
                        </div>
                    ))}
                </section>
                <aside className="phase4-panel phase4-summary">
                    <h2>Payment Summary</h2>
                    <div className="phase4-summary-row"><span>Subtotal</span><strong>₹{Number(cart.subtotal || 0).toFixed(2)}</strong></div>
                    <div className="phase4-summary-row"><span>Delivery</span><strong>₹0.00</strong></div>
                    <div className="phase4-summary-total"><span>Total to pay</span><strong>₹{total.toFixed(2)}</strong></div>
                    <div className="phase4-payment-note">Payment method: Secure online payment via Razorpay</div>
                    <button className="phase4-primary-btn phase4-full-btn"
                        disabled={placing || total <= 0 || items.some(item => item.isAvailable === false)}
                        onClick={handlePayment}>
                        {placing ? "Processing..." : `Pay ₹${total.toFixed(2)} & Place Order`}
                    </button>
                    <p className="phase4-safe-note">Your order is created only after Razorpay confirms the payment.</p>
                </aside>
            </div>
        </main>
    );
}

export default Checkout;
