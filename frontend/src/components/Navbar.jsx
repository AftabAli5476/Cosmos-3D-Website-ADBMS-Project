
import { Orbit, LogOut, UserCircle } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {

  const { user, logout, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="navbar">

      <Link className="logo" to="/">
        <Orbit size={32} />
        COSMOS<span>3D</span>
      </Link>

      <div className="nav-links">

        <NavLink to="/" end>
          Home
        </NavLink>

        <NavLink to="/explore">
          Explore
        </NavLink>

        <NavLink to="/galaxy">
          Galaxy
        </NavLink>

        <NavLink to="/blackhole">
          Black Hole
        </NavLink>

        <NavLink to="/planets">
          Planets
        </NavLink>

        <NavLink to="/catalog">
          Catalog
        </NavLink>

        <NavLink to="/discoveries">
          Discoveries
        </NavLink>

        <NavLink to="/missions">
          Missions
        </NavLink>

        <NavLink to="/quiz">
          Quiz
        </NavLink>

        <NavLink to="/assistant">
          AI Assistant
        </NavLink>

        <NavLink to="/dashboard">
          Dashboard
        </NavLink>

      </div>

      {!loading && (
        user ? (

          <div className="nav-user">

            <UserCircle size={25} />

            <div className="nav-user-info">

              <span>{user.name}</span>

              <small>
                {isAdmin ? "Administrator" : "Explorer"}
              </small>

            </div>

            <button
              className="logout-btn"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={18} />
            </button>

          </div>

        ) : (

          <Link className="login-btn" to="/login">
            Login
          </Link>

        )
      )}

    </nav>
  );
}
