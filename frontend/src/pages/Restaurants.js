import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getRestaurants } from "../services/restaurantService";
import { getAvailableFoods } from "../services/foodService";
import RestaurantCard from "../components/RestaurantCard";
import FoodCard from "../components/FoodCard";
import FoodImage from "../components/FoodImage";
import CartBar from "../components/CartBar";
import Icon from "../components/Icon";
const cuisines = [["Biryani","biryani"],["South Indian","dosa"],["Pizza","pizza"],["Burgers","burger"],["North Indian","paneer"],["Desserts","brownie"],["Rice","fried-rice"],["Drinks","lassi"]];
export default function Restaurants() {
    const [restaurants,setRestaurants] = useState([]);
    const [foods,setFoods] = useState([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");
    const [notice,setNotice] = useState(null);
    const [params,setParams] = useSearchParams();
    const [sort,setSort] = useState("recommended");
    const [vegOnly,setVegOnly] = useState(false);
    const [limit,setLimit] = useState(8);
    const category = params.get("category") || "All";
    const query = params.get("q") || "";
    const updateQuery = (key,value) => { setLimit(8); setParams(prev => { const next = new URLSearchParams(prev); if(value && value !== "All") next.set(key,value); else next.delete(key); return next; }); };
    useEffect(() => {
        let active = true;
        Promise.all([getRestaurants(),getAvailableFoods()])
            .then(([r,f]) => { if (active) { setRestaurants(r); setFoods(f); } })
            .catch(err => { if(active) setError(err.response?.data?.message || "Unable to load the catalog. Is the backend running?"); })
            .finally(() => { if(active) setLoading(false); });
        return () => { active=false; };
    },[]);
    const match = (text, term) => String(text || "").toLowerCase().includes(term.toLowerCase());
    const filteredFoods = useMemo(() => foods.filter(f =>
        (category === "All" || String(f.category).toLowerCase().includes(category.toLowerCase())) &&
        (!vegOnly || f.vegetarian === true) &&
        (!query || [f.name,f.description,f.category,f.restaurant?.name].some(x=>String(x||"").toLowerCase().includes(query.toLowerCase())))
    ).sort((a,b) => sort === "price-low" ? a.price-b.price : sort === "price-high" ? b.price-a.price : 0), [foods,category,vegOnly,query,sort]);
    const filteredRestaurants = restaurants.filter(r => {
        const matchingFood = filteredFoods.some(f => String(f.restaurant?._id || f.restaurant) === String(r._id));
        return (category === "All" && !vegOnly && (!query || [r.name,r.description,r.cuisine,r.location].some(t=>match(t,query)))) || matchingFood;
    }).sort((a,b)=>sort==="rating" ? (b.rating||0)-(a.rating||0) : sort==="fast" ? (a.deliveryMinutes||Infinity)-(b.deliveryMinutes||Infinity) : 0);
    if (loading) return <main className="market-page"><div className="skeleton hero-skeleton" /><div className="restaurant-grid">{Array.from({length:4},(_,i)=><div className="skeleton card-skeleton" key={i}/>)}</div><p className="loading">Loading your local favourites…</p></main>;
    return <main className="market-page">
        <section className="market-hero">
            <div className="hero-copy"><span className="hero-kicker"><Icon name="pin" /> COIMBATORE FOOD DISCOVERY</span><h1>Find your next<br/> <em>favourite meal.</em></h1><p>Discover local kitchens, explore their menus and order what you're craving.</p>
                <form className="hero-search" onSubmit={e=>{e.preventDefault(); updateQuery("q",new FormData(e.currentTarget).get("q"));}}><Icon name="search"/><input aria-label="Search for food" name="q" key={query} defaultValue={query} placeholder="Try biryani, pizza or dosa…" /><button type="submit">Find food</button></form>
            </div><div className="hero-photo"><FoodImage src="/images/biryani.webp" alt="Chicken biryani, a popular menu dish"/><span className="hero-photo-label">Explore local flavours <span>→</span></span></div>
        </section>
        <section className="category-section"><div className="section-heading"><div><h2>What are you craving?</h2><p>Pick a cuisine to explore</p></div>{category!=="All" && <button className="text-btn" onClick={()=>updateQuery("category","All")}>Clear selection</button>}</div>
            <div className="category-grid">{cuisines.map(([name,img])=><button key={name} className={`category-tile ${category===name?"selected":""}`} onClick={()=>updateQuery("category",category===name?"All":name)} aria-pressed={category===name}><FoodImage src={`/images/${img}.webp`} alt=""/><span>{name}</span></button>)}</div>
        </section>
        {error && <div role="alert" className="phase4-alert error">{error} <button className="text-btn" onClick={()=>window.location.reload()}>Retry</button></div>}
        <div className="catalog-toolbar"><div><h2>{query ? `Results for “${query}”` : category==="All" ? "Explore restaurants" : `${category} restaurants`}</h2><p>{filteredRestaurants.length} restaurants · {filteredFoods.length} menu items</p></div>
            <div className="filters"><label className="filter-chip"><input type="checkbox" checked={vegOnly} onChange={e=>{setVegOnly(e.target.checked);setLimit(8);}}/> Veg only</label><label className="filter-chip"><span>Sort</span><select aria-label="Sort results" value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">Recommended</option><option value="rating">Top rated</option><option value="fast">Fastest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>{(query || category!=="All" || vegOnly) && <button className="filter-chip" onClick={()=>{setParams({});setVegOnly(false);setLimit(8);}}>Reset</button>}</div>
        </div>
        {filteredRestaurants.some(r=>r.demo) && <p className="demo-disclosure">Demo restaurants and their ratings, prices and delivery times are sample data.</p>}
        {filteredRestaurants.length ? <div className="restaurant-grid">{filteredRestaurants.map(r=><RestaurantCard key={r._id} restaurant={r}/>)}</div> : !error && <section className="phase4-empty"><h3>No matching restaurants</h3><p>Try a different dish or search term.</p></section>}
        <section className="dish-section">
            <div className="section-heading"><div><h2>{category === "All" ? "Dishes worth ordering" : `${category} menu items`}</h2><p>Choose a dish and add it straight to your cart.</p></div></div>
            {notice && <div role="status" className={`phase4-alert ${notice.success?"success":"error"}`}>{notice.text} <Link to="/cart" className="notice-cart">View Cart →</Link></div>}
            {filteredFoods.length ? <div className="food-grid">{filteredFoods.slice(0,limit).map(food=><FoodCard key={food._id} food={food} showRestaurant onNotice={setNotice}/>)}</div> : <p className="phase4-muted">No matching food items.</p>}
            {limit<filteredFoods.length && <div className="load-more"><button className="outline-btn" onClick={()=>setLimit(n=>n+8)}>Show more dishes</button></div>}
        </section>
        <CartBar />
    </main>;
}
