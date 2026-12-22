import API from "./api";

export const getMyOrders = async () => {
    const response = await API.get("/orders/my-orders");
    return response.data;
};

export const getOrderById = async (id) => {
    const response = await API.get(`/orders/${id}`);
    return response.data;
};

export const getAllOrders = async () => {
    const response = await API.get("/orders/admin/all");
    return response.data;
};

export const updateOrderStatus = async (id, status) => {
    const response = await API.put(`/orders/${id}/status`, { status });
    return response.data;
};

export const cancelOrder = async id => (await API.put(`/orders/${id}/cancel`)).data;
export const refreshRefund = async id => (await API.get(`/orders/${id}/refund`)).data;
