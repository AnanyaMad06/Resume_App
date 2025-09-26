import React,{useState} from "react";
import axios from "axios";

export default function Analyze(){
  const [file,setFile]=useState(null);
  const [position,setPosition]=useState("");
  const [review,setReview]=useState("");
  const [err,setErr]=useState("");

  const positions=["Frontend Developer","Backend Developer","Tester","Security Engineer"];

  const onSubmit=async(e)=>{
    e.preventDefault();
    if(!file){setErr("Select a file"); return;}
    setErr(""); setReview("");
    const formData = new FormData();
    formData.append("resume",file);
    formData.append("position",position);
    try{
      const { data } = await axios.post("/upload", formData, { headers: { "Content-Type":"multipart/form-data" } });
      setReview(data.review);
    }catch(e){
      setErr(e?.response?.data?.error || "Upload failed");
    }
  };

  return (
    <div style={{maxWidth:600}}>
      <h2>Upload Resume</h2>
      <form onSubmit={onSubmit} style={{display:"grid",gap:10}}>
        <input type="file" onChange={e=>setFile(e.target.files[0])} />
        <select value={position} onChange={e=>setPosition(e.target.value)}>
          <option value="">Select Position</option>
          {positions.map(p=><option key={p} value={p}>{p}</option>)}
        </select>
        <button type="submit">Analyze</button>
      </form>
      {err && <p style={{color:"red"}}>{err}</p>}
      {review && <pre style={{background:"#f4f4f4",padding:12}}>{review}</pre>}
    </div>
  );
}
