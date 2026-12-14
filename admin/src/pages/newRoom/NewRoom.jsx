import "./newRoom.scss";
import Sidebar from "../../components/sidebar/Sidebar";
import Navbar from "../../components/navbar/Navbar";
import { useState, useEffect } from "react";
import { roomInputs } from "../../formSource";
import axios from "axios";

const API_URL =
  process.env.REACT_APP_API_URL ||
  "https://stayvora-backend.onrender.com/api";

const NewRoom = () => {
  const [info, setInfo] = useState({});
  const [hotelId, setHotelId] = useState("");
  const [hotelName, setHotelName] = useState("");
  const [rooms, setRooms] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const getLoggedInProperty = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user?.hotelId) return;

        setHotelId(user.hotelId);
        const res = await axios.get(`${API_URL}/hotels/admin/profile`, {
          withCredentials: true,
        });
        setHotelName(res.data?.name || "");
      } catch (error) {
        console.log(
          "PROPERTY FETCH ERROR:",
          error.response?.data || error.message
        );
      }
    };

    getLoggedInProperty();
  }, []);

  const handleChange = (e) => {
    setInfo((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };

  const handleClick = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      const roomNumbers = rooms
        .split(",")
        .map((room) => ({ number: Number(room.trim()) }))
        .filter((room) => !isNaN(room.number) && room.number > 0);

      if (!hotelId) {
        alert("Hotel information not found. Please login again!");
        return;
      }

      if (roomNumbers.length === 0) {
        alert("Please enter at least one valid room number!");
        return;
      }

      await axios.post(
        `${API_URL}/rooms/${hotelId}`,
        { ...info, roomNumbers },
        { withCredentials: true }
      );

      alert("Room has been created successfully!");
      setRooms("");
    } catch (error) {
      alert(error.response?.data?.message || "Room creation failed!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-shell">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="admin-main">
        <Navbar onMenuClick={() => setMobileMenuOpen(true)} />

        <div className="admin-content">
          <div className="admin-page-header">
            <div>
              <h1>Add new rooms</h1>
              <p>Configure room categories and room numbers for your property.</p>
            </div>
          </div>

          <div className="sv-room-card">
            <form onSubmit={handleClick} className="sv-form-grid">
              {roomInputs.map((input) => (
                <div className="sv-field" key={input.id}>
                  <label htmlFor={input.id}>{input.label}</label>
                  <input
                    id={input.id}
                    type={input.type}
                    placeholder={input.placeholder}
                    onChange={handleChange}
                  />
                </div>
              ))}

              <div className="sv-field">
                <label htmlFor="propertyName">Your property</label>
                <input
                  id="propertyName"
                  type="text"
                  value={hotelName || "Loading..."}
                  readOnly
                />
              </div>

              <div className="sv-field full">
                <label htmlFor="roomNumbers">Room numbers (comma-separated)</label>
                <textarea
                  id="roomNumbers"
                  rows={3}
                  value={rooms}
                  onChange={(e) => setRooms(e.target.value)}
                  placeholder="101, 102, 103, 201"
                />
              </div>

              <div className="sv-field full">
                <button type="submit" className="sv-btn-primary" disabled={submitting}>
                  {submitting ? "Creating rooms..." : "Create rooms"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewRoom;
