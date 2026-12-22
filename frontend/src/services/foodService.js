
import API from "./api";

// Customer: Get available foods
export const getFoodsByRestaurant = async (restaurantId) => {
    const response = await API.get(
        `/foods/restaurant/${restaurantId}`
    );

    return response.data;
};

// Admin: Get all foods
export const getAdminFoods = async (restaurantId) => {
    const response = await API.get(
        `/foods/admin/restaurant/${restaurantId}`
    );

    return response.data;
};

// Admin: Add food
export const addFood = async (data) => {
    const response = await API.post("/foods", data);
    return response.data;
};

// Admin: Update food
export const updateFood = async (id, data) => {
    const response = await API.put(`/foods/${id}`, data);
    return response.data;
};

// Admin: Delete food
export const deleteFood = async (id) => {
    const response = await API.delete(`/foods/${id}`);
    return response.data;
};

export const getAvailableFoods = async () => {
    const response = await API.get("/foods");
    return response.data;
};
