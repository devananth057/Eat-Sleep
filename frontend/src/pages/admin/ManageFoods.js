
import React, { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
    getAllRestaurants
} from "../../services/restaurantService";

import {
    getAdminFoods,
    deleteFood,
    updateFood
} from "../../services/foodService";

import "../../styles/Admin.css";
import FoodImage from "../../components/FoodImage";

function ManageFoods() {

    const [restaurants, setRestaurants] = useState([]);
    const [selectedRestaurant, setSelectedRestaurant] = useState("");

    const [foods, setFoods] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchRestaurants = async () => {

            try {

                const data = await getAllRestaurants();

                setRestaurants(data);

                if (data.length > 0) {
                    setSelectedRestaurant(data[0]._id);
                }

            } catch (err) {

                setError("Unable to load restaurants");

            }

        };

        fetchRestaurants();

    }, []);

    useEffect(() => {

        if (!selectedRestaurant) return;

        const fetchFoods = async () => {

            try {

                const data = await getAdminFoods(selectedRestaurant);

                setFoods(data);

            } catch (err) {

                setError(
                    err.response?.data?.message ||
                    "Unable to load foods"
                );

            }

        };

        fetchFoods();

    }, [selectedRestaurant]);

    const handleDelete = async (id) => {

        if (!window.confirm("Delete this food item?")) {
            return;
        }

        try {

            await deleteFood(id);

            setFoods((previous) =>
                previous.filter((food) => food._id !== id)
            );

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to delete food"
            );

        }

    };

    const toggleAvailability = async (food) => {

        try {

            const response = await updateFood(food._id, {
                isAvailable: !food.isAvailable
            });

            setFoods((previous) =>
                previous.map((item) =>
                    item._id === food._id
                        ? response.food
                        : item
                )
            );

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to update availability"
            );

        }

    };

    return (

        <div className="admin-container">

            <div className="management-heading">

                <h1>Manage Foods</h1>

            </div>

            {error && <p className="error">{error}</p>}

            <div className="restaurant-selector">

                <label>Select Restaurant</label>

                <select
                    value={selectedRestaurant}
                    onChange={(e) =>
                        setSelectedRestaurant(e.target.value)
                    }
                >

                    {restaurants.map((restaurant) => (

                        <option
                            key={restaurant._id}
                            value={restaurant._id}
                        >
                            {restaurant.name}
                        </option>

                    ))}

                </select>

                {selectedRestaurant && (

                    <Link
                        to={`/admin/foods/add/${selectedRestaurant}`}
                        className="add-btn"
                    >
                        + Add Food
                    </Link>

                )}

            </div>

            {foods.length === 0 ? (

                <p>No food items found for this restaurant.</p>

            ) : (

                <div className="admin-food-grid">

                    {foods.map((food) => (

                        <div className="admin-food-card" key={food._id}>

                            <FoodImage
                                src={food.image}
                                alt={food.name}
                            />

                            <div className="admin-food-info">

                                <h3>{food.name}</h3>

                                <p>{food.category}</p>

                                <h3>₹{food.price}</h3>

                                <p>
                                    Status:{" "}
                                    {food.isAvailable
                                        ? "Available"
                                        : "Unavailable"}
                                </p>

                                <div className="admin-actions">

                                    <Link
                                        to={`/admin/foods/edit/${selectedRestaurant}/${food._id}`}
                                    >
                                        Edit
                                    </Link>

                                    <button
                                        onClick={() =>
                                            toggleAvailability(food)
                                        }
                                    >
                                        {food.isAvailable
                                            ? "Disable"
                                            : "Enable"}
                                    </button>

                                    <button
                                        className="delete-btn"
                                        onClick={() =>
                                            handleDelete(food._id)
                                        }
                                    >
                                        Delete
                                    </button>

                                </div>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );

}

export default ManageFoods;
