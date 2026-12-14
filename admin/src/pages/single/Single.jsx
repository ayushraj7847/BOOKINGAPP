import "./single.scss";
import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import Sidebar from "../../components/sidebar/Sidebar";
import Navbar from "../../components/navbar/Navbar";
import Chart from "../../components/chart/Chart";
import Table from "../../components/table/Table";
import useFetch from "../../context/hooks/useFetch";

const API_URL =
  process.env.REACT_APP_API_URL ||
  "https://stayvora-backend.onrender.com/api";

const Single = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bookings, setBookings] = useState([]);

  const id = location.pathname.split("/")[2];
  const path = location.pathname.split("/")[1];
  const apiPath =
    path === "users"
      ? `user/${id}`
      : path === "hotels"
      ? `hotels/find/${id}`
      : `${path}/${id}`;

  const { data, loading, error } = useFetch(`/${apiPath}`);
  const item = Array.isArray(data) ? data[0] : data;

  useEffect(() => {
    axios
      .get(`${API_URL}/bookings`, { withCredentials: true })
      .then((res) => setBookings(Array.isArray(res.data) ? res.data : []))
      .catch(() => setBookings([]));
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
          {loading && <p>Loading details...</p>}
          {error && <p>Unable to load record details.</p>}

          {!loading && !error && (
            <>
              <div className="single-grid">
                <div className="single-card">
                  <h2 className="card-title">Information</h2>
                  <div className="item">
                    <img
                      src={
                        item?.photos?.[0] ||
                        item?.img ||
                        "https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg?auto=compress&cs=tinysrgb&w=600"
                      }
                      alt={item?.username || item?.name || item?.title || "Record"}
                      className="itemImg"
                    />
                    <div className="details">
                      <h3 className="itemTitle">
                        {item?.username || item?.name || item?.title || "N/A"}
                      </h3>
                      {item?.email && (
                        <div className="detailItem">
                          <span className="itemKey">Email:</span>
                          <span className="itemValue">{item.email}</span>
                        </div>
                      )}
                      {item?.city && (
                        <div className="detailItem">
                          <span className="itemKey">City:</span>
                          <span className="itemValue">{item.city}</span>
                        </div>
                      )}
                      {item?.address && (
                        <div className="detailItem">
                          <span className="itemKey">Address:</span>
                          <span className="itemValue">{item.address}</span>
                        </div>
                      )}
                      {item?.country && (
                        <div className="detailItem">
                          <span className="itemKey">Country:</span>
                          <span className="itemValue">{item.country}</span>
                        </div>
                      )}
                      {item?.price !== undefined && (
                        <div className="detailItem">
                          <span className="itemKey">Price:</span>
                          <span className="itemValue">
                            ₹{Number(item.price).toLocaleString("en-IN")}
                          </span>
                        </div>
                      )}
                      <div className="detailItem">
                        <span className="itemKey">ID:</span>
                        <span className="itemValue">{item?._id || id}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <Chart aspect={2.4 / 1} bookings={bookings} />
              </div>

              <div className="single-bottom">
                <h2 className="section-title">Recent bookings</h2>
                <Table bookings={bookings} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Single;
