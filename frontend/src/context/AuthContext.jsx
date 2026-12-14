import {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    async function checkAuth() {

      const token = sessionStorage.getItem("cosmosToken");

      if (!token) {
        setLoading(false);
        return;
      }

      try {

        const response = await api.get("/auth/profile");

        setUser(response.data.user);

      } catch (error) {

        sessionStorage.removeItem("cosmosToken");
        setUser(null);

      } finally {
        setLoading(false);
      }
    }

    checkAuth();

  }, []);

  async function login(email, password) {

    const response = await api.post("/auth/login", {
      email,
      password
    });

    sessionStorage.setItem(
      "cosmosToken",
      response.data.token
    );

    setUser(response.data.user);

    return response.data;
  }

  async function register(name, email, password) {

    const response = await api.post("/auth/register", {
      name,
      email,
      password
    });

    return response.data;
  }

  function logout() {

    sessionStorage.removeItem("cosmosToken");
    setUser(null);

  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAdmin: user?.role === "admin"
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}