import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import Brand from "./Brand";
import Icon from "./Icon";

export default function Navbar() {
    const {user, logout} = useAuth();
    const {cart} = useCart();
    const [search, setSearch] = useState("");
    const navigate = useNavigate();
    const count = (cart?.items || []).reduce((n, i) => n + i.quantity, 0);
    function submit(e) { e.preventDefault(); navigate(`/search?q=${encodeURIComponent(search.trim())}`); }
    return <header className="site-header">
        <nav className="navbar" aria-label="Main navigation">
            <div className="nav-brand-group"><Brand /><span className="nav-location"><Icon name="pin" /><span><small>Explore around</small>Coimbatore</span></span></div>
            {user && user.role !== "admin" && <form className="nav-search" onSubmit={submit}><Icon name="search" /><input aria-label="Search restaurants and dishes" placeholder="Search dishes or restaurants" value={search} onChange={e => setSearch(e.target.value)} /><button type="submit" aria-label="Submit search">→</button></form>}
            <div className="nav-links">
                {user?.role === "admin" ? <>
                    <NavLink to="/admin" end>Dashboard</NavLink><NavLink to="/admin/restaurants">Restaurants</NavLink><NavLink to="/admin/foods">Foods</NavLink><NavLink to="/admin/orders">Orders</NavLink>
                </> : user ? <>
                    <NavLink to="/restaurants"><Icon name="grid" /> Explore</NavLink>
                    <NavLink to="/my-orders"><Icon name="order" /> Orders</NavLink>
                    <NavLink to="/cart" className="nav-cart"><Icon name="cart" /> View Cart <span className="cart-count">{count}</span></NavLink>
                </> : <NavLink to="/login">Sign in</NavLink>}
                {user && <div className="nav-account"><span className="avatar" aria-hidden="true">{user.name?.[0]?.toUpperCase() || "U"}</span><span className="account-info">{user.name?.split(" ")[0] || "Account"}<button className="logout-link" onClick={() => { logout(); navigate("/login", {replace:true}); }}>Log out</button></span></div>}
            </div>
        </nav>
    </header>;
}
