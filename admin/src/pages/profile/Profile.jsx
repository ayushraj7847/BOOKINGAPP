import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../../components/sidebar/Sidebar";
import Navbar from "../../components/navbar/Navbar";
import "./profile.scss";

const API_URL =
  process.env.REACT_APP_API_URL ||
  "https://stayvora-backend.onrender.com/api";

const Profile = () => {
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const getHotelProfile = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user?.hotelId) {
          setError("Hotel information not found. Please login again.");
          setLoading(false);
          return;
        }
        const res = await axios.get(`${API_URL}/hotels/admin/profile`, {
          withCredentials: true,
        });
        setHotel(res.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load hotel profile."
        );
      } finally {
        setLoading(false);
      }
    };

    getHotelProfile();
  }, []);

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
              <h1>Property profile</h1>
              <p>View your active Stayvora property configuration.</p>
            </div>
          </div>

          {loading && (
            <div className="profileCard">
              <p>Loading property details...</p>
            </div>
          )}

          {!loading && error && (
            <div className="profileCard">
              <p className="profileError">{error}</p>
            </div>
          )}

          {!loading && !error && hotel && (
            <div className="profileCard">
              <div className="profileTop">
                <div className="profileAvatar">
                  {hotel?.name?.charAt(0)?.toUpperCase() || "S"}
                </div>
                <div>
                  <h2>{hotel?.name || "Property"}</h2>
                  <p>{hotel?.city || "Location not specified"}</p>
                </div>
              </div>

              <div className="profileGrid">
                <div className="profileItem">
                  <span>Property Name</span>
                  <strong>{hotel?.name || "N/A"}</strong>
                </div>
                <div className="profileItem">
                  <span>Property Type</span>
                  <strong>{hotel?.type || "N/A"}</strong>
                </div>
                <div className="profileItem">
                  <span>City</span>
                  <strong>{hotel?.city || "N/A"}</strong>
                </div>
                <div className="profileItem">
                  <span>Address</span>
                  <strong>{hotel?.address || "N/A"}</strong>
                </div>
                <div className="profileItem">
                  <span>Distance</span>
                  <strong>{hotel?.distance || "N/A"}</strong>
                </div>
                <div className="profileItem">
                  <span>Rating</span>
                  <strong>
                    {hotel?.rating !== undefined ? `${hotel.rating} / 5` : "N/A"}
                  </strong>
                </div>
                <div className="profileItem">
                  <span>Nightly Rate</span>
                  <strong>₹{Number(hotel?.cheapestPrice || 0).toLocaleString("en-IN")}</strong>
                </div>
                <div className="profileItem">
                  <span>Featured</span>
                  <strong>{hotel?.featured ? "Yes" : "No"}</strong>
                </div>
              </div>

              <div className="profileDescription">
                <span>Description</span>
                <p>{hotel?.desc || "No description provided."}</p>
              </div>

              {hotel?.photos?.length > 0 && (
                <div className="profilePhotos">
                  <h3>Property photos</h3>
                  <div className="photosGrid">
                    {hotel.photos.map((photo, index) => (
                      <img
                        key={index}
                        src={photo}
                        alt={`${hotel.name} ${index + 1}`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
