import React, {useState} from "react";
import {Link,useNavigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import "../styles/Auth.css";
export default function Register(){
    const {register,loading}=useAuth();const navigate=useNavigate();const [form,setForm]=useState({name:"",email:"",phone:"",password:""}),[error,setError]=useState("");
    const change=e=>setForm({...form,[e.target.name]:e.target.value});
    async function submit(e){e.preventDefault();setError("");try{await register(form);navigate("/restaurants",{replace:true});}catch(err){setError(err.response?.data?.message||"Registration failed.");}}
    return <AuthLayout><form className="auth-form" onSubmit={submit}><h2>Create your account</h2><p>Find great food close to you.</p>{error&&<div className="error" role="alert">{error}</div>}{[["name","Full name","text","name","Your name"],["email","Email address","email","email","you@example.com"],["phone","Phone number","tel","tel","Your mobile number"],["password","Password","password","new-password","At least 8 characters"]].map(([name,label,type,autoComplete,placeholder])=><React.Fragment key={name}><label htmlFor={name}>{label}</label><input id={name} name={name} type={type} autoComplete={autoComplete} placeholder={placeholder} minLength={name==="password"?8:undefined} required value={form[name]} onChange={change}/></React.Fragment>)}<button className="primary-btn auth-submit" disabled={loading} type="submit">{loading?"Creating account…":"Create account →"}</button><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p></form></AuthLayout>;
}
