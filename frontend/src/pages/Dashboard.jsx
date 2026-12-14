import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Users,
  Orbit,
  Rocket,
  Ticket,
  BarChart3
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import QuizHistory from "../components/QuizHistory";

export default function Dashboard() {

  const {
    user,
    isAdmin,
    loading: authLoading
  } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    let active = true;

    async function loadDashboard() {

      if (authLoading) return;

      setLoading(true);
      setError("");
      setDashboard(null);
      setReservations([]);

      try {

        if (!user) return;

        if (isAdmin) {

          const response = await api.get("/dashboard/admin");

          if (active) {
            setDashboard(response.data);
          }

        } else {

          const [bookingResponse, missionResponse] =
            await Promise.all([
              api.get("/missions/my-reservations"),
              api.get("/missions")
            ]);

          const missions = missionResponse.data.data;

          const bookings = bookingResponse.data.data.map(
            booking => ({
              ...booking,
              mission: missions.find(
                mission => mission._id === booking.missionId
              )
            })
          );

          if (active) {
            setReservations(bookings);
          }

        }

      } catch (error) {

        if (active) {
          setError(
            error.response?.data?.message ||
            "Unable to load dashboard."
          );
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }

    }

    loadDashboard();

    return () => {
      active = false;
    };

  }, [user, isAdmin, authLoading]);

  if (authLoading || loading) {
    return (
      <section className="dashboard-page">
        <h2>Loading dashboard...</h2>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="dashboard-page">

        <h1>Your Dashboard</h1>

        <p>Please login to access your dashboard.</p>

        <Link className="login-btn" to="/login">
          Login
        </Link>

      </section>
    );
  }

  const stats = dashboard?.statistics;

  return (

    <section className="dashboard-page">

      <p className="tagline">
        {isAdmin ? "ADMIN CONTROL CENTER" : "EXPLORER PROFILE"}
      </p>

      <h1>
        {isAdmin ? "Admin Dashboard" : "Explorer Dashboard"}
      </h1>

      <p>Welcome, {user.name}</p>

      {error && <p role="alert">{error}</p>}

      {isAdmin ? (

        dashboard && (

          <>

            <div className="dashboard-grid">

              <div className="dashboard-card">
                <Users size={30} />
                <h2>{stats.totalUsers}</h2>
                <p>Total Users</p>
              </div>

              <div className="dashboard-card">
                <Orbit size={30} />
                <h2>
                  {stats.totalObjects.toLocaleString()}
                </h2>
                <p>Celestial Objects</p>
              </div>

              <div className="dashboard-card">
                <Rocket size={30} />
                <h2>{stats.totalMissions}</h2>
                <p>Total Missions</p>
              </div>

              <div className="dashboard-card">
                <Ticket size={30} />
                <h2>{stats.totalReservations}</h2>
                <p>Total Reservations</p>
              </div>

            </div>

            <div className="dashboard-panel">

              <h2>
                <BarChart3 size={24} />
                Celestial Object Distribution
              </h2>

              {dashboard.objectsByType.map(item => (

                <div
                  className="analytics-item"
                  key={item._id}
                >

                  <div className="analytics-label">

                    <span>{item._id}</span>

                    <span>
                      {item.total.toLocaleString()}
                    </span>

                  </div>

                  <div className="analytics-track">

                    <div
                      className="analytics-fill"
                      style={{
                        width: `${
                          item.total /
                          Math.max(stats.totalObjects, 1) *
                          100
                        }%`
                      }}
                    />

                  </div>

                </div>

              ))}

            </div>

            <div className="dashboard-panel">

              <h2>
                <Rocket size={24} />
                Popular Missions
              </h2>

              {dashboard.popularMissions.length === 0 ? (

                <p>No mission reservations yet.</p>

              ) : (

                dashboard.popularMissions.map(mission => (

                  <div
                    className="analytics-mission"
                    key={mission.title}
                  >

                    <div>
                      <h3>{mission.title}</h3>
                      <p>{mission.destination}</p>
                    </div>

                    <span>
                      {mission.totalBookings} Bookings
                    </span>

                  </div>

                ))

              )}

            </div>

          </>

        )

      ) : (

        <>

          <div className="dashboard-grid">

            <div className="dashboard-card">
              <Ticket size={30} />
              <h2>{reservations.length}</h2>
              <p>My Reservations</p>
            </div>

          </div>

          <div className="dashboard-panel">

            <h2>
              <Rocket size={24} />
              My Space Missions
            </h2>

            {reservations.length === 0 ? (

              <p>You have not reserved any missions yet.</p>

            ) : (

              reservations.map(booking => (

                <div
                  className="analytics-mission"
                  key={booking._id}
                >

                  <div>

                    <h3>
                      {booking.mission?.title || "Space Mission"}
                    </h3>

                    <p>
                      {booking.mission?.destination}
                    </p>

                    <p>
                      {new Date(
                        booking.createdAt
                      ).toLocaleDateString()}
                    </p>

                  </div>

                  <span>
                    {booking.status || "Confirmed"}
                  </span>

                </div>

              ))

            )}

            <Link className="login-btn" to="/missions">
              Explore Missions
            </Link>

          </div>

        </>

      )}

      {/* Quiz Performance Section */}

      <QuizHistory />

    </section>

  );
}