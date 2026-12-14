import "./navbar.scss";
import MenuIcon from "@mui/icons-material/Menu";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const Navbar = ({ onMenuClick }) => {
  const { user } = useContext(AuthContext);

  return (
    <header className="navbar">
      <div className="wrapper">
        <div className="nav-left">
          {onMenuClick && (
            <button
              type="button"
              className="menu-trigger"
              onClick={onMenuClick}
              aria-label="Open navigation menu"
            >
              <MenuIcon />
            </button>
          )}
          <span className="nav-brand-mobile">stayvora</span>
        </div>

        <nav className="nav-links">
          <Link to="/" className="nav-link">
            Overview
          </Link>
          <Link to="/hotels" className="nav-link">
            Properties
          </Link>
          <Link to="/bookings" className="nav-link">
            Bookings
          </Link>
          <Link to="/users" className="nav-link">
            Guests
          </Link>
          <Link to="/profile" className="profile-chip">
            <AccountCircleOutlinedIcon fontSize="small" />
            <span>{user?.hotelName || "Admin"}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
