
import { useState, useRef } from "react";
import {
  Orbit,
  Pause,
  Play,
  RotateCcw
} from "lucide-react";

import BlackHoleScene from "../components/BlackHoleScene";
import FullscreenButton from "../components/FullscreenButton";

export default function BlackHole() {
  const containerRef = useRef(null);

  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [resetKey, setResetKey] = useState(0);

  return (
    <section className="galaxy-page">

      <div className="galaxy-heading">

        <Orbit size={45} color="#ff9d42" />

        <p className="tagline">
          BEYOND THE EVENT HORIZON
        </p>

        <h1>Black Hole Explorer</h1>

        <p>
          Discover one of the most mysterious objects
          in the universe.
        </p>

      </div>

      <div className="galaxy-container" ref={containerRef}>

        <BlackHoleScene
          key={resetKey}
          paused={paused}
          speed={speed}
        />

        <FullscreenButton targetRef={containerRef} />

        <div className="camera-status">
          Black Hole Simulation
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

          <button
            onClick={() =>
              setResetKey((previous) => previous + 1)
            }
          >
            <RotateCcw size={18} />
            Reset View
          </button>

        </div>

      </div>

      <div className="galaxy-stats blackhole-stats">

        <article>
          <h2>Event Horizon</h2>
          <p>
            The boundary beyond which light cannot escape.
          </p>
        </article>

        <article>
          <h2>Accretion Disk</h2>
          <p>
            Hot matter orbiting around a black hole.
          </p>
        </article>

        <article>
          <h2>Time Dilation</h2>
          <p>
            Strong gravity affects the passage of time.
          </p>
        </article>

        <article>
          <h2>12,000</h2>
          <p>Simulated disk particles.</p>
        </article>

      </div>

      <p className="explorer-instructions">
        Drag to rotate · Scroll to zoom · Adjust rotation speed
      </p>

      <p className="explorer-instructions">
        Click the fullscreen icon for immersive exploration.
        Press Esc to exit.
      </p>

      <p className="explorer-instructions">
        Educational visualization only. Gravitational lensing
        and relativistic physics are not simulated.
      </p>

    </section>
  );
}
