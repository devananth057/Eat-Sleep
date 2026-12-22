import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import FoodImage from "./FoodImage";
export default function FoodCard({food, showRestaurant=false, onNotice}) {
    const {cart, addFood, updateQuantity, removeFood} = useCart();
    const [busy, setBusy] = useState(false);
    const quantity = cart?.items?.find(item => String(item.food) === String(food._id))?.quantity || 0;
    const change = async (action) => {
        setBusy(true);
        try { await action(); onNotice?.({ text: `${food.name} • Cart updated`, success:true }); }
        catch (err) { onNotice?.({text:err.response?.data?.message || "Unable to update cart.",success:false}); }
        finally { setBusy(false); }
    };
    return <article className="food-card">
        <div className="food-photo"><FoodImage src={food.image} alt={food.name} />
            {food.vegetarian !== undefined && <span className={`diet-dot ${food.vegetarian ? "veg" : "nonveg"}`} title={food.vegetarian ? "Vegetarian" : "Non-vegetarian"} aria-label={food.vegetarian ? "Vegetarian" : "Non-vegetarian"}>●</span>}
        </div>
        <div className="food-info">
            <span className="food-category">{food.category}</span>
            <h3>{food.name}</h3>
            {showRestaurant && food.restaurant?.name && <Link className="food-restaurant" to={`/restaurants/${food.restaurant._id}`}>{food.restaurant.name}</Link>}
            <p className="clamp food-description">{food.description}</p>
            <div className="food-bottom"><strong>₹{Number(food.price).toLocaleString("en-IN")}</strong>{food.isAvailable === false && <span className="unavailable">Unavailable</span>}</div>
            {quantity ? <div className="quantity-control"><button type="button" disabled={busy} aria-label={`Remove one ${food.name}`} onClick={() => change(() => quantity === 1 ? removeFood(food._id) : updateQuantity(food._id, quantity-1))}>−</button><span>{quantity} in cart</span><button type="button" disabled={busy} aria-label={`Add one ${food.name}`} onClick={() => change(() => updateQuantity(food._id,quantity+1))}>+</button></div> :
                <button type="button" className="add-btn" disabled={busy || food.isAvailable === false} onClick={() => change(() => addFood(food._id,1))}>{busy ? "Adding…" : "Add to cart"} <span>+</span></button>}
        </div>
    </article>;
}
