import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import App from "./App";
import {loginUser} from "./services/authService";
import {getRestaurants,getRestaurant,getAllRestaurants} from "./services/restaurantService";
import {getAvailableFoods,getFoodsByRestaurant} from "./services/foodService";
import {getCart,addToCart,updateCartQuantity} from "./services/cartService";
import {createPaymentOrder,verifyPayment} from "./services/paymentService";
import {getMyOrders,getAllOrders,cancelOrder,refreshRefund} from "./services/orderService";
jest.mock("./services/authService");
jest.mock("./services/restaurantService");
jest.mock("./services/foodService");
jest.mock("./services/cartService");
jest.mock("./services/paymentService");
jest.mock("./services/orderService");

const user={name:"Test Customer",role:"user",id:"customer"};
const restaurant={_id:"r1",name:"Spice Trail Kitchen",description:"Biryani",location:"Peelamedu",image:"/images/biryani.webp",rating:4.5,demo:true};
const food={_id:"f1",restaurant:{_id:"r1",name:restaurant.name},name:"Chicken Dum Biryani",category:"Biryani",image:"/images/biryani.webp",description:"Spiced rice",price:219,isAvailable:true,vegetarian:false};
const order={_id:"012345678901234567890123",restaurant,items:[{name:food.name,quantity:1,price:219,image:food.image}],status:"New",total:219,payment:{status:"Paid",method:"Razorpay"},createdAt:"2026-12-22T09:00:00.000Z",user};
const emptyCart={items:[],total:0,subtotal:0};
const filledCart={restaurant,items:[{food:food._id,name:food.name,quantity:1,price:219,image:food.image,isAvailable:true}],total:219,subtotal:219};
beforeEach(()=>{
    localStorage.clear();window.history.replaceState(null,"","/");jest.clearAllMocks();
    loginUser.mockResolvedValue({token:"simulated",user});
    getRestaurants.mockResolvedValue([restaurant]);getRestaurant.mockResolvedValue(restaurant);getAllRestaurants.mockResolvedValue([restaurant]);
    getAvailableFoods.mockResolvedValue([food]);getFoodsByRestaurant.mockResolvedValue([food]);
    getCart.mockResolvedValue(emptyCart);getMyOrders.mockResolvedValue({orders:[order]});getAllOrders.mockResolvedValue({orders:[order]});
    addToCart.mockResolvedValue({cart:filledCart});
    updateCartQuantity.mockResolvedValue({cart:{...filledCart,items:[{...filledCart.items[0],quantity:2}],total:438,subtotal:438}});
    cancelOrder.mockResolvedValue({message:"Order cancelled.",order:{...order,status:"Cancelled",refund:{status:"Pending",amount:219,id:"rfnd_test"}}});
    refreshRefund.mockResolvedValue({order:{...order,status:"Cancelled",refund:{status:"Processed",amount:219,id:"rfnd_test"}}});
    window.confirm=jest.fn(()=>true);
});
function signedIn(path,role="user"){localStorage.setItem("user",JSON.stringify({...user,role}));localStorage.setItem("token","simulated");window.history.replaceState(null,"",path);}
test("login first, then discover and filter restaurants and dishes",async()=>{
    render(<App/>);
    expect(await screen.findByRole("heading",{name:"Welcome back"})).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Email address"),{target:{value:"test@example.test"}});
    fireEvent.change(screen.getByLabelText("Password",{exact:true}),{target:{value:"Password123"}});
    fireEvent.click(screen.getByRole("button",{name:"Sign in →"}));
    expect(await screen.findByRole("heading",{name:"Explore restaurants"})).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button",{name:"Biryani",exact:true}));
    expect(await screen.findByRole("heading",{name:"Biryani restaurants"})).toBeInTheDocument();
    expect(screen.getByRole("heading",{name:restaurant.name})).toBeInTheDocument();
});
test("menu adds a food item and cart shortcut opens the cart",async()=>{
    signedIn("/restaurants/r1");render(<App/>);
    expect(await screen.findByRole("heading",{name:restaurant.name})).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button",{name:"Add to cart +"}));
    expect(await screen.findByText("1 in cart")).toBeInTheDocument();
    expect(addToCart).toHaveBeenCalledWith("f1",1);
    fireEvent.click(screen.getByRole("button",{name:"Add one Chicken Dum Biryani"}));
    expect(await screen.findByText("2 in cart")).toBeInTheDocument();
    fireEvent.click(within(screen.getByText("2 items in cart").closest("aside")).getByRole("link",{name:"View Cart →"}));
    expect(await screen.findByRole("heading",{name:"Your Cart"})).toBeInTheDocument();
    expect(screen.getByText("₹438.00",{selector:".phase4-summary-total strong"})).toBeInTheDocument();
});
test("simulated Razorpay checkout verifies payment before displaying orders",async()=>{
    signedIn("/checkout");getCart.mockResolvedValue(filledCart);createPaymentOrder.mockResolvedValue({key:"test",amount:21900,currency:"INR",razorpayOrderId:"order_test"});
    const response={razorpay_order_id:"order_test",razorpay_payment_id:"pay_test",razorpay_signature:"test"};
    verifyPayment.mockResolvedValue({order});window.Razorpay=class {constructor(options){this.options=options;}on(){}open(){this.options.handler(response);}};
    render(<App/>);fireEvent.click(await screen.findByRole("button",{name:"Pay ₹219.00 & Place Order"}));expect(await screen.findByText("Payment successful. Your order has been placed.")).toBeInTheDocument();
    expect(verifyPayment).toHaveBeenCalledWith(response);delete window.Razorpay;
});
test("customer can cancel and refresh refund; terminal order loses cancel action",async()=>{
    signedIn("/my-orders");render(<App/>);
    fireEvent.click(await screen.findByRole("button",{name:"Cancel order"}));
    expect(await screen.findByText("Refund has been initiated and is awaiting payment-provider processing.")).toBeInTheDocument();
    expect(cancelOrder).toHaveBeenCalledWith(order._id);
    expect(screen.queryByRole("button",{name:"Cancel order"})).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button",{name:"Check refund status"}));
    expect(await screen.findByText("Refund processed by the payment provider.")).toBeInTheDocument();
});
test("admin order status options are constrained to valid next step and cancellation",async()=>{
    signedIn("/admin/orders","admin");render(<App/>);
    expect(await screen.findByRole("button",{name:"Mark preparing"})).toBeInTheDocument();
    expect(screen.getByRole("button",{name:"Cancel order"})).toBeInTheDocument();
    expect(screen.queryByRole("button",{name:"Mark ready"})).not.toBeInTheDocument();
});
