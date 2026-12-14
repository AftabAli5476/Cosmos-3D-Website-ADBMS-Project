
import {
  ArrowRight,
  ArrowUpRight,
  Orbit,
  Rocket,
  Globe,
  Telescope,
  Sparkles,
  Database,
  Bot,
  ChevronDown,
  Radio,
  Crosshair,
  Compass
} from "lucide-react";

import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import PlanetScene from "../components/PlanetScene";

import "./Home.css";

const destinations = [
  {
    number: "01",
    title: "Solar System",
    category: "PLANETARY EXPLORATION",
    description: "Journey through eight extraordinary worlds in an interactive 3D environment.",
    path: "/explore",
    theme: "solar",
    icon: Orbit
  },
  {
    number: "02",
    title: "Beyond the Stars",
    category: "GALACTIC EXPLORATION",
    description: "Travel beyond our solar system into a rotating galaxy of simulated stars.",
    path: "/galaxy",
    theme: "galaxy",
    icon: Sparkles
  },
  {
    number: "03",
    title: "Black Holes",
    category: "COSMIC MYSTERIES",
    description: "Discover the event horizon and explore a glowing accretion disk.",
    path: "/blackhole",
    theme: "blackhole",
    icon: Orbit
  },
  {
    number: "04",
    title: "NASA Discoveries",
    category: "SPACE ARCHIVES",
    description: "Explore extraordinary images from NASA's space image library.",
    path: "/discoveries",
    theme: "nasa",
    icon: Telescope
  }
];

const services = [
  {
    title: "Space Missions",
    description: "Reserve your place on virtual missions to distant worlds.",
    path: "/missions",
    icon: Rocket
  },
  {
    title: "AI Space Assistant",
    description: "Ask questions and discover the science behind the universe.",
    path: "/assistant",
    icon: Bot
  },
  {
    title: "Celestial Database",
    description: "Explore thousands of simulated celestial objects.",
    path: "/catalog",
    icon: Database
  },
  {
    title: "Planetary Atlas",
    description: "Discover the characteristics of all eight planets.",
    path: "/planets",
    icon: Globe
  }
];

