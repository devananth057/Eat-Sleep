
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    getAllRestaurants,
    deleteRestaurant
} from "../../services/restaurantService";

import "../../styles/Admin.css";
import FoodImage from "../../components/FoodImage";

function ManageRestaurants() {

    const [restaurants, setRestaurants] = useState([]);
    const [error, setError] = useState("");

    const fetchRestaurants = async () => {

        try {

            const data = await getAllRestaurants();
            setRestaurants(data);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to load restaurants"
            );

        }

    };

    useEffect(() => {
        fetchRestaurants();
    }, []);

    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Delete this restaurant and all its food items?"
        );

        if (!confirmDelete) return;

        try {

            await deleteRestaurant(id);

            setRestaurants((previous) =>
                previous.filter((item) => item._id !== id)
            );

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to delete restaurant"
            );

        }

    };

    return (

        <div className="admin-container">

            <div className="management-heading">

                <h1>Manage Restaurants</h1>

                <Link to="/admin/restaurants/add">
                    + Add Restaurant
                </Link>

            </div>

            {error && <p className="error">{error}</p>}

            <div className="admin-table-wrapper">

                <table className="admin-table">

                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Name</th>
                            <th>Location</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {restaurants.map((restaurant) => (

                            <tr key={restaurant._id}>

                                <td>
                                    <FoodImage
                                        className="table-image"
                                        src={restaurant.image}
                                        alt={restaurant.name}
                                    />
                                </td>

                                <td>{restaurant.name}</td>

                                <td>{restaurant.location}</td>

                                <td>
                                    {restaurant.isActive
                                        ? "Active"
                                        : "Inactive"}
                                </td>

                                <td>

                                    <Link
                                        to={`/admin/restaurants/edit/${restaurant._id}`}
                                    >
                                        Edit
                                    </Link>

                                    {" | "}

                                    <button
                                        className="delete-btn"
                                        onClick={() =>
                                            handleDelete(restaurant._id)
                                        }
                                    >
                                        Delete
                                    </button>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

                {restaurants.length === 0 && (
                    <p>No restaurants found.</p>
                )}

            </div>

        </div>

    );

}

export default ManageRestaurants;
