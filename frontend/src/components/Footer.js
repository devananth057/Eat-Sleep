import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Footer() {
    const {user} = useAuth();
    return <footer className="site-footer"><span><strong>eat&amp;sleep.</strong> &nbsp; Good food, good days.</span><div>{user?.role === "admin" ? <Link to="/admin">Dashboard</Link> : <><Link to="/restaurants">Explore</Link><Link to="/my-orders">Orders</Link><Link to="/cart">Cart</Link></>}<span>© {new Date().getFullYear()} Eat &amp; Sleep</span></div></footer>;
}
