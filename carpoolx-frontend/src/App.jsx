import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import PrivateRoute from "./routes/PrivateRoute";
import CreateRide from "./pages/CreateRide";
import AvailableRides from "./pages/AvailableRides";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import MyRides from "./pages/MyRides";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/rides/create"
        element={
          <PrivateRoute>
            <CreateRide />
          </PrivateRoute>
        }
      />
      <Route
        path="/rides/available"
        element={
          <PrivateRoute>
            <AvailableRides />
          </PrivateRoute>
        }
      />
      <Route
        path="/rides/my"
        element={
          <PrivateRoute>
            <MyRides />
          </PrivateRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <Profile />
          </PrivateRoute>
        }
      />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}

export default App;
