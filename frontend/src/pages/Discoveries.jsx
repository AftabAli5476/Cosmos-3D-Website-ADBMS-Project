
import { useState, useEffect } from "react";
import {
  Search,
  Telescope,
  ChevronLeft,
  ChevronRight,
  ExternalLink
} from "lucide-react";

import api from "../services/api";

const categories = [
  "Galaxy",
  "Earth",
  "Mars",
  "Nebula",
  "Saturn",
  "Black Hole",
  "James Webb",
  "Moon"
];

export default function Discoveries() {
  const [search, setSearch] = useState("galaxy");
  const [query, setQuery] = useState("galaxy");
  const [images, setImages] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const totalPages = Math.min(
    1000,
    Math.max(1, Math.ceil(total / 12))
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadImages() {
      setLoading(true);
      setError("");
      setImages([]);

      try {
        const response = await api.get("/nasa/images", {
          params: { q: query, page },
          timeout: 30000,
          signal: controller.signal
        });

        if (!controller.signal.aborted) {
          setImages(response.data.data || []);
          setTotal(response.data.total || 0);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError("Unable to load NASA images. Please try again.");
          setTotal(0);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadImages();

    return () => controller.abort();
  }, [query, page, retry]);

  function handleSearch(event) {
    event.preventDefault();

    const value = search.trim();

    if (!value) return;

    setPage(1);
    setQuery(value);
    setRetry((previous) => previous + 1);
  }

  function selectCategory(category) {
    setSearch(category);
    setQuery(category);
    setPage(1);
  }

  return (
    <section className="discoveries-page">

      <div className="discoveries-heading">

        <Telescope size={45} color="#a78bfa" />

        <p className="tagline">
          EXPLORE THE REAL UNIVERSE
        </p>

        <h1>NASA Discoveries</h1>

        <p>
          Discover extraordinary images from NASA's
          space exploration archive.
        </p>

      </div>

      <form
        className="nasa-search"
        onSubmit={handleSearch}
      >
        <Search size={22} />

        <input
          type="text"
          placeholder="Search galaxies, planets, nebulae..."
          value={search}
          maxLength={100}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />

        <button type="submit">
          Search
        </button>
      </form>

      <div className="nasa-categories">

        {categories.map((category) => (
          <button
            key={category}
            className={
              query.toLowerCase() === category.toLowerCase()
                ? "active"
                : ""
            }
            onClick={() => selectCategory(category)}
          >
            {category}
          </button>
        ))}

      </div>

      {!loading && !error && (
        <div className="nasa-results">
          {total.toLocaleString()} results for "{query}"
        </div>
      )}

      {loading && (
        <div className="cosmos-loading">
          <div className="cosmos-spinner"></div>
          <h2>Connecting to NASA...</h2>
          <p>Discovering the universe</p>
        </div>
      )}

      {error && (
        <div className="nasa-error">
          <p>{error}</p>

          <button
            onClick={() =>
              setRetry((previous) => previous + 1)
            }
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && images.length === 0 && (
        <p className="nasa-results">
          No images found. Try another search.
        </p>
      )}

      {!loading && !error && (
        <div className="nasa-grid">

          {images.map((item) => (
            <article
              className="nasa-card"
              key={item.id}
            >

              <div className="nasa-image">

                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />

                <span className="nasa-source">
                  NASA ARCHIVE
                </span>

              </div>

              <div className="nasa-content">

                <h2>{item.title}</h2>

                <p className="nasa-description">
                  {item.description || "No description available."}
                </p>

                <div className="nasa-meta">

                  <span>
                    {item.date
                      ? new Date(item.date).toLocaleDateString()
                      : "Date unavailable"}
                  </span>

                  <span>{item.center || "NASA"}</span>

                </div>

                <p className="nasa-credit">
                  Credit: {item.credit}
                </p>

                <a
                  href={`https://images.nasa.gov/details/${encodeURIComponent(item.id)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nasa-view-btn"
                >
                  View on NASA
                  <ExternalLink size={16} />
                </a>

              </div>

            </article>
          ))}

        </div>
      )}

      {!loading && !error && total > 0 && (
        <div className="nasa-pagination">

          <button
            disabled={page <= 1}
            onClick={() => setPage((previous) => previous - 1)}
          >
            <ChevronLeft size={18} />
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            disabled={page >= totalPages}
            onClick={() => setPage((previous) => previous + 1)}
          >
            Next
            <ChevronRight size={18} />
          </button>

        </div>
      )}

      <p className="nasa-footer">
        Images and information provided by NASA's Image
        and Video Library. Individual media credits apply.
        COSMOS 3D is an independent educational project.
      </p>

    </section>
  );
}
