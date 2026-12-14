import "./datatable.scss";
import { DataGrid } from "@mui/x-data-grid";
import { Link, useLocation } from "react-router-dom";
import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";

const API_URL =
  process.env.REACT_APP_API_URL ||
  "https://stayvora-backend.onrender.com/api";

const Datatable = ({ columns }) => {
  const location = useLocation();
  const { user } = useContext(AuthContext);

  const path = location.pathname.split("/")[1];
  const apiPath = path === "users" ? "user" : path;

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(false);

        const res = await axios.get(`${API_URL}/${apiPath}`, {
          withCredentials: true,
        });

        const responseData = Array.isArray(res.data)
          ? res.data
          : res.data?.data || res.data?.users || res.data?.bookings || [];

        const formattedData = responseData.map((item) => {
          if (path === "bookings") {
            return {
              ...item,
              userName: item.guestName || item.user?.username || "N/A",
              userEmail: item.guestEmail || item.user?.email || "N/A",
              hotelName: item.hotel?.name || "N/A",
              hotelCity: item.hotel?.city || "N/A",
              roomCount: Array.isArray(item.rooms) ? item.rooms.length : 0,
              bookingAmount: Number(item.totalPrice || 0),
              bookingCheckIn: item.checkIn
                ? new Date(item.checkIn).toLocaleDateString("en-IN")
                : "N/A",
              bookingCheckOut: item.checkOut
                ? new Date(item.checkOut).toLocaleDateString("en-IN")
                : "N/A",
              bookingCreatedAt: item.createdAt
                ? new Date(item.createdAt).toLocaleDateString("en-IN")
                : "N/A",
            };
          }
          return item;
        });

        setList(formattedData);
      } catch (err) {
        console.log(
          "DATATABLE FETCH ERROR:",
          err.response?.data || err.message
        );
        setError(true);
        setList([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [apiPath, path]);

  const handleDelete = async (id) => {
    try {
      const deleteUrl =
        path === "rooms" && user?.hotelId
          ? `${API_URL}/rooms/${id}/${user.hotelId}`
          : `${API_URL}/${apiPath}/${id}`;

      await axios.delete(deleteUrl, { withCredentials: true });
      setList((prevList) => prevList.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed!");
    }
  };

  const handleToggleStatus = async (row) => {
    const nextStatus = row.status === "Confirmed" ? "Cancelled" : "Confirmed";
    try {
      const res = await axios.put(
        `${API_URL}/bookings/${row._id}/status`,
        { status: nextStatus },
        { withCredentials: true }
      );
      setList((prev) =>
        prev.map((item) =>
          item._id === row._id ? { ...item, status: res.data.status || nextStatus } : item
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Status update failed. Ensure backend is up to date."
      );
    }
  };

  const actionColumn = [
    {
      field: "action",
      headerName: "Actions",
      width: 210,
      sortable: false,
      renderCell: (params) => (
        <div className="cellAction">
          {path === "bookings" ? (
            <button
              type="button"
              className="viewButton"
              onClick={() => handleToggleStatus(params.row)}
            >
              {params.row.status === "Confirmed" ? "Cancel" : "Confirm"}
            </button>
          ) : (
            <Link
              to={`/${path}/${params.row._id}`}
              style={{ textDecoration: "none" }}
            >
              <div className="viewButton">View</div>
            </Link>
          )}

          {path !== "bookings" && (
            <button
              type="button"
              className="deleteButton"
              onClick={() => handleDelete(params.row._id)}
            >
              Delete
            </button>
          )}
        </div>
      ),
    },
  ];

  const titleMap = {
    hotels: "Properties",
    rooms: "Rooms",
    users: "Guests",
    bookings: "Bookings",
  };

  const subtitleMap = {
    hotels: "Manage listed properties and pricing.",
    rooms: "Configure room types, rates, and room numbers.",
    users: "Guests who have booked with your property.",
    bookings: "Review and manage reservations for your property.",
  };

  if (loading) {
    return (
      <div className="datatable">
        <div className="datatableTitle">
          <div>
            <h1>{titleMap[path] || path}</h1>
            <p>Loading records...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="datatable">
        <div className="datatableTitle">
          <div>
            <h1>{titleMap[path] || path}</h1>
            <p>Unable to load {path} right now.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="datatable">
      <div className="datatableTitle">
        <div>
          <h1>{titleMap[path] || path}</h1>
          <p>{subtitleMap[path] || ""}</p>
        </div>

        {path !== "bookings" && (
          <Link to={`/${path}/new`} className="sv-btn-primary">
            + Add new
          </Link>
        )}
      </div>

      <div className="datagrid-wrap">
        <DataGrid
          className="datagrid"
          rows={list}
          columns={columns.concat(actionColumn)}
          pageSize={9}
          rowsPerPageOptions={[9]}
          getRowId={(row) => row._id}
          autoHeight
          disableSelectionOnClick
        />
      </div>
    </div>
  );
};

export default Datatable;
