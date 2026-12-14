import { useState } from "react";
import { Search, Globe, ArrowRight, X } from "lucide-react";

const planets = [
  {
    name: "Mercury",
    type: "Rocky Planet",
    image: "/textures/mercury.jpg",
    temperature: "167°C",
    gravity: "3.7 m/s²",
    diameter: "4,879 km",
    distance: "57.9 million km",
    year: "88 days",
    moons: 0,
    description: "The smallest planet and closest to the Sun."
  },
  {
    name: "Venus",
    type: "Rocky Planet",
    image: "/textures/venus.jpg",
    temperature: "464°C",
    gravity: "8.87 m/s²",
    diameter: "12,104 km",
    distance: "108.2 million km",
    year: "225 days",
    moons: 0,
    description: "The hottest planet due to its thick atmosphere."
  },
  {
    name: "Earth",
    type: "Rocky Planet",
    image: "/textures/earth.jpg",
    temperature: "15°C",
    gravity: "9.81 m/s²",
    diameter: "12,742 km",
    distance: "149.6 million km",
    year: "365.25 days",
    moons: 1,
    description: "Our home and the only known planet supporting life."
  },
  {
    name: "Mars",
    type: "Rocky Planet",
    image: "/textures/mars.jpg",
    temperature: "-65°C",
    gravity: "3.71 m/s²",
    diameter: "6,779 km",
    distance: "227.9 million km",
    year: "687 days",
    moons: 2,
    description: "The Red Planet, famous for its dusty surface."
  },
  {
    name: "Jupiter",
    type: "Gas Giant",
    image: "/textures/jupiter.jpg",
    temperature: "-110°C",
    gravity: "24.79 m/s²",
    diameter: "139,820 km",
    distance: "778.6 million km",
    year: "11.86 Earth years",
    moons: "Many",
    description: "The largest planet, famous for its Great Red Spot."
  },
  {
    name: "Saturn",
    type: "Gas Giant",
    image: "/textures/saturn.jpg",
    temperature: "-140°C",
    gravity: "10.44 m/s²",
    diameter: "116,460 km",
    distance: "1.43 billion km",
    year: "29.4 Earth years",
    moons: "Many",
    description: "A gas giant surrounded by spectacular rings."
  },
  {
    name: "Uranus",
    type: "Ice Giant",
    image: "/textures/uranus.jpg",
    temperature: "-195°C",
    gravity: "8.69 m/s²",
    diameter: "50,724 km",
    distance: "2.87 billion km",
    year: "84 Earth years",
    moons: "Many",
    description: "An ice giant that rotates almost entirely on its side."
  },
  {
    name: "Neptune",
    type: "Ice Giant",
    image: "/textures/neptune.jpg",
    temperature: "-200°C",
    gravity: "11.15 m/s²",
    diameter: "49,244 km",
    distance: "4.5 billion km",
    year: "165 Earth years",
    moons: "Many",
    description: "The most distant planet, known for its powerful winds."
  }
];

export default function Planets() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState(null);

  const categories = [
    "All",
    "Rocky Planet",
    "Gas Giant",
    "Ice Giant"
  ];

  const filteredPlanets = planets.filter((planet) => {
    const matchesSearch = planet.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || planet.type === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <section className="planets-page" id="planet-catalog">

      <div className="planets-heading">
        <p className="tagline">EXPLORE DISTANT WORLDS</p>
        <h1>Discover the Planets</h1>
        <p>Explore the eight planets of our solar system.</p>
      </div>

      {/* Search Bar */}

      <div className="planet-search">
        <Search size={20} />

        <input
          type="text"
          placeholder="Search for a planet..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Category Filters */}

      <div className="planet-filters">
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? "active" : ""}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Planet Cards */}

      <div className="planet-grid">

        {filteredPlanets.map((planet) => (
          <article className="catalog-card" key={planet.name}>

            <div className="catalog-image">
              <div
                className="planet-sphere"
                style={{
                  backgroundImage: `url(${planet.image})`
                }}
              />
            </div>

            <div className="catalog-content">

              <span className="planet-type">
                {planet.type}
              </span>

              <h2>{planet.name}</h2>

              <p>{planet.description}</p>

              <button onClick={() => setSelected(planet)}>
                Explore Planet
                <ArrowRight size={17} />
              </button>

            </div>

          </article>
        ))}

      </div>

      {filteredPlanets.length === 0 && (
        <p className="no-planets">No planets found.</p>
      )}

      {/* Planet Details Modal */}

      {selected && (
        <div
          className="planet-modal-overlay"
          onClick={() => setSelected(null)}
        >

          <div
            className="planet-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.name} details`}
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="close-info"
              aria-label="Close planet details"
              onClick={() => setSelected(null)}
            >
              <X size={24} />
            </button>

            <Globe size={35} color="#a78bfa" />

            <h1>{selected.name}</h1>

            <div
              className="modal-planet-sphere"
              style={{
                backgroundImage: `url(${selected.image})`
              }}
            />

            <p>{selected.description}</p>

            {[
              ["Planet Type", selected.type],
              ["Temperature", selected.temperature],
              ["Gravity", selected.gravity],
              ["Diameter", selected.diameter],
              ["Distance from Sun", selected.distance],
              ["Orbital Period", selected.year],
              ["Moons", selected.moons]
            ].map(([label, value]) => (
              <div className="planet-stat" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}

          </div>

        </div>
      )}

    </section>
  );
}