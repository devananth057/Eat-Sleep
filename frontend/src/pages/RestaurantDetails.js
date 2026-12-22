import React, {useEffect,useState} from "react";
import {Link,useParams} from "react-router-dom";
import {getRestaurant} from "../services/restaurantService";
import {getFoodsByRestaurant} from "../services/foodService";
import FoodCard from "../components/FoodCard";
import FoodImage from "../components/FoodImage";
import CartBar from "../components/CartBar";
export default function RestaurantDetails(){
    const {id}=useParams();
    const [restaurant,setRestaurant]=useState(null),[foods,setFoods]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState(null),[category,setCategory]=useState("All"),[search,setSearch]=useState("");
    useEffect(()=>{let active=true;setLoading(true);setError("");setNotice(null);setCategory("All");setSearch("");Promise.all([getRestaurant(id),getFoodsByRestaurant(id)]).then(([r,f])=>{if(active){setRestaurant(r);setFoods(f);}}).catch(err=>{if(active)setError(err.response?.data?.message||"Unable to load menu.");}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[id]);
    if(loading)return <main className="market-page"><p className="loading">Loading menu…</p></main>;
    if(error||!restaurant)return <main className="market-page"><div className="phase4-alert error">{error||"Restaurant not found"}</div><Link to="/restaurants">← Explore restaurants</Link></main>;
    const categories=["All",...new Set(foods.map(f=>f.category))];
    const filtered=foods.filter(f=>(category==="All"||f.category===category)&&`${f.name} ${f.description}`.toLowerCase().includes(search.toLowerCase()));
    return <main className="market-page">
        <Link className="breadcrumb" to="/restaurants">← Explore restaurants</Link>
        <section className="menu-banner"><FoodImage src={restaurant.image} alt={restaurant.name}/><div><span className="food-category">{restaurant.demo?"DEMO KITCHEN":"RESTAURANT"}</span><h1>{restaurant.name}</h1><p>{restaurant.cuisine || restaurant.description}</p><div className="menu-meta"><span>⌖ {restaurant.location}</span>{restaurant.rating!=null&&<span className="rating">★ {restaurant.rating.toFixed(1)}</span>}{restaurant.deliveryMinutes&&<span>◷ {restaurant.deliveryMinutes} min</span>}</div>{restaurant.demo&&<p className="demo-disclosure">Sample restaurant, rating and delivery estimate.</p>}</div><Link to="/cart" className="primary-btn menu-cart">View Cart →</Link></section>
        <div className="catalog-toolbar"><div><h2>Explore the menu</h2><p>{filtered.length} available items</p></div><input className="menu-search" aria-label="Search menu" placeholder="Search this menu" value={search} onChange={e=>setSearch(e.target.value)}/></div>
        <div className="category-filters">{categories.map(c=><button key={c} className={`filter-chip ${category===c?"active":""}`} onClick={()=>setCategory(c)}>{c}</button>)}</div>
        {notice&&<div className={`phase4-alert ${notice.success?"success":"error"}`} role="status">{notice.text}<Link to="/cart" className="notice-cart">View Cart →</Link></div>}
        {filtered.length ? <div className="food-grid">{filtered.map(food=><FoodCard key={food._id} food={food} onNotice={setNotice}/>)}</div>:<section className="phase4-empty"><h3>No matching dishes</h3><p>Try another category.</p></section>}<CartBar/>
    </main>;
}
