const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const { ACTIVE_STATUSES, NEXT_STATUS, refundState } = require("../utils/orderLifecycle");
const gatewayPath = require.resolve("../utils/razorpay");
let gateway;
require.cache[gatewayPath] = { id:gatewayPath, filename:gatewayPath, loaded:true, exports:()=>gateway };
const controller = require("../controllers/orderController");

const id = new mongoose.Types.ObjectId();
const owner = new mongoose.Types.ObjectId();
const other = new mongoose.Types.ObjectId();
const copy = value => value == null ? value : JSON.parse(JSON.stringify(value));
function query(value){return {populate(){return this;},sort(){return this;},then(resolve,reject){return Promise.resolve(copy(value)).then(resolve,reject);}};}
function response(){return {code:200,body:null,status(n){this.code=n;return this;},json(body){this.body=body;return this;}};}
function request(user=owner,status){return {params:{id:String(id)},user:{id:String(user),role:"user"},body:{status}};}
function setup(t, status="New", paid=true, refundResponse={id:"rfnd_test",status:"pending",amount:19900}){
    let current={_id:String(id),user:String(owner),status,total:199,payment:{method:"Razorpay",status:paid?"Paid":"Pending",razorpayPaymentId:"pay_test"}};
    let refundCalls=0;
    gateway={payments:{refund:async(payment,opts)=>{refundCalls++;assert.equal(payment,"pay_test");assert.equal(opts.amount,19900);if(refundResponse instanceof Error)throw refundResponse;return refundResponse;},fetchRefund:async()=>({id:"rfnd_test",status:"processed",amount:19900}),fetchMultipleRefund:async()=>({items:[]})}};
    t.mock.method(Order,"findOne",filter=>Promise.resolve(String(filter.user)===current.user?copy(current):null));
    t.mock.method(Order,"findById",()=>query(current));
    t.mock.method(Order,"findOneAndUpdate",(filter,update)=>{if(typeof filter.status==="object"? !filter.status.$in.includes(current.status):filter.status!==current.status)return query(null);Object.assign(current,copy(update.$set));return query(current);});
    t.mock.method(Order,"updateOne",async(filter,update)=>{if(!filter["refund.status"]||filter["refund.status"]===current.refund?.status){Object.assign(current,copy(update.$set));}});
    return {get current(){return current;},get refundCalls(){return refundCalls;}};
}
test("status transitions support New and legacy orders, but not closed orders",()=>{
    assert.deepEqual(NEXT_STATUS.New,["Preparing","Cancelled"]);
    assert.deepEqual(NEXT_STATUS.Pending,["Preparing","Cancelled"]);
    assert.deepEqual(NEXT_STATUS.Ready,["Completed","Cancelled"]);
    assert(!ACTIVE_STATUSES.includes("Completed"));assert(!ACTIVE_STATUSES.includes("Cancelled"));
    assert.equal(refundState("processed"),"Processed");assert.equal(refundState("pending"),"Pending");assert.equal(refundState("failed"),"NeedsReview");
});
test("paid customer cancellation starts one refund and repeat cancellation never refunds again",async t=>{
    const db=setup(t);const res=response();await controller.cancelMyOrder(request(),res);
    assert.equal(res.code,200);assert.equal(res.body.order.status,"Cancelled");assert.equal(res.body.order.refund.status,"Pending");assert.equal(db.refundCalls,1);
    await controller.cancelMyOrder(request(),response());assert.equal(db.refundCalls,1);
});
test("a different customer cannot cancel an order",async t=>{
    const db=setup(t);const res=response();await controller.cancelMyOrder(request(other),res);
    assert.equal(res.code,404);assert.equal(db.current.status,"New");assert.equal(db.refundCalls,0);
});
test("completed order cancellation is rejected",async t=>{
    const db=setup(t,"Completed");const res=response();await controller.cancelMyOrder(request(),res);
    assert.equal(res.code,409);assert.equal(db.refundCalls,0);
});
test("unpaid order cancels without refund",async t=>{
    const db=setup(t,"Preparing",false);const res=response();await controller.cancelMyOrder(request(),res);
    assert.equal(res.body.order.refund.status,"NotRequired");assert.equal(db.refundCalls,0);
});
test("uncertain gateway response is not falsely presented as refunded and is not retried",async t=>{
    const db=setup(t,"Ready",true,new Error("simulated provider error"));const res=response();await controller.cancelMyOrder(request(),res);
    assert.equal(res.body.order.status,"Cancelled");assert.equal(res.body.order.refund.status,"NeedsReview");
    await controller.cancelMyOrder(request(),response());assert.equal(db.refundCalls,1);
});
test("admin can move through New, Preparing, Ready, Completed but cannot skip",async t=>{
    const db=setup(t);const bad=response();await controller.updateOrderStatus(request(owner,"Ready"),bad);assert.equal(bad.code,409);
    for(const status of ["Preparing","Ready","Completed"]){const res=response();await controller.updateOrderStatus(request(owner,status),res);assert.equal(res.code,200);assert.equal(db.current.status,status);}
});
test("refund status refresh only reads existing provider refund",async t=>{
    const db=setup(t);await controller.cancelMyOrder(request(),response());const res=response();await controller.refreshRefund(request(),res);
    assert.equal(res.code,200);assert.equal(res.body.order.refund.status,"Processed");assert.equal(db.refundCalls,1);
});
test("malformed order identifier is rejected",async()=>{
    const res=response();await controller.cancelMyOrder({params:{id:"bad"},user:{id:String(owner)}},res);assert.equal(res.code,400);
});
