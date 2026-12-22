import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Home() {
    const {user}=useAuth();
    return <Navigate replace to={!user?"/login":user.role==="admin"?"/admin":"/restaurants"}/>;
}
