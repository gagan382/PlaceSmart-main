import { useState, useEffect } from "react";
import { CoordinatorAuthContext } from "./CoordinatorAuthContext";
import apiClient from "../services/apiClient";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";

export default function CoordinatorAuthProvider({ children }) {
  const [isCoordinatorLoggedIn, setIsCoordinatorLoggedIn] = useState(false);
  const [coordinator, setCoordinator] = useState(null);
  const [loading, setLoading] = useState(true);
  let logoutTimer = null; // ⏱ to store auto logout timer

  // ✅ Check if token expired
  const isTokenExpired = (token) => {
    try {
      const decoded = jwtDecode(token);
      return decoded.exp * 1000 < Date.now(); // Compare milliseconds
    } catch (err) {
      return true;
    }
  };

  // ✅ Decode token
  const decodeToken = (token) => {
    try {
      return jwtDecode(token);
    } catch (err) {
      console.error("Invalid coordinator token:", err);
      return null;
    }
  };

  // ✅ Fetch coordinator data
  const fetchCoordinatorData = async (token) => {
    try {
      const res = await apiClient.get("/coordinator/me");
      return res.data.coordinator;
    } catch (err) {
      // 401 is expected when not logged in - don't log it
      if (err.response?.status !== 401) {
        console.error("Error fetching coordinator data:", err);
      }
      return null;
    }
  };

  // ✅ Setup auto logout timer
  const setupAutoLogout = (expTime) => {
    const timeRemaining = expTime * 1000 - Date.now();
    if (timeRemaining > 0) {
      logoutTimer = setTimeout(() => {
        toast.info("Coordinator session expired. Please login again.");
        logoutCoordinator();
      }, timeRemaining);
    }
  };

  // ✅ Logout
  const logoutCoordinator = () => {
    clearTimeout(logoutTimer);
    localStorage.removeItem("coordinatorToken");
    localStorage.removeItem("coordinator");
    setIsCoordinatorLoggedIn(false);
    setCoordinator(null);
  };

  // ✅ On load
  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      const token = localStorage.getItem("coordinatorToken");
      const storedCoordinator = localStorage.getItem("coordinator");
      
      if (token && !isTokenExpired(token)) {
        const decoded = decodeToken(token);
        if (decoded && isMounted) {
          setupAutoLogout(decoded.exp); // ⏱ auto logout after expiry
          
          // Try to fetch full coordinator data
          const fullCoordinator = await fetchCoordinatorData(token);
          
          if (fullCoordinator && isMounted) {
            setIsCoordinatorLoggedIn(true);
            setCoordinator(fullCoordinator);
            localStorage.setItem("coordinator", JSON.stringify(fullCoordinator));
          } else if (storedCoordinator && isMounted) {
            // Fallback to stored coordinator data if API fails
            setIsCoordinatorLoggedIn(true);
            setCoordinator(JSON.parse(storedCoordinator));
          } else if (isMounted) {
            // Still mark as logged in with minimal data if both fail
            setIsCoordinatorLoggedIn(true);
            setCoordinator({ id: decoded.id, email: "coordinator@alumni.com", role: "coordinator" });
          }
        }
      } else {
        logoutCoordinator();
      }

      if (isMounted) setLoading(false);
    };

    initAuth();
    return () => {
      isMounted = false;
      clearTimeout(logoutTimer);
    };
  }, []);

  // ✅ Login
  const loginCoordinator = async (token, coordinatorData = null) => {
    localStorage.setItem("coordinatorToken", token);
    const decoded = decodeToken(token);
    if (decoded) {
      setupAutoLogout(decoded.exp);
      
      // Use provided coordinator data first, then fetch if not provided
      let fullCoordinator = coordinatorData;
      if (!fullCoordinator) {
        fullCoordinator = await fetchCoordinatorData(token);
      }
      
      if (fullCoordinator) {
        setIsCoordinatorLoggedIn(true);
        setCoordinator(fullCoordinator);
        localStorage.setItem("coordinator", JSON.stringify(fullCoordinator));
      } else {
        // Still set logged in with just the token if we have decoded data
        setIsCoordinatorLoggedIn(true);
        setCoordinator({ id: decoded.id, role: "coordinator" });
        localStorage.setItem("coordinator", JSON.stringify({ id: decoded.id, role: "coordinator" }));
      }
    }
  };

  return (
    <CoordinatorAuthContext.Provider
      value={{
        isCoordinatorLoggedIn,
        coordinator,
        loginCoordinator,
        logoutCoordinator,
        loading,
      }}
    >
      {children}
    </CoordinatorAuthContext.Provider>
  );
}
