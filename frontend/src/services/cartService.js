import API from "./api";

export const getCart = async () => {
    const response = await API.get("/cart");
    return response.data;
};

export const addToCart = async (foodId, quantity = 1) => {
    const response = await API.post("/cart/add", { foodId, quantity });
    return response.data;
};

export const updateCartQuantity = async (foodId, quantity) => {
    const response = await API.put(`/cart/update/${foodId}`, { quantity });
    return response.data;
};

export const removeFromCart = async (foodId) => {
    const response = await API.delete(`/cart/remove/${foodId}`);
    return response.data;
};

export const clearCart = async () => {
    const response = await API.delete("/cart/clear");
    return response.data;
};
