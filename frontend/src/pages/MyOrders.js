import React,{useEffect,useState,useCallback} from "react";
import {Link,useLocation} from "react-router-dom";
import {getMyOrders} from "../services/orderService";
import CancelOrderButton,{displayStatus,OrderSteps,RefundInfo} from "../components/OrderActions";
export default function MyOrders(){
    const [orders,setOrders]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState("");
    const location=useLocation();
    const load=useCallback(async()=>{setLoading(true);setError("");try{const data=await getMyOrders();setOrders(data.orders||[]);}catch(err){setError(err.response?.data?.message||"Unable to load orders.");}finally{setLoading(false);}},[]);
    useEffect(()=>{load();},[load]);
    function update(order){setOrders(current=>current.map(old=>old._id===order._id?order:old));setError("");}
    return <main className="phase4-page"><div className="phase4-heading"><div><h1>My Orders</h1><p>Track your current orders and view your order history.</p></div><div className="order-actions"><button className="outline-btn" onClick={load} disabled={loading}>Refresh</button><Link className="phase4-back-link" to="/restaurants">Continue ordering →</Link></div></div>
        {(notice||location.state?.successMessage)&&<div role="status" className="phase4-alert success">{notice||location.state.successMessage}</div>}{error&&<div role="alert" className="phase4-alert error">{error}</div>}
        {loading?<p className="phase4-loading">Loading orders…</p>:orders.length===0?<section className="phase4-empty"><h2>No orders yet</h2><p>Your placed orders will appear here.</p><Link to="/restaurants" className="primary-btn">Explore restaurants</Link></section>:<div className="phase4-orders-list">{orders.map(order=><article className="phase4-panel phase4-order-card" key={order._id}><div className="phase4-order-top"><div><h3>{order.restaurant?.name||"Restaurant"}</h3><p className="phase4-muted">#{order._id.slice(-8).toUpperCase()}</p></div><span className={`phase4-status status-${displayStatus(order.status).toLowerCase()}`}>{displayStatus(order.status)}</span></div><div className="phase4-order-meta"><span>{new Date(order.createdAt).toLocaleString()}</span><span>{order.payment?.status||"Payment pending"}</span><strong>₹{Number(order.total).toFixed(2)}</strong></div><OrderSteps status={order.status}/><div className="phase4-order-preview">{(order.items||[]).map((item,i)=><span key={i}>{item.name} × {item.quantity}</span>)}</div><RefundInfo order={order} onUpdate={update} onError={setError}/><div className="order-actions"><Link className="phase4-outline-btn" to={`/orders/${order._id}`}>View details →</Link><CancelOrderButton order={order} onUpdate={update} onError={setError} onSuccess={setNotice}/></div></article>)}</div>}
    </main>;
}
