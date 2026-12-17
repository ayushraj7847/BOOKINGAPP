import { useContext, useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { Menu, X, User, LogOut, CalendarCheck, Heart, Building2, ChevronDown } from "lucide-react";
import { AuthContext } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { API_URL } from "../../utils/api.js";

const Navbar = () => {
  const { user, dispatch } = useContext(AuthContext);
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await axios.post(`${API_URL}/auth/logout`, {}, { withCredentials: true });
    } catch {
      // Clear local session regardless of server logout availability
    }
    dispatch({ type: "LOGOUT" });
    localStorage.removeItem("user");
    showToast("Signed out successfully", "info");
    navigate("/");
  };

  const handleExperiencesClick = (e) => {
    if (location.pathname === "/") {
      e.preventDefault();
      const el = document.getElementById("experiences");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navLinkClass = (active) =>
    `text-sm font-medium transition-colors ${
      active ? "text-evergreen font-semibold" : "text-forest/75 hover:text-forest"
    }`;

  return (
    <header className="stayvora-nav sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        {/* Brand Wordmark */}
        <Link
          to="/"
          className="stayvora-wordmark text-xl sm:text-2xl font-bold tracking-tight text-forest flex items-center gap-2"
        >
          <span>stayvora</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <Link to="/hotels" className={navLinkClass(location.pathname === "/hotels")}>
            Stays
          </Link>
          <Link
            to="/#experiences"
            onClick={handleExperiencesClick}
            className={navLinkClass(false)}
          >
            Experiences
          </Link>
          <Link
            to="/mybookings"
            className={navLinkClass(
              location.pathname === "/mybookings" || location.pathname === "/dashboard"
            )}
          >
            My bookings
          </Link>

          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-sage hover:bg-sage-border/60 transition-colors text-sm font-medium text-forest"
              >
                <span className="w-7 h-7 rounded-full bg-evergreen text-white flex items-center justify-center text-xs font-semibold">
                  {user.username?.charAt(0)?.toUpperCase() || "U"}
                </span>
                <span className="max-w-[120px] truncate">{user.username}</span>
                <ChevronDown className="w-4 h-4 text-forest/60" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-black/[0.08] shadow-float py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-black/[0.06]">
                    <p className="text-xs text-forest/60">Signed in as</p>
                    <p className="text-sm font-semibold text-forest truncate">
                      {user.username}
                    </p>
                  </div>
                  <Link
                    to="/mybookings"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-forest hover:bg-cream transition-colors"
                  >
                    <CalendarCheck className="w-4 h-4 text-evergreen" />
                    My bookings & trips
                  </Link>
                  <Link
                    to="/mybookings?tab=saved"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-forest hover:bg-cream transition-colors"
                  >
                    <Heart className="w-4 h-4 text-evergreen" />
                    Saved properties
                  </Link>
                  <Link
                    to="/partner"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-forest hover:bg-cream transition-colors"
                  >
                    <Building2 className="w-4 h-4 text-evergreen" />
                    List your property
                  </Link>
                  <div className="my-1 border-t border-black/[0.06]" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-700 hover:bg-red-50 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                to="/login"
                className="text-sm font-medium text-forest/80 hover:text-forest transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-xl bg-evergreen hover:bg-evergreen-dark text-white text-sm font-medium px-4 py-2 transition-colors"
              >
                Join Stayvora
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-xl text-forest hover:bg-cream transition-colors"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-black/[0.06] bg-white px-4 py-4 space-y-2">
          <Link
            to="/hotels"
            className="block px-3 py-2.5 rounded-xl text-sm font-medium text-forest hover:bg-cream"
          >
            Stays
          </Link>
          <Link
            to="/#experiences"
            onClick={handleExperiencesClick}
            className="block px-3 py-2.5 rounded-xl text-sm font-medium text-forest hover:bg-cream"
          >
            Experiences
          </Link>
          <Link
            to="/mybookings"
            className="block px-3 py-2.5 rounded-xl text-sm font-medium text-forest hover:bg-cream"
          >
            My bookings
          </Link>
          <Link
            to="/partner"
            className="block px-3 py-2.5 rounded-xl text-sm font-medium text-forest hover:bg-cream"
          >
            List your property
          </Link>

          <div className="pt-2 border-t border-black/[0.06]">
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 px-3 py-2">
                  <User className="w-4 h-4 text-evergreen" />
                  <span className="text-sm font-semibold text-forest">{user.username}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <Link
                  to="/login"
                  className="text-center py-2.5 rounded-xl border border-black/10 text-sm font-medium text-forest hover:bg-cream"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="text-center py-2.5 rounded-xl bg-evergreen text-white text-sm font-medium hover:bg-evergreen-dark"
                >
                  Join Stayvora
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
