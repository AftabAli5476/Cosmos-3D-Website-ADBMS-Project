import { useState, useEffect } from "react";
import { Rocket, Clock, Users, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Missions() {

  const [missions, setMissions] = useState([]);
  const [reserved, setReserved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [message, setMessage] = useState("");

  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  async function loadMissions() {

    const response = await api.get("/missions");
    setMissions(response.data.data);

  }

  async function loadReservations() {

    const response = await api.get(
      "/missions/my-reservations"
    );

    setReserved(
      response.data.data.map(
        (reservation) => reservation.missionId
      )
    );
  }

  useEffect(() => {

    if (authLoading) return;

    async function loadData() {

      setLoading(true);
      setReserved([]);
      setMessage("");

      try {

        await loadMissions();

        if (user) {
          await loadReservations();
        }

      } catch (error) {

        setMessage("Unable to load space missions.");

      } finally {

        setLoading(false);

      }
    }

    loadData();

  }, [user, authLoading]);

  async function reserveMission(missionId) {

    if (!user) {
      navigate("/login");
      return;
    }

    setBooking(missionId);
    setMessage("");

    try {

      await api.post(`/missions/${missionId}/reserve`);

      setReserved((previous) => [
        ...previous,
        missionId
      ]);

      setMessage("Mission reserved successfully!");

      await loadMissions();

    } catch (error) {

      setMessage(
        error.response?.data?.message ||
        "Unable to reserve mission."
      );

      try {
        await loadMissions();
        await loadReservations();
      } catch {
        // Keep the original error message.
      }

    } finally {

      setBooking(null);

    }
  }

  const totalSeats = missions.reduce(
    (total, mission) => total + mission.availableSeats,
    0
  );

  return (

    <section className="missions-page">

      <p className="tagline">EXPLORE THE UNKNOWN</p>

      <h1>Space Missions</h1>

      <p>
        Reserve your seat for an exciting virtual
        journey through the solar system.
      </p>

      <div className="mission-summary">

        <span>
          <Rocket size={20} />
          {missions.length} Missions
        </span>

        <span>
          <Users size={20} />
          {totalSeats} Available Seats
        </span>

        <span>
          <CheckCircle size={20} />
          {reserved.length} Reserved
        </span>

      </div>

      {message && (
        <div className="mission-message" role="status">
          {message}
        </div>
      )}

      {loading ? (

        <p>Loading space missions...</p>

      ) : (

        <div className="missions-grid">

          {missions.map((mission) => {

            const isReserved = reserved.includes(
              mission._id
            );

            return (

              <div
                className="mission-card"
                key={mission._id}
              >

                <div className="mission-image">

                  <img
                    className="planet-sphere"
                    src={mission.image}
                    alt={mission.destination}
                  />

                </div>

                <div className="mission-content">

                  <p className="tagline">
                    {mission.destination}
                  </p>

                  <h2>{mission.title}</h2>

                  <p>
                    Experience a virtual exploration
                    of {mission.destination}.
                  </p>

                  <div className="mission-stat">

                    <Clock size={18} />

                    {mission.duration}

                  </div>

                  <div className="mission-stat">

                    <Users size={18} />

                    {mission.availableSeats} Seats Available

                  </div>

                  <button
                    className="reserve-btn"
                    disabled={
                      isReserved ||
                      mission.availableSeats === 0 ||
                      booking !== null
                    }
                    onClick={() =>
                      reserveMission(mission._id)
                    }
                  >

                    {isReserved
                      ? "Reserved"
                      : mission.availableSeats === 0
                        ? "Fully Booked"
                        : booking === mission._id
                          ? "Reserving..."
                          : "Reserve Mission"}

                  </button>

                </div>

              </div>
            );
          })}

        </div>
      )}

    </section>
  );
}