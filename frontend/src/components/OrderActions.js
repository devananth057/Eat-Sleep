import React, {useState} from "react";
import {cancelOrder,refreshRefund} from "../services/orderService";
export const displayStatus = status => ["Pending","Confirmed"].includes(status) ? "New" : status;
export const canCancel = status => ["New","Pending","Confirmed","Preparing","Ready"].includes(status);
export function OrderSteps({status}){
    if(status==="Cancelled")return null;
    const steps=["New","Preparing","Ready","Completed"], current=steps.indexOf(displayStatus(status));
    return <div className="order-steps" aria-label={`Order progress: ${displayStatus(status)}`}>{steps.map((s,i)=><div className={`order-step ${i<=current?"done":""}`} key={s}>{s}</div>)}</div>;
}
export function RefundInfo({order,onUpdate,onError}){
    const [busy,setBusy]=useState(false);
    if(order.status!=="Cancelled")return null;
    const refund=order.refund;
    const text={Requested:"Refund request is being submitted. Check the status before retrying.",Pending:"Refund has been initiated and is awaiting payment-provider processing.",Processed:"Refund processed by the payment provider.",NeedsReview:"Refund requires administrator reconciliation. Contact the restaurant administrator.",NotRequired:"No online refund is required."};
    async function refresh(){setBusy(true);try{const result=await refreshRefund(order._id);onUpdate(result.order);}catch(err){onError(err.response?.data?.message||"Unable to refresh refund status.");}finally{setBusy(false);}}
    return <div className="refund-info"><strong>Cancellation &amp; payment</strong><div>{text[refund?.status] || "Refund status is not available for this historical order."}</div>{refund?.amount>0&&<div>Refund amount: ₹{Number(refund.amount).toFixed(2)}</div>}{refund?.id&&<div>Refund ID: {refund.id}</div>}{["Requested","Pending","NeedsReview"].includes(refund?.status)&&<button disabled={busy} className="text-btn" onClick={refresh}>{busy?"Checking…":"Check refund status"}</button>}</div>;
}
export default function CancelOrderButton({order,onUpdate,onError,onSuccess}){
    const [busy,setBusy]=useState(false);
    if(!canCancel(order.status))return null;
    async function cancel(){
        const paid=order.payment?.status==="Paid";
        if(!window.confirm(paid?"Cancel this order? A refund to your original payment method will be requested. Check your order for the refund status.":"Cancel this order? This action cannot be undone."))return;
        setBusy(true);try{const result=await cancelOrder(order._id);onUpdate(result.order);onSuccess?.(result.message);}catch(err){onError(err.response?.data?.message||"Unable to cancel your order. Refresh and try again.");}finally{setBusy(false);}
    }
    return <button className="cancel-btn" type="button" disabled={busy} onClick={cancel}>{busy?"Cancelling…":"Cancel order"}</button>;
}
