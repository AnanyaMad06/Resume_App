import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "./App";
import { useNavigate, Link } from "react-router-dom";

export default function LoginForm(){
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [form,setForm]=useState({email:"",password:""});
  const [err,setErr]=useState("");

  const onChange=(e)=>setForm({...form,[e.target.name]:e.target.value});

  const onSubmit=async(e)=>{
    e.preventDefault();
    setErr("");
    try{
      const { data } = await axios.post("/login",form);
      localStorage.setItem("user",JSON.stringify(data.user));
      setUser(data.user);
      navigate("/analyze");
    }catch(e){
      setErr(e?.response?.data?.error || "Login failed");
    }
  };

  return (
    <form onSubmit={onSubmit} style={box}>
      <h2>Login</h2>
      <input name="email" placeholder="Email" value={form.email} onChange={onChange} />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={onChange} />
      <button type="submit">Login</button>
      {err && <p style={{color:"red"}}>{err}</p>}
      <p>New? <Link to="/register">Create account</Link></p>
    </form>
  );
}

const box={display:"grid",gap:10,maxWidth:320};