export default function Home() {
  return (
    <main className="cinematic-home">

      {/* CINEMATIC HERO */}

      <section className="ch-hero">

        <div className="ch-nebula" />
        <div className="ch-grid" />

        <div className="ch-scene">
          <PlanetScene />
        </div>

        <div className="ch-hero-shade" />

        <div className="ch-top-hud">
          <span>
            <Radio size={14} />
            EXPLORATION SYSTEM
          </span>

          <span>SECTOR 001 / SOL</span>
        </div>

        <motion.div
          className="ch-hero-content"
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1 }}
        >

          <div className="ch-eyebrow">
            <span className="ch-live-dot" />
            THE NEXT FRONTIER
          </div>

          <h1>
            BEYOND
            <br />
            THE
            <br />
            <span>KNOWN.</span>
          </h1>

          <p className="ch-hero-description">
            The universe is vast. Your curiosity is limitless.
            Experience a new dimension of space exploration.
          </p>

          <div className="ch-actions">

            <Link to="/explore" className="ch-primary-btn">
              Begin Exploration
              <ArrowRight size={20} />
            </Link>

            <Link to="/galaxy" className="ch-secondary-btn">
              <Compass size={18} />
              Discover Galaxy
            </Link>

          </div>

          <div className="ch-hero-meta">
            <span>INTERACTIVE 3D</span>
            <span>AI POWERED</span>
            <span>SPACE EDUCATION</span>
          </div>

        </motion.div>

        <div className="ch-planet-hud">

          <Crosshair size={25} />

          <div>
            <small>CELESTIAL OBJECT / 003</small>
            <h2>EARTH</h2>
            <span>OUR PALE BLUE DOT</span>
          </div>

          <div className="ch-hud-line" />

          <div className="ch-coordinate">
            <span>DIAMETER</span>
            <strong>12,742 KM</strong>
          </div>

          <div className="ch-coordinate">
            <span>ORBITAL PERIOD</span>
            <strong>365.25 DAYS</strong>
          </div>

        </div>

        <a
          className="ch-scroll"
          href="#cosmic-destinations"
        >
          SCROLL TO DISCOVER
          <ChevronDown size={20} />
        </a>

        <div className="ch-hero-index">
          01 <span>/ 04</span>
        </div>

      </section>

      {/* STATISTICS */}

      <section className="ch-statbar">

        {[
          ["08", "PLANETARY WORLDS"],
          ["10K+", "SIMULATED CATALOG OBJECTS"],
          ["03", "IMMERSIVE 3D EXPLORERS"],
          ["AI", "INTELLIGENT ASSISTANT"]
        ].map(([value, label]) => (
          <div className="ch-stat" key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}

      </section>

      {/* DESTINATIONS */}

      <section
        className="ch-section"
        id="cosmic-destinations"
      >

        <motion.div
          className="ch-section-heading"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >

          <div>
            <p className="ch-kicker">
              01 / CHOOSE YOUR DESTINATION
            </p>

            <h2>
              The universe
              <br />
              <span>is yours to explore.</span>
            </h2>
          </div>

          <p>
            From the planets in our neighborhood to the
            mysterious depths of the cosmos.
          </p>

        </motion.div>

        <div className="ch-destination-grid">

          {destinations.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >

                <Link
                  to={item.path}
                  className={`ch-destination ch-${item.theme}`}
                >

                  <div className="ch-card-art" />
                  <div className="ch-card-shade" />

                  <div className="ch-card-top">
                    <span>{item.number} / EXPLORE</span>
                    <Icon size={25} />
                  </div>

                  <div className="ch-card-content">
                    <small>{item.category}</small>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>

                    <span className="ch-card-link">
                      Enter Experience
                      <ArrowUpRight size={18} />
                    </span>
                  </div>

                </Link>

              </motion.div>
            );
          })}

        </div>

      </section>

      {/* FEATURED PLANET */}

      <section className="ch-earth-feature">

        <div className="ch-feature-earth" />

        <motion.div
          className="ch-earth-content"
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >

          <p className="ch-kicker">
            02 / OUR HOME WORLD
          </p>

          <h2>
            One planet.
            <br />
            <span>Infinite stories.</span>
          </h2>

          <p>
            Among billions of worlds, Earth is the only
            planet currently known to support life.
            Discover what makes our home extraordinary.
          </p>

          <div className="ch-earth-stats">

            <div>
              <strong>4.54B</strong>
              <span>YEARS OLD</span>
            </div>

            <div>
              <strong>71%</strong>
              <span>WATER COVERAGE</span>
            </div>

            <div>
              <strong>01</strong>
              <span>NATURAL MOON</span>
            </div>

          </div>

          <Link to="/planets" className="ch-primary-btn">
            Explore Planets
            <ArrowRight size={18} />
          </Link>

        </motion.div>

      </section>

      {/* PLATFORM FEATURES */}

      <section className="ch-section">

        <div className="ch-section-heading">

          <div>
            <p className="ch-kicker">
              03 / EXPLORATION TECHNOLOGY
            </p>

            <h2>
              Built for
              <br />
              <span>the curious.</span>
            </h2>
          </div>

          <p>
            Powerful tools for discovering, learning
            and exploring the cosmos.
          </p>

        </div>

        <div className="ch-service-grid">

          {services.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                to={item.path}
                className="ch-service"
                key={item.title}
              >
                <Icon size={32} />

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <ArrowUpRight size={20} />
              </Link>
            );
          })}

        </div>

      </section>

      {/* FINAL CALL TO ACTION */}

      <section className="ch-final">

        <Orbit size={55} />

        <p className="ch-kicker">
          YOUR JOURNEY STARTS HERE
        </p>

        <h2>
          Stay curious.
          <br />
          <span>Go beyond.</span>
        </h2>

        <Link to="/explore" className="ch-primary-btn">
          Launch Explorer
          <ArrowRight size={20} />
        </Link>

      </section>

      {/* FOOTER */}

      <footer className="ch-footer">

        <div className="ch-footer-brand">
          <Orbit size={32} />
          COSMOS<span>3D</span>
        </div>

        <p>
          An independent interactive space education platform.
        </p>

        <div className="ch-footer-links">
          <Link to="/explore">Explore</Link>
          <Link to="/discoveries">Discoveries</Link>
          <Link to="/assistant">AI Assistant</Link>
        </div>

        <small>
          © {new Date().getFullYear()} COSMOS 3D
        </small>

      </footer>

    </main>
  );
}
