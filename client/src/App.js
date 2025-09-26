import React, { useEffect, useState, createContext, useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import Analyze from "./Analyze";
import axios from "axios";

axios.defaults.baseURL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const AuthContext = createContext(null);
export const useAuth = ()=>useContext(AuthContext);

const ProtectedRoute = ({ children })=>{
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

const Nav = ()=>{
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  return (
    <div style={{display:"flex",gap:12,padding:12,borderBottom:"1px solid #eee"}}>
      <Link to="/">Home</Link>
      <Link to="/analyze">Analyze</Link>
      {!user && <Link to="/login">Login</Link>}
      {!user && <Link to="/register">Register</Link>}
      {user && <>
        <span style={{marginLeft:"auto"}}>Hi, {user.name}</span>
        <button onClick={()=>{localStorage.removeItem("user"); setUser(null); navigate("/login");}}>Logout</button>
      </>}
    </div>
  );
};

export default function App(){
  const [user,setUser] = useState(null);
  useEffect(()=>{
    const saved = localStorage.getItem("user");
    if(saved) setUser(JSON.parse(saved));
  },[]);

  return (
    <AuthContext.Provider value={{user,setUser}}>
      <BrowserRouter>
        <Nav />
        <div style={{padding:20}}>
          <Routes>
            <Route path="/" element={<div>Welcome! Use Analyze to upload your resume.</div>} />
            <Route path="/login" element={<LoginForm />} />
            <Route path="/register" element={<RegisterForm />} />
            <Route path="/analyze" element={<ProtectedRoute><Analyze /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}
