import React from "react";
import { Link } from "react-router-dom";
import FoodImage from "./FoodImage";
export default function RestaurantCard({restaurant:r}) {
    return <article className="restaurant-card">
        <Link to={`/restaurants/${r._id}`} className="restaurant-image" aria-label={`View ${r.name} menu`}>
            <FoodImage src={r.image} alt={r.name} />
            {r.demo && <span className="demo-tag">Demo</span>}
        </Link>
        <div className="restaurant-info">
            <div className="card-title"><h3><Link to={`/restaurants/${r._id}`}>{r.name}</Link></h3>{r.rating != null && <span className="rating">★ {r.rating.toFixed(1)}</span>}</div>
            <p className="clamp">{r.cuisine || r.description}</p>
            <div className="restaurant-meta"><span>⌖ {r.location}</span>{r.deliveryMinutes && <span>◷ {r.deliveryMinutes} min</span>}</div>
            <Link to={`/restaurants/${r._id}`} className="menu-btn">View menu <span>→</span></Link>
        </div>
    </article>;
}
