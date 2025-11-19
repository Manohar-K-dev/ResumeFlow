import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
// Components
import Navbar from "../components/Navbar.jsx";
import Loader from "../components/Loader.jsx";
// Pages
import Login from "./Login.jsx";

const Layout = () => {
  const { user, loading } = useSelector((state) => state.auth);

  if (loading) {
    return <Loader />;
  }

  return (
    <div>
      {user ? (
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Outlet />
        </div>
      ) : (
        <Login />
      )}
    </div>
  );
};

export default Layout;
