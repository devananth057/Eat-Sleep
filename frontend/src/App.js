import React from "react";
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Restaurants from "./pages/Restaurants";
import RestaurantDetails from "./pages/RestaurantDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import OrderDetails from "./pages/OrderDetails";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageRestaurants from "./pages/admin/ManageRestaurants";
import AddRestaurant from "./pages/admin/AddRestaurant";
import ManageFoods from "./pages/admin/ManageFoods";
import AddFood from "./pages/admin/AddFood";
import ManageOrders from "./pages/admin/ManageOrders";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import "./App.css";

function AppRoutes() {
    const location = useLocation();
    const { user } = useAuth();
    const authPage = ["/login", "/register"].includes(location.pathname);
    React.useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
    const customer = page => <ProtectedRoute>{user?.role === "admin" ? <Navigate to="/admin" replace /> : page}</ProtectedRoute>;
    const admin = page => <AdminRoute>{page}</AdminRoute>;
    return <>
        {!authPage && <Navbar />}
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={user ? <Home /> : <Login />} />
            <Route path="/register" element={user ? <Home /> : <Register />} />
            <Route path="/restaurants" element={customer(<Restaurants />)} />
            <Route path="/search" element={customer(<Search />)} />
            <Route path="/restaurants/:id" element={customer(<RestaurantDetails />)} />
            <Route path="/cart" element={customer(<Cart />)} />
            <Route path="/checkout" element={customer(<Checkout />)} />
            <Route path="/my-orders" element={customer(<MyOrders />)} />
            <Route path="/orders/:id" element={customer(<OrderDetails />)} />
            <Route path="/admin" element={admin(<AdminDashboard />)} />
            <Route path="/admin/restaurants" element={admin(<ManageRestaurants />)} />
            <Route path="/admin/restaurants/add" element={admin(<AddRestaurant />)} />
            <Route path="/admin/restaurants/edit/:id" element={admin(<AddRestaurant />)} />
            <Route path="/admin/foods" element={admin(<ManageFoods />)} />
            <Route path="/admin/foods/add/:restaurantId" element={admin(<AddFood />)} />
            <Route path="/admin/foods/edit/:restaurantId/:foodId" element={admin(<AddFood />)} />
            <Route path="/admin/orders" element={admin(<ManageOrders />)} />
            <Route path="*" element={<main className="phase4-page"><section className="phase4-empty"><h1>Page not found</h1><Link className="primary-btn" to="/">Go home</Link></section></main>} />
        </Routes>
        {!authPage && <Footer />}
    </>;
}
export default function App() {
    return <AuthProvider><CartProvider><BrowserRouter><AppRoutes /></BrowserRouter></CartProvider></AuthProvider>;
}
