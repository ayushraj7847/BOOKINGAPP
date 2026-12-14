import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Sidebar from "../../components/sidebar/Sidebar";
import Navbar from "../../components/navbar/Navbar";
import Widget from "../../components/widget/Widget";
import Featured from "../../components/featured/Featured";
import Chart from "../../components/chart/Chart";
import Table from "../../components/table/Table";
import "./home.scss";

const API_URL =
  process.env.REACT_APP_API_URL ||
  "https://stayvora-backend.onrender.com/api";

const Home = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        setLoading(true);
        const [bookingsRes, usersRes, hotelsRes] = await Promise.all([
          axios.get(`${API_URL}/bookings`, { withCredentials: true }),
          axios.get(`${API_URL}/user`, { withCredentials: true }),
          axios.get(`${API_URL}/hotels?min=0&max=999999`, {
            withCredentials: true,
          }),
        ]);

        setBookings(
          Array.isArray(bookingsRes.data)
            ? bookingsRes.data
            : bookingsRes.data?.bookings || []
        );
        setUsers(
          Array.isArray(usersRes.data)
            ? usersRes.data
            : usersRes.data?.users || []
        );
        setHotels(Array.isArray(hotelsRes.data) ? hotelsRes.data : []);
      } catch (err) {
        console.log(
          "ADMIN OVERVIEW ERROR:",
          err.response?.data || err.message
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  const confirmedRevenue = bookings
    .filter((b) => b.status === "Confirmed")
    .reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);

  return (
    <div className="admin-shell">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="admin-main">
        <Navbar onMenuClick={() => setMobileMenuOpen(true)} />

        <div className="admin-content">
          {/* Header matching PDF Page 7 */}
          <div className="admin-page-header">
            <div>
              <h1>Admin overview</h1>
              <p>Manage stays, bookings and platform activity.</p>
            </div>

            <div className="header-actions">
              <Link to="/rooms/new" className="sv-btn-secondary">
                + Add room
              </Link>
              <Link to="/hotels/new" className="sv-btn-primary">
                + Add property
              </Link>
            </div>
          </div>

          {/* 4 Statistics Cards */}
          <div className="widgets-grid">
            <Widget
              title="Bookings"
              value={loading ? "—" : bookings.length.toLocaleString("en-IN")}
              subtitle="View all bookings →"
              to="/bookings"
            />
            <Widget
              title="Properties"
              value={loading ? "—" : hotels.length.toLocaleString("en-IN")}
              subtitle="Manage properties →"
              to="/hotels"
            />
            <Widget
              title="Users"
              value={loading ? "—" : users.length.toLocaleString("en-IN")}
              subtitle="View guests →"
              to="/users"
            />
            <Widget
              title="Revenue"
              value={
                loading
                  ? "—"
                  : `₹${confirmedRevenue.toLocaleString("en-IN")}`
              }
              subtitle="Confirmed bookings"
            />
          </div>

          {/* Recent Bookings Table (PDF Page 7) */}
          <div className="section-block">
            <div className="section-header">
              <h2>Recent bookings</h2>
              <Link to="/bookings" className="section-link">
                See all bookings →
              </Link>
            </div>
            <Table bookings={bookings} loading={loading} />
          </div>

          {/* Revenue Breakdown & Trend */}
          <div className="charts-grid">
            <Featured bookings={bookings} loading={loading} />
            <Chart aspect={2 / 1} bookings={bookings} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
