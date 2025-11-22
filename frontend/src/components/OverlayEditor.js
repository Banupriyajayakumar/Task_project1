import React, { useState, useEffect } from "react";
import { Rnd } from "react-rnd";
import axios from "axios";

export default function OverlayEditor(){
  const [overlays, setOverlays] = useState([]);
  const [newText, setNewText] = useState("");

  useEffect(()=>{ fetchOverlays(); }, []);

  const fetchOverlays = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/overlays");
      setOverlays(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const addTextOverlay = async () => {
    const obj = {
      name: "Text Overlay",
      type: "text",
      content: newText || "Hello",
      x: 20, y: 20, width: 200, height: 50, zIndex: 10
    };
    try {
      const res = await axios.post("http://localhost:5000/api/overlays", obj);
      obj._id = res.data._id;
      setOverlays(prev=>[...prev, obj]);
      setNewText("");
    } catch (err) {
      console.error(err);
    }
  };

  const removeOverlay = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/overlays/${id}`);
      setOverlays(prev=>prev.filter(o=>o._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const updateOverlay = async (id, patch) => {
    try {
      await axios.put(`http://localhost:5000/api/overlays/${id}`, patch);
      fetchOverlays();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{display:"flex", gap:10}}>
      <div>
        <h3>Overlay Manager</h3>
        <input value={newText} onChange={e=>setNewText(e.target.value)} placeholder="Text for overlay" />
        <button onClick={addTextOverlay}>Add Text Overlay</button>
        <div style={{marginTop:10}}>
          <h4>Saved overlays</h4>
          <ul>
            {overlays.map(o => (
              <li key={o._id}>
                {o.name || o.type} &nbsp;
                <button onClick={() => removeOverlay(o._id)}>Delete</button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div style={{position:"relative", width:800, height:450, background:"#000"}}>
        {/* Video area placeholder; overlays are absolute inside this area */}
        {overlays.map(o => (
          <Rnd
            key={o._id}
            default={{x: o.x || 0, y: o.y || 0, width: o.width || 100, height: o.height || 40}}
            bounds="parent"
            onDragStop={(e, d) => {
              updateOverlay(o._id, { x: d.x, y: d.y});
            }}
            onResizeStop={(e, direction, ref, delta, position) => {
              updateOverlay(o._id, { width: parseInt(ref.style.width), height: parseInt(ref.style.height), x: position.x, y: position.y});
            }}
            style={{zIndex: o.zIndex || 1, border: "1px dashed #fff", background: "rgba(255,255,255,0.05)", color:"#fff", padding:8}}
          >
            {o.type === "text" ? (
              <div contentEditable
                   suppressContentEditableWarning
                   onBlur={(e)=> updateOverlay(o._id, { content: e.target.innerText })}
                   style={{width:"100%", height:"100%", overflow:"hidden"}}>
                {o.content}
              </div>
            ) : (
              <img src={o.content} alt="overlay" style={{width:"100%", height:"100%", objectFit:"contain"}}/>
            )}
          </Rnd>
        ))}
      </div>
    </div>
  );
}
