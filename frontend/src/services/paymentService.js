import API from "./api";

export const createPaymentOrder = async () => {
    const response = await API.post("/payments/create-order");
    return response.data;
};

export const verifyPayment = async (paymentResponse) => {
    const response = await API.post("/payments/verify", paymentResponse);
    return response.data;
};
