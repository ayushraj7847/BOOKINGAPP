import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { Calendar, MapPin, Heart, User as UserIcon, ArrowRight, XCircle } from "lucide-react";
import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import DashboardStats from "../../components/dashboardStats/DashboardStats";
import BookingTable from "../../components/bookingTable/BookingTable";
import PropertyCard from "../../components/propertyCard/PropertyCard";
import { FormField } from "../../components/formFields/FormFields";
import useFetch from "../../hooks/useFetch";
import { AuthContext } from "../../components/context/AuthContext";
import { useFavorites } from "../../components/context/FavoritesContext";
import { useToast } from "../../components/context/ToastContext";
import { API_URL, getHotelImage } from "../../utils/api";
import { formatDateRange, formatINR } from "../../utils/format";

const MyBookings = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, dispatch } = useContext(AuthContext);
  const { favorites } = useFavorites();
  const { showToast } = useToast();

  const searchParams = new URLSearchParams(location.search);
  const initialTab = searchParams.get("tab") || "overview";
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const tabParam = new URLSearchParams(location.search).get("tab");
    if (tabParam) setActiveTab(tabParam);
  }, [location.search]);

  const { data, loading, error, reFetch } = useFetch(user ? "/bookings/user" : null);
  const bookings = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const [cancellingId, setCancellingId] = useState(null);

  const [profileForm, setProfileForm] = useState({
    username: user?.username || "",
    email: user?.email || "",
    city: user?.city || "",
    country: user?.country || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        username: user.username || "",
        email: user.email || "",
        city: user.city || "",
        country: user.country || "",
      });
    }
  }, [user]);

  const { upcomingBookings, pastBookings } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = [];
    const past = [];

    bookings.forEach((b) => {
      const checkOutDate = b.checkOut ? new Date(b.checkOut) : null;
      if (b.status === "Cancelled" || (checkOutDate && checkOutDate < today)) {
        past.push(b);
      } else {
        upcoming.push(b);
      }
    });

    return { upcomingBookings: upcoming, pastBookings: past };
  }, [bookings]);

  const handleCancelBooking = async (bookingId) => {
    try {
      setCancellingId(bookingId);
      await axios.put(
        `${API_URL}/bookings/${bookingId}/cancel`,
        {},
        { withCredentials: true }
      );
      showToast("Booking cancelled successfully", "info");
      await reFetch();
    } catch (err) {
      showToast(
        err.response?.data?.message ||
          "Cancellation is not available on this server yet.",
        "error"
      );
    } finally {
      setCancellingId(null);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!user?._id) return;
    if (!profileForm.username.trim() || !profileForm.email.trim()) {
      showToast("Username and email are required", "error");
      return;
    }

    try {
      setSavingProfile(true);
      const res = await axios.put(
        `${API_URL}/user/${user._id}`,
        {
          username: profileForm.username.trim(),
          email: profileForm.email.trim(),
          city: profileForm.city.trim(),
          country: profileForm.country.trim(),
        },
        { withCredentials: true }
      );

      dispatch({
        type: "LOGIN_SUCCESS",
        payload: { ...user, ...res.data },
      });
      showToast("Profile updated successfully");
    } catch (err) {
      showToast(
        err.response?.data?.message || "Unable to update profile",
        "error"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-forest">
        <Navbar />
        <main className="flex-1 max-w-xl w-full mx-auto px-4 py-16 text-center space-y-5">
          <div className="bg-sage rounded-3xl p-8 sm:p-10 border border-sage-border space-y-4">
            <h1 className="text-2xl font-bold text-forest">
              Sign in to view your trips
            </h1>
            <p className="text-sm text-forest/70">
              Access your upcoming reservations, past stays, and saved properties in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={() =>
                  navigate("/login", { state: { redirectTo: "/mybookings" } })
                }
                className="rounded-xl bg-evergreen hover:bg-evergreen-dark text-white text-sm font-semibold px-6 py-3 transition-colors"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="rounded-xl bg-white border border-black/10 text-forest text-sm font-medium px-6 py-3 hover:bg-cream transition-colors"
              >
                Back to home
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const featuredUpcoming = upcomingBookings[0] || null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-forest">
      <Navbar />

      <main className="stayvora-bookings flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* Heading (PDF Page 6) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-forest">
              Welcome back, {user.username}
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-forest/65">
              Your trips, all in one place.
            </p>
          </div>

          <Link
            to="/hotels"
            className="inline-flex items-center gap-2 rounded-xl bg-evergreen hover:bg-evergreen-dark text-white text-sm font-semibold px-5 py-2.5 transition-colors self-start sm:self-auto"
          >
            <span>Book a new stay</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Summary Cards */}
        <DashboardStats
          items={[
            {
              value: upcomingBookings.length,
              label: "Upcoming stays",
              onClick: () => setActiveTab("overview"),
            },
            {
              value: pastBookings.length,
              label: "Past bookings",
              onClick: () => setActiveTab("history"),
            },
            {
              value: favorites.length,
              label: "Saved properties",
              onClick: () => setActiveTab("saved"),
            },
          ]}
        />

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-black/[0.08] overflow-x-auto pb-px">
          {[
            { id: "overview", label: "Upcoming stays" },
            { id: "history", label: "Booking history" },
            { id: "saved", label: `Saved properties (${favorites.length})` },
            { id: "profile", label: "Profile" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-evergreen text-evergreen font-semibold"
                  : "border-transparent text-forest/65 hover:text-forest"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab: Overview / Upcoming Stays */}
        {activeTab === "overview" && (
          <section className="space-y-6">
            <h2 className="text-xl font-bold text-forest">
              Your upcoming booking
            </h2>

            {loading && (
              <div className="h-44 rounded-2xl bg-cream animate-pulse" />
            )}

            {!loading && error && (
              <div className="rounded-2xl bg-cream p-8 text-center text-sm text-forest/70 border border-black/[0.06]">
                Unable to load your bookings right now.
              </div>
            )}

            {!loading && !error && !featuredUpcoming && (
              <div className="rounded-2xl bg-cream p-10 text-center border border-black/[0.06] space-y-3">
                <Calendar className="w-8 h-8 text-evergreen mx-auto" />
                <h3 className="text-lg font-semibold text-forest">
                  No upcoming stays yet
                </h3>
                <p className="text-sm text-forest/65 max-w-md mx-auto">
                  Explore Stayvora&apos;s curated hotels, villas, and heritage homes for your next journey.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/hotels")}
                  className="mt-2 inline-flex items-center gap-2 rounded-xl bg-evergreen text-white text-sm font-semibold px-5 py-2.5"
                >
                  Explore stays
                </button>
              </div>
            )}

            {!loading && !error && upcomingBookings.length > 0 && (
              <div className="space-y-4">
                {upcomingBookings.map((booking) => {
                  const hotelImg = getHotelImage(booking.hotel?.photos, 0);
                  return (
                    <div
                      key={booking._id}
                      className="stayvora-booking-card rounded-2xl bg-white border border-black/[0.08] shadow-soft p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between"
                    >
                      <div className="flex flex-col sm:flex-row gap-4 sm:items-center w-full">
                        <img
                          src={hotelImg}
                          alt={booking.hotel?.name || "Booked property"}
                          className="w-full sm:w-44 aspect-[16/10] rounded-xl object-cover bg-cream shrink-0"
                        />

                        <div className="space-y-1.5 flex-1">
                          <h3 className="text-lg font-bold text-forest">
                            {booking.hotel?.name || "Booked Stay"}
                          </h3>
                          <p className="text-sm text-forest/70 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-evergreen" />
                            <span>
                              {booking.hotel?.city || "India"} ·{" "}
                              {formatDateRange(booking.checkIn, booking.checkOut)}
                            </span>
                          </p>
                          <div className="pt-1 flex flex-wrap items-center gap-3 text-sm">
                            <span className="font-semibold text-forest">
                              {formatINR(booking.totalPrice)}
                            </span>
                            <span className="text-forest/30">•</span>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-sage text-evergreen text-xs font-semibold">
                              {booking.status || "Confirmed"}
                            </span>
                            {booking.rooms?.length > 0 && (
                              <>
                                <span className="text-forest/30">•</span>
                                <span className="text-xs text-forest/65">
                                  Rooms:{" "}
                                  {booking.rooms.map((r) => `#${r.roomNumber}`).join(", ")}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end gap-2 w-full sm:w-auto shrink-0">
                        {booking.hotel?._id && (
                          <Link
                            to={`/hotels/${booking.hotel._id}`}
                            className="flex-1 sm:flex-initial text-center rounded-xl border border-black/10 hover:bg-cream px-4 py-2 text-xs font-semibold text-forest transition-colors"
                          >
                            View stay
                          </Link>
                        )}
                        {booking.status === "Confirmed" && (
                          <button
                            type="button"
                            disabled={cancellingId === booking._id}
                            onClick={() => handleCancelBooking(booking._id)}
                            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 hover:bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition-colors disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            {cancellingId === booking._id ? "Cancelling..." : "Cancel"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Tab: Booking History */}
        {activeTab === "history" && (
          <section className="space-y-5">
            <h2 className="text-xl font-bold text-forest">All bookings</h2>
            <BookingTable bookings={bookings} onCancel={handleCancelBooking} />
          </section>
        )}

        {/* Tab: Saved Properties */}
        {activeTab === "saved" && (
          <section className="space-y-5">
            <h2 className="text-xl font-bold text-forest">Saved properties</h2>
            {favorites.length === 0 ? (
              <div className="rounded-2xl bg-cream p-10 text-center border border-black/[0.06] space-y-3">
                <Heart className="w-8 h-8 text-evergreen mx-auto" />
                <h3 className="text-lg font-semibold text-forest">
                  No saved properties yet
                </h3>
                <p className="text-sm text-forest/65 max-w-md mx-auto">
                  Tap the heart icon on any stay to keep it handy for your next trip.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/hotels")}
                  className="mt-2 rounded-xl bg-evergreen text-white text-sm font-semibold px-5 py-2.5"
                >
                  Discover stays
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favorites.map((hotel) => (
                  <PropertyCard key={hotel._id} hotel={hotel} variant="grid" />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Tab: Profile */}
        {activeTab === "profile" && (
          <section className="max-w-2xl">
            <div className="bg-cream rounded-2xl p-6 sm:p-8 border border-black/[0.06] space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-evergreen text-white flex items-center justify-center">
                  <UserIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-forest">
                    Profile settings
                  </h2>
                  <p className="text-xs text-forest/65">
                    Update your Stayvora guest details.
                  </p>
                </div>
              </div>

              <form onSubmit={handleProfileSave} className="space-y-4">
                <FormField
                  id="username"
                  label="Username"
                  value={profileForm.username}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, username: e.target.value }))
                  }
                  required
                />
                <FormField
                  id="email"
                  label="Email address"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, email: e.target.value }))
                  }
                  required
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    id="city"
                    label="City"
                    value={profileForm.city}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, city: e.target.value }))
                    }
                  />
                  <FormField
                    id="country"
                    label="Country"
                    value={profileForm.country}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, country: e.target.value }))
                    }
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-xl bg-evergreen hover:bg-evergreen-dark text-white text-sm font-semibold px-6 py-3 transition-colors disabled:opacity-60"
                >
                  {savingProfile ? "Saving changes..." : "Save profile"}
                </button>
              </form>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default MyBookings;
