import { useContext, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import "./login.scss";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL =
  process.env.REACT_APP_API_URL ||
  "https://stayvora-backend.onrender.com/api";

const Login = () => {
  const [credentials, setCredential] = useState({
    hotel: "",
    password: "",
  });

  const { error, loading, dispatch } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredential((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };

  const handleClick = async (e) => {
    e.preventDefault();

    dispatch({ type: "LOGIN_START" });

    try {
      const res = await axios.post(
        `${API_URL}/hotels/admin/login`,
        credentials,
        { withCredentials: true }
      );

      if (res.data.isAdmin) {
        dispatch({
          type: "LOGIN_SUCCESS",
          payload: {
            ...res.data.details,
            isAdmin: true,
            hotelId: res.data.details.hotelId,
            hotelName: res.data.details.hotelName,
          },
        });
        navigate("/");
      } else {
        dispatch({
          type: "LOGIN_FAILURE",
          payload: { message: "You are not allowed" },
        });
      }
    } catch (err) {
      dispatch({
        type: "LOGIN_FAILURE",
        payload: err.response?.data || {
          message: "Invalid property credentials",
        },
      });
    }
  };

  return (
    <div className="login">
      <div className="lContainer">
        <div className="loginHeader">
          <span className="brandMark">stayvora</span>
          <h1>Admin portal</h1>
          <p>Sign in with your property ID or name to manage bookings and stays.</p>
        </div>

        <form onSubmit={handleClick}>
          <div className="fieldGroup">
            <label htmlFor="hotel">Property ID or Name</label>
            <input
              type="text"
              placeholder="e.g. The Marigold House"
              id="hotel"
              value={credentials.hotel}
              onChange={handleChange}
              className="lInput"
            />
          </div>

          <div className="fieldGroup">
            <label htmlFor="password">Property Password</label>
            <input
              type="password"
              placeholder="Enter property password"
              id="password"
              value={credentials.password}
              onChange={handleChange}
              className="lInput"
            />
          </div>

          {error && (
            <div className="loginError">
              {error.message || "Login failed"}
            </div>
          )}

          <button type="submit" className="lButton" disabled={loading}>
            {loading ? "Signing in..." : "Sign in to dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
