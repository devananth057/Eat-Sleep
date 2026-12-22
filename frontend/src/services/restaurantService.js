
import API from "./api";

// Customer: Get active restaurants
export const getRestaurants = async () => {
    const response = await API.get("/restaurants");
    return response.data;
};

// Get restaurant details
export const getRestaurant = async (id) => {
    const response = await API.get(`/restaurants/${id}`);
    return response.data;
};

// Admin: Get all restaurants
export const getAllRestaurants = async () => {
    const response = await API.get("/restaurants/admin");
    return response.data;
};

// Admin: Add restaurant
export const addRestaurant = async (data) => {
    const response = await API.post("/restaurants", data);
    return response.data;
};

// Admin: Update restaurant
export const updateRestaurant = async (id, data) => {
    const response = await API.put(`/restaurants/${id}`, data);
    return response.data;
};

// Admin: Delete restaurant
export const deleteRestaurant = async (id) => {
    const response = await API.delete(`/restaurants/${id}`);
    return response.data;
};
