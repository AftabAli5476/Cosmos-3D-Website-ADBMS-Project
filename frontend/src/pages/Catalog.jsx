import { useState, useEffect } from "react";
import {
  Search,
  Orbit,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import api from "../services/api";

export default function Catalog() {

  const [objects, setObjects] = useState([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const limit = 20;

  useEffect(() => {

    const controller = new AbortController();

    setLoading(true);
    setError("");

    const timer = setTimeout(async () => {

      try {

        const response = await api.get("/celestial", {
          params: {
            page,
            limit,
            search,
            type
          },
          signal: controller.signal
        });

        setObjects(response.data.data);
        setTotal(response.data.total);
        setTotalPages(response.data.totalPages);

      } catch (error) {

        if (!controller.signal.aborted) {
          setError("Unable to load celestial objects.");
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };

  }, [page, search, type]);

  return (

    <section className="catalog-page">

      <p className="tagline">COSMIC DATABASE</p>

      <h1>Celestial Catalog</h1>

      <p>
        Explore our simulated astronomical database.
      </p>

      <div className="catalog-controls">

        <div className="catalog-search">

          <Search size={20} />

          <input
            placeholder="Search celestial objects..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />

        </div>

        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setPage(1);
          }}
        >

          <option value="">All Categories</option>
          <option value="Star">Stars</option>
          <option value="Planet">Planets</option>
          <option value="Galaxy">Galaxies</option>
          <option value="Nebula">Nebulae</option>
          <option value="Asteroid">Asteroids</option>
          <option value="Comet">Comets</option>

        </select>

      </div>

      <p className="catalog-count">
        {total.toLocaleString()} records found
      </p>

      {loading ? (

        <p>Loading celestial objects...</p>

      ) : error ? (

        <p role="alert">{error}</p>

      ) : objects.length === 0 ? (

        <p>No matching objects found.</p>

      ) : (

        <div className="catalog-table-wrapper">

          <table className="catalog-table">

            <thead>

              <tr>
                <th>Object Name</th>
                <th>Type</th>
                <th>Distance</th>
                <th>Temperature</th>
                <th>Discovery Year</th>
              </tr>

            </thead>

            <tbody>

              {objects.map((object) => (

                <tr key={object._id}>

                  <td>
                    <Orbit size={17} />
                    {object.name}
                  </td>

                  <td>{object.type}</td>

                  <td>
                    {object.distance?.toLocaleString()}
                  </td>

                  <td>
                    {object.temperature?.toLocaleString()}
                  </td>

                  <td>{object.discoveredYear}</td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

      <div className="catalog-pagination">

        <button
          disabled={page <= 1 || loading}
          onClick={() => setPage(page - 1)}
        >
          <ChevronLeft size={18} />
          Previous
        </button>

        <span>
          Page {page} of {Math.max(totalPages, 1)}
        </span>

        <button
          disabled={page >= totalPages || loading}
          onClick={() => setPage(page + 1)}
        >
          Next
          <ChevronRight size={18} />
        </button>

      </div>

      <p className="catalog-notice">
        Educational demonstration: catalog records
        contain synthetic data, not verified astronomical
        measurements.
      </p>

    </section>
  );
}