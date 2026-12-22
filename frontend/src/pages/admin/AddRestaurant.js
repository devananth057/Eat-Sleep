
import React, { useEffect, useState } from "react";

import {
    useNavigate,
    useParams
} from "react-router-dom";

import {
    addRestaurant,
    getAllRestaurants,
    updateRestaurant
} from "../../services/restaurantService";

import "../../styles/Admin.css";

function AddRestaurant() {

    const navigate = useNavigate();
    const { id } = useParams();

    const isEditing = Boolean(id);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        cuisine: "",
        location: "",
        image: "",
        isActive: true
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {

        if (!isEditing) return;

        const fetchRestaurant = async () => {

            try {

                const restaurants = await getAllRestaurants();

                const data = restaurants.find(
                                 (restaurant) => restaurant._id === id
                                              );

                if (!data) {
                                 throw new Error("Restaurant not found");
                           }

                setFormData({
                    name: data.name,
                    description: data.description,
                    cuisine: data.cuisine || "",
                    location: data.location,
                    image: data.image,
                    isActive: data.isActive
                });

            } catch (err) {

                setError(
                    err.response?.data?.message ||
                    "Unable to load restaurant"
                );

            }

        };

        fetchRestaurant();

    }, [id, isEditing]);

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

            if (isEditing) {

                await updateRestaurant(id, formData);

            } else {

                await addRestaurant(formData);

            }

            navigate("/admin/restaurants");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to save restaurant"
            );

        } finally {

            setLoading(false);

        }

    };

    return (

        <div className="admin-container">

            <div className="form-container">

                <h1>
                    {isEditing ? "Edit Restaurant" : "Add Restaurant"}
                </h1>

                {error && <p className="error">{error}</p>}

                <form onSubmit={handleSubmit}>

                    <label>Restaurant Name</label>

                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />

                    <label>Description</label>

                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                    />

                    <label>Cuisine (optional)</label>
                    <input name="cuisine" value={formData.cuisine} onChange={handleChange} placeholder="South Indian • Biryani" />
                    <label>Location</label>

                    <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        required
                    />

                    <label>Restaurant image URL or /images/ file</label>

                    <input
                        type="text"
                        name="image"
                        placeholder="https://example.com/restaurant.jpg"
                        value={formData.image}
                        onChange={handleChange}
                        required
                    />

                    <label className="status-label">
                        <input
                            type="checkbox"
                            checked={formData.isActive}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    isActive: e.target.checked
                                })
                            }
                        />
                        Restaurant Active
                    </label>

                    {formData.image && (
                        <div className="image-preview">

                            <p>Image Preview</p>

                            <img
                                src={formData.image}
                                alt="Restaurant Preview"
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
                                ? "Update Restaurant"
                                : "Add Restaurant"}
                    </button>

                </form>

            </div>

        </div>

    );

}

export default AddRestaurant;
