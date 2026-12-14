
import { useState, useRef } from "react";
import {
  Orbit,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Compass,
  Radio,
  Gauge,
  MousePointer2,
  Info
} from "lucide-react";

import GalaxyScene from "../components/GalaxyScene";
import FullscreenButton from "../components/FullscreenButton";

export default function Galaxy() {
  const containerRef = useRef(null);

  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [resetKey, setResetKey] = useState(0);

  const statistics = [
    {
      value: "120,000",
      label: "Simulated Stars",
      icon: Sparkles
    },
    {
      value: "04",
      label: "Spiral Arms",
      icon: Orbit
    },
    {
      value: "3D",
      label: "Immersive Environment",
      icon: Compass
    },
    {
      value: "360°",
      label: "Camera Rotation",
      icon: RotateCcw
    }
  ];

  function resetView() {
    setResetKey((previous) => previous + 1);
  }

  return (
    <section className="galaxy-page galaxy-ultra">

      {/* PAGE HEADER */}

      <div className="galaxy-heading">

        <div className="gx-eyebrow">
          <Orbit size={18} />
          DEEP SPACE EXPLORATION
        </div>

        <h1>
          Beyond the <span>Milky Way.</span>
        </h1>

        <p>
          Enter an immersive galactic environment.
          Explore luminous stars, spiral arms and
          the mysterious heart of a galaxy.
        </p>

      </div>

      {/* GALAXY SIMULATION */}

      <div
        className="galaxy-container"
        ref={containerRef}
      >

        <GalaxyScene
          key={resetKey}
          paused={paused}
          speed={speed}
        />

        <FullscreenButton targetRef={containerRef} />

        {/* SIMULATION STATUS */}

        <div className="gx-status">

          <div className="gx-status-top">

            <span
              className={`gx-status-dot ${
                paused ? "gx-paused" : ""
              }`}
            />

            {paused
              ? "SIMULATION PAUSED"
              : "SIMULATION ACTIVE"}

          </div>

          <h3>Spiral Galaxy</h3>

          <small>DEEP SPACE / SECTOR 001</small>

        </div>

        {/* GALACTIC INFORMATION */}

        <div className="gx-information">

          <Radio size={20} />

          <small>GALACTIC OBSERVATORY</small>

          <h3>Spiral Galaxy</h3>

          <div className="gx-info-row">
            <span>Classification</span>
            <strong>Spiral</strong>
          </div>

          <div className="gx-info-row">
            <span>Star Particles</span>
            <strong>120,000</strong>
          </div>

          <div className="gx-info-row">
            <span>Spiral Arms</span>
            <strong>04</strong>
          </div>

          <div className="gx-info-row">
            <span>Simulation Speed</span>
            <strong>{speed}x</strong>
          </div>

        </div>

        {/* SIMULATION CONTROLS */}

        <div className="simulation-controls gx-controls">

          <button
            onClick={() => setPaused((previous) => !previous)}
            aria-label={paused ? "Play simulation" : "Pause simulation"}
          >
            {paused
              ? <Play size={18} />
              : <Pause size={18} />}

            {paused ? "Play" : "Pause"}

          </button>

          <label>

            <Gauge size={17} />

            <span>{speed}x</span>

            <input
              type="range"
              min="0.5"
              max="5"
              step="0.5"
              value={speed}
              aria-label="Simulation speed"
              onChange={(e) =>
                setSpeed(Number(e.target.value))
              }
            />

          </label>

          <button onClick={() => setSpeed(1)}>
            Reset Speed
          </button>

          <button onClick={resetView}>
            <RotateCcw size={17} />
            Reset View
          </button>

        </div>

        {/* CAMERA INSTRUCTIONS */}

        <div className="gx-camera-hint">

          <MousePointer2 size={15} />

          DRAG TO ROTATE · SCROLL TO ZOOM

        </div>

      </div>

      {/* GALAXY STATISTICS */}

      <div className="galaxy-stats gx-stats">

        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <article key={item.label}>

              <Icon size={25} />

              <h2>{item.value}</h2>

              <p>{item.label}</p>

            </article>
          );
        })}

      </div>

      {/* EDUCATIONAL INFORMATION */}

      <div className="gx-about">

        <div className="gx-about-content">

          <p className="gx-eyebrow">
            <Sparkles size={17} />
            UNDERSTANDING THE COSMOS
          </p>

          <h2>
            A universe of stars.
          </h2>

          <p>
            Galaxies are enormous systems of stars,
            gas, dust and dark matter held together
            by gravity. Spiral galaxies feature
            rotating disks and distinctive arms
            surrounding a central bulge.
          </p>

        </div>

        <div className="gx-about-details">

          <article>
            <h3>Galactic Core</h3>
            <p>
              The dense central region of a galaxy,
              containing a large concentration of stars.
            </p>
          </article>

          <article>
            <h3>Spiral Arms</h3>
            <p>
              Regions rich in stars, gas and dust,
              often associated with new star formation.
            </p>
          </article>

          <article>
            <h3>Cosmic Dust</h3>
            <p>
              Tiny particles of matter that absorb
              and scatter light throughout galaxies.
            </p>
          </article>

        </div>

      </div>

      {/* SIMULATION DISCLAIMER */}

      <div className="gx-disclaimer">

        <Info size={18} />

        <p>
          This is a procedural educational simulation.
          Star positions, galaxy structure and rotation
          are illustrative, not an accurate astronomical
          map of the Milky Way.
        </p>

      </div>

    </section>
  );
}
