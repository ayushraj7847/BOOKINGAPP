import { useContext, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, CheckCircle2, Lock } from "lucide-react";
import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import BookingSummary from "../../components/bookingSummary/BookingSummary";
import { FormField, TextareaField } from "../../components/formFields/FormFields";
import { AuthContext } from "../../components/context/AuthContext";
import { SearchContext } from "../../components/context/searchContext";
import { useToast } from "../../components/context/ToastContext";
import useFetch from "../../hooks/useFetch";
import { API_URL } from "../../utils/api";
import {
  formatDateRange,
  formatINR,
  getNightsCount,
  getNightTimestamps,
  isDirectBookingType,
} from "../../utils/format";

const Checkout = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { date, options } = useContext(SearchContext);
  const { showToast } = useToast();

  const state = location.state || {};
  const shouldFetchHotel = !state.hotel;
  const { data: fetchedHotel, loading: hotelLoading } = useFetch(
    shouldFetchHotel ? `/hotels/find/${id}` : null
  );

  const hotel = state.hotel || (fetchedHotel && !Array.isArray(fetchedHotel) ? fetchedHotel : null);

  const stayDate = useMemo(() => {
    if (state.stayDate?.length > 0) return state.stayDate;
    if (date?.length > 0 && date[0]?.startDate && date[0]?.endDate) return date;
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 2);
    return [{ startDate: today, endDate: tomorrow, key: "selection" }];
  }, [state.stayDate, date]);

  const guestsObj = state.guests || options || { adult: 2, children: 0, room: 1 };
  const totalGuests = Number(guestsObj.adult || 2) + Number(guestsObj.children || 0);
  const nights = state.nights || getNightsCount(stayDate[0].startDate, stayDate[0].endDate);
  const nightTimestamps =
    state.nightTimestamps?.length > 0
      ? state.nightTimestamps
      : getNightTimestamps(stayDate[0].startDate, stayDate[0].endDate);

  const selectedRooms = state.selectedRooms || [];
  const selectedRoomObjects = state.selectedRoomObjects || [];
  const isDirectBooking =
    state.isDirectBooking !== undefined
      ? state.isDirectBooking
      : isDirectBookingType(hotel?.type) || selectedRooms.length === 0;

  const nightlyRate = useMemo(() => {
    if (selectedRoomObjects.length > 0) {
      return selectedRoomObjects.reduce((sum, r) => sum + Number(r.price || 0), 0);
    }
    return Number(hotel?.cheapestPrice || 0);
  }, [selectedRoomObjects, hotel]);

  const roomSubtotal = nightlyRate * nights;
  const taxes = Math.round(roomSubtotal * 0.18);
  const totalAmount = roomSubtotal + taxes;

  const [guestForm, setGuestForm] = useState({
    fullName: user?.username || "",
    email: user?.email || "",
    phone: "",
    notes: "",
  });

  useEffect(() => {
    if (user) {
      setGuestForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.username || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [user]);

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const handleFieldChange = (e) => {
    const { id: fieldId, value } = e.target;
    setGuestForm((prev) => ({ ...prev, [fieldId]: value }));
    if (errors[fieldId]) {
      setErrors((prev) => ({ ...prev, [fieldId]: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!guestForm.fullName.trim() || guestForm.fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (
      !guestForm.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestForm.email.trim())
    ) {
      nextErrors.email = "Please enter a valid email address.";
    }
    const digits = guestForm.phone.replace(/\D/g, "");
    if (!digits || digits.length < 10) {
      nextErrors.phone = "Please enter a valid 10-digit phone number.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleConfirmBooking = async () => {
    if (!user) {
      showToast("Please sign in to complete your booking", "info");
      navigate("/login", {
        state: { redirectTo: `/checkout/${id}`, checkoutState: state },
      });
      return;
    }

    if (!validate()) {
      showToast("Please fix the highlighted guest details", "error");
      return;
    }

    if (!hotel?._id) {
      showToast("Property details are missing", "error");
      return;
    }

    try {
      setSubmitting(true);

      // Update room availability when room numbers were chosen
      if (!isDirectBooking && selectedRooms.length > 0) {
        await Promise.all(
          selectedRooms.map((roomNumberId) =>
            axios.put(
              `${API_URL}/rooms/availability/${roomNumberId}`,
              { dates: nightTimestamps },
              { withCredentials: true }
            )
          )
        );
      }

      const res = await axios.post(
        `${API_URL}/bookings`,
        {
          hotelId: hotel._id,
          selectedRooms: isDirectBooking ? [] : selectedRooms,
          dates: nightTimestamps,
          guestName: guestForm.fullName.trim(),
          guestEmail: guestForm.email.trim(),
          guestPhone: guestForm.phone.trim(),
          guests: totalGuests,
          totalWithTaxes: totalAmount,
        },
        { withCredentials: true }
      );

      setConfirmedBooking(res.data);
      showToast("Booking confirmed! Have a wonderful stay.");
    } catch (err) {
      const msg =
        err.response?.status === 401
          ? "Your session expired. Please sign in again to book."
          : err.response?.data?.message || "Booking could not be completed.";
      showToast(msg, "error");
      if (err.response?.status === 401) {
        navigate("/login", {
          state: { redirectTo: `/checkout/${id}`, checkoutState: state },
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (shouldFetchHotel && hotelLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-forest">
        <Navbar />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="h-10 w-64 bg-cream rounded-xl animate-pulse mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 h-96 bg-cream rounded-2xl animate-pulse" />
            <div className="lg:col-span-5 h-96 bg-sage rounded-2xl animate-pulse" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (confirmedBooking) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-forest">
        <Navbar />
        <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="bg-sage rounded-3xl border border-sage-border p-8 sm:p-12 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-evergreen text-white flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-evergreen">
                Reservation Confirmed
              </span>
              <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-forest">
                You&apos;re all set for {hotel?.name}
              </h1>
              <p className="mt-2 text-sm text-forest/70">
                A confirmation has been recorded under{" "}
                <span className="font-semibold text-forest">{guestForm.email}</span>.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 text-left border border-black/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-forest/55">Booking ID</p>
                <p className="font-semibold text-forest mt-0.5 break-all">
                  {confirmedBooking._id}
                </p>
              </div>
              <div>
                <p className="text-xs text-forest/55">Dates</p>
                <p className="font-semibold text-forest mt-0.5">
                  {formatDateRange(stayDate[0].startDate, stayDate[0].endDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-forest/55">Guest</p>
                <p className="font-semibold text-forest mt-0.5">
                  {guestForm.fullName} · {totalGuests} guests
                </p>
              </div>
              <div>
                <p className="text-xs text-forest/55">Total Paid / Due</p>
                <p className="font-semibold text-evergreen mt-0.5">
                  {formatINR(confirmedBooking.totalPrice || totalAmount)}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate("/mybookings")}
                className="w-full sm:w-auto rounded-xl bg-evergreen hover:bg-evergreen-dark text-white text-sm font-semibold px-6 py-3.5 transition-colors"
              >
                Go to my bookings
              </button>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="w-full sm:w-auto rounded-xl bg-white hover:bg-cream text-forest border border-black/10 text-sm font-medium px-6 py-3.5 transition-colors"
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

  return (
    <div className="min-h-screen flex flex-col bg-white text-forest">
      <Navbar />

      <main className="stayvora-checkout flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <button
          type="button"
          onClick={() => navigate(`/hotels/${id}`)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-forest/70 hover:text-forest transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to property
        </button>

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-forest">
            Complete your booking
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-forest/65">
            You&apos;re one step away from your stay.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Guest Details (Warm Cream Card) */}
          <div className="stayvora-checkout-form lg:col-span-7 bg-cream rounded-2xl p-6 sm:p-8 border border-black/[0.06] space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-forest">Guest details</h2>
              <span className="inline-flex items-center gap-1.5 text-xs text-forest/60">
                <Lock className="w-3.5 h-3.5 text-evergreen" />
                Secure checkout
              </span>
            </div>

            {!user && (
              <div className="rounded-xl bg-white border border-gold/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-forest/80">
                  Sign in to link this reservation to your Stayvora trip hub.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    navigate("/login", {
                      state: { redirectTo: `/checkout/${id}`, checkoutState: state },
                    })
                  }
                  className="shrink-0 rounded-lg bg-evergreen text-white text-xs font-semibold px-4 py-2"
                >
                  Sign in
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleConfirmBooking();
              }}
              className="space-y-5"
            >
              <FormField
                id="fullName"
                label="Full name"
                placeholder="Your name"
                value={guestForm.fullName}
                onChange={handleFieldChange}
                error={errors.fullName}
                required
                autoComplete="name"
              />

              <FormField
                id="email"
                label="Email address"
                type="email"
                placeholder="you@example.com"
                value={guestForm.email}
                onChange={handleFieldChange}
                error={errors.email}
                required
                autoComplete="email"
              />

              <FormField
                id="phone"
                label="Phone number"
                type="tel"
                placeholder="+91 00000 00000"
                value={guestForm.phone}
                onChange={handleFieldChange}
                error={errors.phone}
                required
                autoComplete="tel"
              />

              <TextareaField
                id="notes"
                label="Special requests (optional)"
                placeholder="Early check-in, quiet room, dietary preferences..."
                value={guestForm.notes}
                onChange={handleFieldChange}
                rows={3}
              />
            </form>
          </div>

          {/* Right: Booking Summary (Soft Sage Card) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <BookingSummary
              hotelName={hotel?.name || "Selected Property"}
              city={hotel?.city}
              checkIn={stayDate[0].startDate}
              checkOut={stayDate[0].endDate}
              nights={nights}
              guests={totalGuests}
              selectedRoomNumbers={selectedRoomObjects.map((r) => `#${r.roomNumber}`)}
              roomSubtotal={roomSubtotal}
              taxes={taxes}
              total={totalAmount}
              onConfirm={handleConfirmBooking}
              loading={submitting}
              confirmLabel="Confirm booking"
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Checkout;
