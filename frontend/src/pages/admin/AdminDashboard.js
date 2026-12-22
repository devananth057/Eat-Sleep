import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {useAuth} from "../../context/AuthContext";
import {getAllOrders} from "../../services/orderService";
import {getAllRestaurants} from "../../services/restaurantService";
import "../../styles/Admin.css";
export default function AdminDashboard(){
    const {user}=useAuth();const [stats,setStats]=useState(null),[error,setError]=useState("");
    useEffect(()=>{let active=true;Promise.all([getAllRestaurants(),getAllOrders()]).then(([restaurants,data])=>{if(active){const orders=data.orders||[];setStats({restaurants:restaurants.length,orders:orders.length,active:orders.filter(o=>!["Completed","Cancelled"].includes(o.status)).length,cancelled:orders.filter(o=>o.status==="Cancelled").length});}}).catch(err=>{if(active)setError(err.response?.data?.message||"Unable to load dashboard counts.");});return()=>{active=false;};},[]);
    return <main className="admin-container"><div className="admin-header"><div><span className="food-category">ADMIN WORKSPACE</span><h1>Welcome, {user.name}</h1><p>Manage your catalog and customer orders.</p></div></div>{error&&<div className="error">{error}</div>}<div className="admin-metrics">{[["Restaurants","restaurants"],["All orders","orders"],["Active orders","active"],["Cancelled orders","cancelled"]].map(([name,key])=><div className="metric-card" key={key}><span>{name}</span><strong>{stats?stats[key]:"—"}</strong></div>)}</div><h2 className="admin-section-title">Manage your business</h2><div className="admin-options">{[["Restaurants","Add, edit and manage restaurant listings.","/admin/restaurants","▦"],["Menu & food items","Manage dishes, prices and availability.","/admin/foods","✦"],["Customer orders","Track New, Preparing, Ready and cancelled orders.","/admin/orders","▤"]].map(([title,desc,to,icon])=><Link className="admin-card" to={to} key={to}><span className="admin-card-icon">{icon}</span><h2>{title}</h2><p>{desc}</p><span>Manage →</span></Link>)}</div></main>;
}
