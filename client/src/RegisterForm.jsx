import React,{useState} from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

export default function RegisterForm(){
  const navigate = useNavigate();
  const [form,setForm]=useState({name:"",email:"",password:""});
  const [err,setErr]=useState("");
  const [ok,setOk]=useState("");

  const onChange=(e)=>setForm({...form,[e.target.name]:e.target.value});

  const onSubmit=async(e)=>{
    e.preventDefault();
    setErr(""); setOk("");
    try{
      const { data } = await axios.post("/register",form);
      setOk(data.message || "Registered!");
      setTimeout(()=>navigate("/login"),600);
    }catch(e){
      setErr(e?.response?.data?.error || "Registration failed");
    }
  };

  return (
    <form onSubmit={onSubmit} style={box}>
      <h2>Register</h2>
      <input name="name" placeholder="Name" value={form.name} onChange={onChange}/>
      <input name="email" placeholder="Email" value={form.email} onChange={onChange}/>
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={onChange}/>
      <button type="submit">Create Account</button>
      {ok && <p style={{color:"green"}}>{ok}</p>}
      {err && <p style={{color:"red"}}>{err}</p>}
      <p>Already have account? <Link to="/login">Login</Link></p>
    </form>
  );
}

const box={display:"grid",gap:10,maxWidth:320};
