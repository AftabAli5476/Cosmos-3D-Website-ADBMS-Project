
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import StarBackground from "./components/StarBackground";
import Navbar from "./components/Navbar";
import "./App.css";

// Lazy-loaded Pages

const Home = lazy(() => import("./pages/Home"));
const Explorer = lazy(() => import("./pages/Explorer"));
const Galaxy = lazy(() => import("./pages/Galaxy"));
const BlackHole = lazy(() => import("./pages/BlackHole"));
const Planets = lazy(() => import("./pages/Planets"));
const Catalog = lazy(() => import("./pages/Catalog"));
const Discoveries = lazy(() => import("./pages/Discoveries"));
const Missions = lazy(() => import("./pages/Missions"));
const Quiz = lazy(() => import("./pages/Quiz"));
const Assistant = lazy(() => import("./pages/Assistant"));
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));

// Loading Screen

function LoadingScreen() {
  return (
    <div className="cosmos-loading">
      <div className="cosmos-spinner"></div>

      <h2>Loading Universe...</h2>

      <p>Preparing your space exploration</p>
    </div>
  );
}

// Main Application

function App() {
  return (
    <BrowserRouter>
      <div className="cosmos">

        <StarBackground />

        <Navbar />

        <Suspense fallback={<LoadingScreen />}>

          <Routes>

            <Route path="/" element={<Home />} />

            <Route path="/explore" element={<Explorer />} />

            <Route path="/galaxy" element={<Galaxy />} />

            <Route path="/blackhole" element={<BlackHole />} />

            <Route path="/planets" element={<Planets />} />

            <Route path="/catalog" element={<Catalog />} />

            <Route
              path="/discoveries"
              element={<Discoveries />}
            />

            <Route path="/missions" element={<Missions />} />

            <Route path="/quiz" element={<Quiz />} />

            <Route path="/assistant" element={<Assistant />} />

            <Route path="/login" element={<Login />} />

            <Route path="/dashboard" element={<Dashboard />} />

            {/* Page Not Found */}

            <Route
              path="*"
              element={
                <section className="coming-soon">
                  <h1>404 — Page Not Found</h1>
                </section>
              }
            />

          </Routes>

        </Suspense>

      </div>
    </BrowserRouter>
  );
}

export default App;
