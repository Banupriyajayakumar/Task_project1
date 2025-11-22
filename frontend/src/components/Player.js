import React, { useRef, useEffect } from "react";
import Hls from "hls.js";

export default function Player({ playlistUrl, overlays = [] }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!playlistUrl) {
      if (video) video.pause();
      return;
    }

    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(playlistUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });

      return () => {
        hls.destroy();
      };
    } else if (video && video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = playlistUrl;
      video.addEventListener("loadedmetadata", () => {
        video.play().catch(() => {});
      });
    } else {
      console.error("HLS not supported in this browser");
    }
  }, [playlistUrl]);

  return (
    <div
      className="player-wrapper"
      style={{
        position: "relative",
        width: "800px",
        height: "450px",
        background: "#000",
      }}
    >
      <video
        ref={videoRef}
        controls
        style={{ width: "100%", height: "100%" }}
      />

      {/* Render overlays on top */}
      {overlays.map((o) => (
        <div
          key={o._id}
          style={{
            position: "absolute",
            left: o.x,
            top: o.y,
            width: o.width,
            height: o.height,
            color: "white",
            background: "rgba(0,0,0,0.4)",
            zIndex: o.zIndex,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            fontWeight: "bold",
          }}
        >
          {o.content}
        </div>
      ))}
    </div>
  );
}
