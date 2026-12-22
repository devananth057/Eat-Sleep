
import React, { useEffect, useState } from "react";

import {
    useNavigate,
    useParams
} from "react-router-dom";

import {
    getAllRestaurants
} from "../../services/restaurantService";

import {
    addFood,
    getAdminFoods,
    updateFood
} from "../../services/foodService";

import "../../styles/Admin.css";

function AddFood() {

    const navigate = useNavigate();

    const { restaurantId, foodId } = useParams();

    const isEditing = Boolean(foodId);

    const [restaurants, setRestaurants] = useState([]);

    const [formData, setFormData] = useState({
        restaurant: restaurantId || "",
        name: "",
        description: "",
        price: "",
        image: "",
        category: "",
        isAvailable: true,
        vegetarian: undefined
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {

        const fetchData = async () => {

            try {

                const restaurantData = await getAllRestaurants();

                setRestaurants(restaurantData);

                if (isEditing) {

                    const foods = await getAdminFoods(restaurantId);

                    const food = foods.find(
                        (item) => item._id === foodId
                    );

                    if (!food) {
                        throw new Error("Food item not found");
                    }

                    setFormData({
                        restaurant: food.restaurant,
                        name: food.name,
                        description: food.description,
                        price: food.price,
                        image: food.image,
                        category: food.category,
                        isAvailable: food.isAvailable,
                        vegetarian: food.vegetarian
                    });

                }

            } catch (err) {

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to load data"
                );

            }

        };

        fetchData();

    }, [restaurantId, foodId, isEditing]);

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            const data = {
                ...formData,
                price: Number(formData.price)
            };

            if (isEditing) {

                await updateFood(foodId, data);

            } else {

                await addFood(data);

            }

            navigate("/admin/foods");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to save food"
            );

        } finally {

            setLoading(false);

        }

    };

    return (

        <div className="admin-container">

            <div className="form-container">

                <h1>
                    {isEditing ? "Edit Food Item" : "Add Food Item"}
                </h1>

                {error && <p className="error">{error}</p>}

                <form onSubmit={handleSubmit}>

                    <label>Select Restaurant</label>

                    <select
                        name="restaurant"
                        value={formData.restaurant}
                        onChange={handleChange}
                        required
                        disabled={isEditing}
                    >

                        <option value="">Select Restaurant</option>

                        {restaurants.map((restaurant) => (

                            <option
                                key={restaurant._id}
                                value={restaurant._id}
                            >
                                {restaurant.name}
                            </option>

                        ))}

                    </select>

                    <label>Food Name</label>

                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter food name"
                        required
                    />

                    <label>Description</label>

                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Enter food description"
                        required
                    />

                    <label>Price (₹)</label>

                    <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        min="0"
                        step="0.01"
                        required
                    />

                    <label>Category</label>

                    <input
                        type="text"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        placeholder="Burger, Pizza, Drinks..."
                        required
                    />

                    <label>Food image URL or /images/ file</label>

                    <input
                        type="text"
                        name="image"
                        value={formData.image}
                        onChange={handleChange}
                        placeholder="https://example.com/food.jpg"
                        required
                    />

                    <label>Dietary type</label>
                    <select value={formData.vegetarian === undefined ? "" : String(formData.vegetarian)}
                        onChange={e=>setFormData({...formData, vegetarian:e.target.value===""?undefined:e.target.value==="true"})}>
                        <option value="">Not specified</option><option value="true">Vegetarian</option><option value="false">Non-vegetarian</option>
                    </select>
                    <label className="status-label">

                        <input
                            type="checkbox"
                            checked={formData.isAvailable}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    isAvailable: e.target.checked
                                })
                            }
                        />

                        Food Available

                    </label>

                    {formData.image && (

                        <div className="image-preview">

                            <p>Image Preview</p>

                            <img
                                src={formData.image}
                                alt="Food Preview"
                                onError={(e) => {
                                    if (!e.currentTarget.src.endsWith("/images/fallback.webp")) e.currentTarget.src = "/images/fallback.webp";
                                }}
                            />

                        </div>

                    )}

                    <button type="submit" disabled={loading}>

                        {loading
                            ? "Saving..."
                            : isEditing
                                ? "Update Food"
                                : "Add Food"}

                    </button>

                </form>

            </div>

        </div>

    );

}

export default AddFood;
