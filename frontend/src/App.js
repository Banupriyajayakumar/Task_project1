import React, { useState, useEffect } from "react";
import axios from "axios";
import Player from "./components/Player";
import OverlayEditor from "./components/OverlayEditor";

function App() {
  const [playlistUrl, setPlaylistUrl] = useState(null);
  const [streamId, setStreamId] = useState(null);
  const [overlays, setOverlays] = useState([]);


  useEffect(() => {
    fetchOverlays();
  }, []);

  const fetchOverlays = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/overlays");
      setOverlays(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const addOverlay = async (text) => {
    const overlay = {
      name: "Text",
      type: "text",
      content: text || "Hello",
      x: 100,
      y: 100,
      width: 200,
      height: 50,
      zIndex: 10
    };

    try {
      const res = await axios.post("http://localhost:5000/api/overlays", overlay);
      overlay._id = res.data._id;
      setOverlays((prev) => [...prev, overlay]);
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

  const deleteOverlay = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/overlays/${id}`);
      setOverlays((prev) => prev.filter((o) => o._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const startStream = async (url) => {
    try {
      const res = await axios.post("http://localhost:5000/api/start_stream", {
        rtsp_url: url,
      });

      setPlaylistUrl(`http://localhost:5000${res.data.playlist_url}`);
      setStreamId(res.data.stream_id);

    } catch (err) {
      console.error(err);
      alert("Error starting stream");
    }
  };

  const stopStream = async () => {
    if (!streamId) return;
    try {
      await axios.post("http://localhost:5000/api/stop_stream", {
        stream_id: streamId,
      });
    } catch (err) {
      console.error(err);
    }
    setPlaylistUrl(null);
    setStreamId(null);
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Livestream with Overlays</h1>


      <StreamForm onStart={startStream} onStop={stopStream} streaming={!!playlistUrl} />


      <AddOverlayForm onAdd={addOverlay} />


      <div style={{ marginTop: 20 }}>
        <h3>Saved Overlays</h3>
        <ul>
          {overlays.map((o) => (
            <li key={o._id}>
              {o.content}
              <button
                onClick={() => deleteOverlay(o._id)}
                style={{ marginLeft: 10 }}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>


      <div style={{ marginTop: 30 }}>
        <Player playlistUrl={playlistUrl} overlays={overlays} updateOverlay={updateOverlay} />
      </div>
    </div>
  );
}

function StreamForm({ onStart, onStop, streaming }) {
  const [rtspUrl, setRtspUrl] = useState("");

  return (
    <div style={{ marginTop: 10 }}>
      <input
        placeholder="Enter RTSP URL"
        value={rtspUrl}
        onChange={(e) => setRtspUrl(e.target.value)}
        style={{ width: 400 }}
      />

      {!streaming ? (
        <button onClick={() => onStart(rtspUrl)} style={{ marginLeft: 10 }}>
          Start Stream
        </button>
      ) : (
        <button onClick={onStop} style={{ marginLeft: 10 }}>
          Stop
        </button>
      )}
    </div>
  );
}

function AddOverlayForm({ onAdd }) {
  const [text, setText] = useState("");

  return (
    <div style={{ marginTop: 20 }}>
      <input
        placeholder="Enter overlay text"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button onClick={() => onAdd(text)} style={{ marginLeft: 10 }}>
        Add Overlay
      </button>
    </div>
  );
}

export default App;
