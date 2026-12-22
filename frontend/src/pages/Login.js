import React, {useState} from "react";
import {Link,useNavigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import "../styles/Auth.css";
export default function Login(){
    const {login,loading}=useAuth();const navigate=useNavigate();
    const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[error,setError]=useState(""),[show,setShow]=useState(false);
    async function submit(e){e.preventDefault();setError("");try{const result=await login({email,password});navigate(result.user.role==="admin"?"/admin":"/restaurants",{replace:true});}catch(err){setError(err.response?.data?.message||"Login failed. Check your credentials and backend connection.");}}
    return <AuthLayout><form className="auth-form" onSubmit={submit}><h2>Welcome back</h2><p>Sign in to order something delicious.</p>{error&&<div className="error" role="alert">{error}</div>}<label htmlFor="email">Email address</label><input id="email" type="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/><label htmlFor="password">Password</label><div className="password-field"><input id="password" type={show?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" placeholder="Enter your password" required/><button type="button" onClick={()=>setShow(!show)}>{show?"Hide":"Show"}</button></div><button className="primary-btn auth-submit" disabled={loading} type="submit">{loading?"Signing in…":"Sign in →"}</button><p className="auth-switch">New to Eat &amp; Sleep? <Link to="/register">Create an account</Link></p></form></AuthLayout>;
}
