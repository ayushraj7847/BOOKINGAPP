import "./sidebar.scss";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import HotelOutlinedIcon from "@mui/icons-material/HotelOutlined";
import MeetingRoomOutlinedIcon from "@mui/icons-material/MeetingRoomOutlined";
import BookmarkBorderOutlinedIcon from "@mui/icons-material/BookmarkBorderOutlined";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import CloseIcon from "@mui/icons-material/Close";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useContext } from "react";

const Sidebar = ({ mobileOpen = false, onClose }) => {
  const { user, dispatch: authDispatch } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    authDispatch({ type: "LOGOUT" });
    localStorage.removeItem("user");
    if (onClose) onClose();
    navigate("/login");
  };

  const navItems = [
    { to: "/", label: "Overview", icon: DashboardOutlinedIcon, match: (p) => p === "/" },
    { to: "/bookings", label: "Bookings", icon: BookmarkBorderOutlinedIcon, match: (p) => p.startsWith("/bookings") },
    { to: "/hotels", label: "Properties", icon: HotelOutlinedIcon, match: (p) => p.startsWith("/hotels") },
    { to: "/rooms", label: "Rooms", icon: MeetingRoomOutlinedIcon, match: (p) => p.startsWith("/rooms") },
    { to: "/users", label: "Guests", icon: PersonOutlineIcon, match: (p) => p.startsWith("/users") },
    { to: "/profile", label: "Property Profile", icon: AccountCircleOutlinedIcon, match: (p) => p.startsWith("/profile") },
  ];

  return (
    <>
      {mobileOpen && (
        <div className="sidebar-backdrop" onClick={onClose} />
      )}
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="top">
          <Link to="/" className="logo-link" onClick={onClose}>
            <span className="logo">stayvora</span>
            <span className="logo-badge">Admin</span>
          </Link>

          {onClose && (
            <button
              type="button"
              className="mobile-close-btn"
              onClick={onClose}
              aria-label="Close navigation"
            >
              <CloseIcon fontSize="small" />
            </button>
          )}
        </div>

        {user?.hotelName && (
          <div className="property-pill">
            <span className="pill-label">Active Property</span>
            <strong className="pill-name">{user.hotelName}</strong>
          </div>
        )}

        <div className="center">
          <p className="title">WORKSPACE</p>
          <ul>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.match(location.pathname);
              return (
                <li key={item.to} className={active ? "active" : ""}>
                  <Link to={item.to} onClick={onClose}>
                    <Icon className="icon" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="bottom">
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <ExitToAppIcon className="icon" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
