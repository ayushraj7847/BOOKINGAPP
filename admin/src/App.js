import Home from "./pages/home/Home";
import Login from "./pages/login/Login";
import List from "./pages/list/List";
import Single from "./pages/single/Single";
import New from "./pages/new/New";
import NewRoom from "./pages/newRoom/NewRoom";
import NewHotel from "./pages/newHotel/NewHotel";
import Profile from "./pages/profile/Profile";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { userInputs } from "./formSource";
import "./style/dark.scss";
import "./style/stayvora.scss";

import { useContext, useEffect, useState } from "react";
import { AuthContext } from "./context/AuthContext";
import { DarkModeContext } from "./context/darkModeContext";

import {
  hotelColumns,
  roomColumns,
  userColumns,
  bookingColumns,
} from "./datatablesource";

function App() {
  const { darkMode } = useContext(DarkModeContext);
  const { dispatch: authDispatch } = useContext(AuthContext);
  const [sessionChecked, setSessionChecked] = useState(false);

  useEffect(() => {
    const sessionStarted = sessionStorage.getItem("stayvora_admin_session");

    if (!sessionStarted) {
      localStorage.removeItem("user");
      authDispatch({ type: "LOGOUT" });
      sessionStorage.setItem("stayvora_admin_session", "true");
    }

    setSessionChecked(true);
  }, [authDispatch]);

  const ProtectedRoute = ({ children }) => {
    const { user } = useContext(AuthContext);

    if (!user || !user.isAdmin) {
      return <Navigate to="/login" />;
    }

    return children;
  };

  if (!sessionChecked) {
    return null;
  }

  return (
    <div className={darkMode ? "app dark stayvora-admin" : "app stayvora-admin"}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />

          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <List columns={userColumns} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users/:userId"
            element={
              <ProtectedRoute>
                <Single />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users/new"
            element={
              <ProtectedRoute>
                <New inputs={userInputs} title="Add New User" />
              </ProtectedRoute>
            }
          />

          <Route
            path="/hotels"
            element={
              <ProtectedRoute>
                <List columns={hotelColumns} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hotels/:hotelId"
            element={
              <ProtectedRoute>
                <Single />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hotels/new"
            element={
              <ProtectedRoute>
                <NewHotel />
              </ProtectedRoute>
            }
          />

          <Route
            path="/rooms"
            element={
              <ProtectedRoute>
                <List columns={roomColumns} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/rooms/:hotelId"
            element={
              <ProtectedRoute>
                <Single />
              </ProtectedRoute>
            }
          />
          <Route
            path="/rooms/new"
            element={
              <ProtectedRoute>
                <NewRoom />
              </ProtectedRoute>
            }
          />

          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <List columns={bookingColumns} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
