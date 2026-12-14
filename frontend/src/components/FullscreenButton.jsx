
import { useEffect, useState } from "react";
import { Maximize, Minimize } from "lucide-react";

export default function FullscreenButton({ targetRef }) {
  const [fullscreen, setFullscreen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function handleChange() {
      setFullscreen(
        document.fullscreenElement === targetRef.current
      );
    }

    document.addEventListener(
      "fullscreenchange",
      handleChange
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleChange
      );
    };
  }, [targetRef]);

  async function toggleFullscreen() {
    setError("");

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (targetRef.current?.requestFullscreen) {
        await targetRef.current.requestFullscreen();
      } else {
        setError("Fullscreen is not supported.");
      }
    } catch {
      setError("Unable to enter fullscreen.");
    }
  }

  return (
    <>
      <button
        className="fullscreen-btn"
        onClick={toggleFullscreen}
        title={fullscreen ? "Exit Fullscreen" : "Fullscreen"}
        aria-label={fullscreen ? "Exit Fullscreen" : "Fullscreen"}
      >
        {fullscreen ? (
          <Minimize size={20} />
        ) : (
          <Maximize size={20} />
        )}
      </button>

      {error && (
        <span className="fullscreen-error" role="alert">
          {error}
        </span>
      )}
    </>
  );
}
