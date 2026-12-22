// Pending and Confirmed are supported for historical orders.
const ACTIVE_STATUSES = ["New", "Pending", "Confirmed", "Preparing", "Ready"];
const NEXT_STATUS = {
    New: ["Preparing", "Cancelled"],
    Pending: ["Preparing", "Cancelled"],
    Confirmed: ["Preparing", "Cancelled"],
    Preparing: ["Ready", "Cancelled"],
    Ready: ["Completed", "Cancelled"]
};
const refundState = (status) => status === "processed" ? "Processed" :
    status === "pending" ? "Pending" : "NeedsReview";
module.exports = { ACTIVE_STATUSES, NEXT_STATUS, refundState };
