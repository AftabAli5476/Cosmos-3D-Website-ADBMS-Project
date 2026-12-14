
import { useState, useRef } from "react";
import {
  Orbit,
  Pause,
  Play,
  X,
  RotateCcw,
  Focus,
  Eye,
  EyeOff
} from "lucide-react";

import SolarSystem from "../components/SolarSystem";
import FullscreenButton from "../components/FullscreenButton";

export default function Explorer() {
  const containerRef = useRef(null);

  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [resetKey, setResetKey] = useState(0);
  const [showAsteroids, setShowAsteroids] = useState(true);

  function selectPlanet(planet) {
    setSelectedPlanet(planet);
    setResetKey((previous) => previous + 1);
  }

  function resetCamera() {
    setSelectedPlanet(null);
    setResetKey((previous) => previous + 1);
  }

  return (
    <section className="explorer-page" id="solar-system">

      <div className="explorer-heading">
        <p className="tagline">DISCOVER OUR UNIVERSE</p>
        <h1>Solar System Explorer</h1>
        <p>
          Click any planet to begin your cinematic journey.
        </p>
      </div>

      <div className="solar-container" ref={containerRef}>

        <SolarSystem
          onSelect={selectPlanet}
          paused={paused}
          speed={speed}
          selectedPlanet={selectedPlanet}
          resetKey={resetKey}
          showAsteroids={showAsteroids}
        />

        <FullscreenButton targetRef={containerRef} />

        <div className="camera-status">
          <Focus size={16} />

          {selectedPlanet
            ? `Tracking ${selectedPlanet.name}`
            : "Solar System View"}
        </div>

        <div className="simulation-controls">

          <button onClick={() => setPaused(!paused)}>
            {paused ? <Play size={18} /> : <Pause size={18} />}
            {paused ? "Play" : "Pause"}
          </button>

          <label>
            Speed: {speed}x

            <input
              type="range"
              min="0.5"
              max="5"
              step="0.5"
              value={speed}
              onChange={(e) =>
                setSpeed(Number(e.target.value))
              }
            />
          </label>

          <button onClick={() => setSpeed(1)}>
            Reset Speed
          </button>

          <button onClick={resetCamera}>
            <RotateCcw size={17} />
            Reset Camera
          </button>

          <button
            onClick={() =>
              setShowAsteroids((previous) => !previous)
            }
            aria-pressed={showAsteroids}
          >
            {showAsteroids
              ? <EyeOff size={17} />
              : <Eye size={17} />}

            {showAsteroids
              ? "Hide Asteroids"
              : "Show Asteroids"}
          </button>

        </div>

        {selectedPlanet && (
          <div className="planet-info">

            <button
              className="close-info"
              aria-label="Close planet information and reset camera"
              onClick={resetCamera}
            >
              <X size={20} />
            </button>

            <Orbit size={30} color="#a78bfa" />

            <h2>{selectedPlanet.name}</h2>

            <div className="tracking-badge">
              <span className="tracking-dot"></span>
              CAMERA TRACKING
            </div>

            <img
              src={selectedPlanet.texture}
              alt={`${selectedPlanet.name} surface texture`}
              style={{
                width: "100%",
                height: "100px",
                objectFit: "cover",
                borderRadius: "10px",
                marginBottom: "15px"
              }}
            />

            <p>{selectedPlanet.description}</p>

            <div className="planet-stat">
              <span>Type</span>
              <strong>{selectedPlanet.type}</strong>
            </div>

            <div className="planet-stat">
              <span>Temperature</span>
              <strong>{selectedPlanet.temperature}</strong>
            </div>

            <div className="planet-stat">
              <span>Gravity</span>
              <strong>{selectedPlanet.gravity}</strong>
            </div>

            <button
              className="return-camera-btn"
              onClick={resetCamera}
            >
              <RotateCcw size={16} />
              Return to Solar System
            </button>

          </div>
        )}

      </div>

      <p className="explorer-instructions">
        Drag to rotate · Scroll to zoom · Click a planet to track
      </p>

      <p className="explorer-instructions">
        Explore the simulated asteroid belt between Mars and Jupiter.
      </p>

      <p className="explorer-instructions">
        Click the fullscreen icon for immersive exploration.
        Press Esc to exit.
      </p>

      <p className="explorer-instructions">
        Planet sizes, distances, asteroid positions and orbital
        speeds are not to scale.
      </p>

      <p className="explorer-instructions">
        Planetary textures by{" "}

        <a
          href="https://www.solarsystemscope.com/textures/"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "#a78bfa" }}
        >
          Solar System Scope
        </a>

        {" "}(CC BY 4.0) and{" "}

        <a
          href="https://github.com/turban/webgl-earth"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "#a78bfa" }}
        >
          Turban WebGL Earth
        </a>.
      </p>

    </section>
  );
}
