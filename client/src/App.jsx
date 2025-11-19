import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Toaster } from "react-hot-toast";
// Pages
import Home from "./pages/Home.jsx";
import Layout from "./pages/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ResumeBuilder from "./pages/ResumeBuilder.jsx";
import Preview from "./pages/Preview.jsx";
// Configs
import api from "./configs/api.js";
// features
import { login, setLoading, logout } from "./app/features/authSlice.js";

const App = () => {
  const dispatch = useDispatch();

  const getUserData = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      dispatch(setLoading(false));
      return;
    }

    try {
      const { data } = await api.get("/api/users/data", {
        headers: { Authorization: token },
      });
      if (data.user) {
        dispatch(login({ token, user: data.user }));
      } else {
        // if response doesn't include user, clear token
        localStorage.removeItem("token");
        dispatch(logout());
      }
    } catch (error) {
      // if token invalid or expired, remove it and logout
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        dispatch(logout());
      }
      console.error("Auth check failed:", error.message);
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    getUserData();
  }, []);

  return (
    <>
      <Toaster />
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="app" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="builder/:resumeId" element={<ResumeBuilder />} />
        </Route>

        <Route path="view/:resumeId" element={<Preview />} />
      </Routes>
    </>
  );
};

export default App;
