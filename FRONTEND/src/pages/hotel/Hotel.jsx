import { useContext, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DateRange } from "react-date-range";
import { format } from "date-fns";
import {
  MapPin,
  Star,
  Heart,
  Wifi,
  Coffee,
  Waves,
  Sparkles,
  Car,
  Clock,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowRight,
  Calendar,
  Users,
  Check,
  ShieldCheck,
  Images,
} from "lucide-react";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import useFetch from "../../hooks/useFetch";
import { SearchContext } from "../../components/context/searchContext";
import { AuthContext } from "../../components/context/AuthContext";
import { useFavorites } from "../../components/context/FavoritesContext";
import { useToast } from "../../components/context/ToastContext";
import { FALLBACK_HOTEL_IMAGES } from "../../utils/api";
import {
  formatINR,
  getNightsCount,
  getNightTimestamps,
  getRatingLabel,
  isDirectBookingType,
} from "../../utils/format";
import { getPropertyAmenities } from "../../utils/amenities";

const AMENITY_ICON_MAP = {
  "Free Wi-Fi": Wifi,
  Breakfast: Coffee,
  Pool: Waves,
  "Spa & Wellness": Sparkles,
  "Airport Transfer": Car,
  "24-hour front desk": Clock,
};

const Hotel = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const id = location.pathname.split("/")[2];

  const { data, loading, error } = useFetch(`/hotels/find/${id}`);
  const { data: roomsData, loading: roomsLoading } = useFetch(`/hotels/room/${id}`);

  const { user } = useContext(AuthContext);
  const { date, options, dispatch } = useContext(SearchContext);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const [slideNumber, setSlideNumber] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [selectedRooms, setSelectedRooms] = useState([]);
  const roomsSectionRef = useRef(null);

  const [stayDate, setStayDate] = useState(() => {
    if (date && date.length > 0 && date[0]?.startDate && date[0]?.endDate) {
      return [
        {
          startDate: new Date(date[0].startDate),
          endDate: new Date(date[0].endDate),
          key: "selection",
        },
      ];
    }
    const today = new Date();
    const twoDays = new Date();
    twoDays.setDate(today.getDate() + 2);
    return [{ startDate: today, endDate: twoDays, key: "selection" }];
  });

  const [guests, setGuests] = useState({
    adult: options?.adult || 2,
    children: options?.children || 0,
    room: options?.room || 1,
  });

  const hotel = data && !Array.isArray(data) ? data : null;
  const rooms = useMemo(
    () => (Array.isArray(roomsData) ? roomsData.filter(Boolean) : []),
    [roomsData]
  );

  const photos = useMemo(() => {
    if (hotel?.photos && hotel.photos.length >= 3) return hotel.photos;
    const base = hotel?.photos || [];
    const combined = [...base];
    let idx = 0;
    while (combined.length < 3) {
      const candidate = FALLBACK_HOTEL_IMAGES[idx % FALLBACK_HOTEL_IMAGES.length];
      if (!combined.includes(candidate)) combined.push(candidate);
      idx++;
    }
    return combined;
  }, [hotel]);

  const nights = getNightsCount(stayDate[0].startDate, stayDate[0].endDate);
  const nightTimestamps = getNightTimestamps(
    stayDate[0].startDate,
    stayDate[0].endDate
  );

  const isDirectBooking =
    isDirectBookingType(hotel?.type) || (!roomsLoading && rooms.length === 0);

  const isRoomNumberAvailable = (roomNumber) => {
    if (!roomNumber?.unavailableDates || roomNumber.unavailableDates.length === 0) {
      return true;
    }
    return !roomNumber.unavailableDates.some((d) => {
      const normalized = new Date(d);
      normalized.setHours(0, 0, 0, 0);
      return nightTimestamps.includes(normalized.getTime());
    });
  };

  const handleToggleRoom = (roomNumberId) => {
    setSelectedRooms((prev) =>
      prev.includes(roomNumberId)
        ? prev.filter((item) => item !== roomNumberId)
        : [...prev, roomNumberId]
    );
  };

  const selectedRoomObjects = useMemo(() => {
    const result = [];
    rooms.forEach((room) => {
      (room.roomNumbers || []).forEach((rn) => {
        if (selectedRooms.includes(rn._id)) {
          result.push({
            roomId: room._id,
            roomNumberId: rn._id,
            title: room.title,
            roomNumber: rn.number,
            price: Number(room.price || hotel?.cheapestPrice || 0),
          });
        }
      });
    });
    return result;
  }, [rooms, selectedRooms, hotel]);

  const nightlyRate = useMemo(() => {
    if (selectedRoomObjects.length > 0) {
      return selectedRoomObjects.reduce((sum, r) => sum + r.price, 0);
    }
    return Number(hotel?.cheapestPrice || 0);
  }, [selectedRoomObjects, hotel]);

  const handleOpenGallery = (index) => {
    setSlideNumber(index);
    setGalleryOpen(true);
  };

  const handlePhotoError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_HOTEL_IMAGES[1];
  };

  const handleMove = (dir) => {
    setSlideNumber((prev) =>
      dir === "l"
        ? prev === 0
          ? photos.length - 1
          : prev - 1
        : prev === photos.length - 1
        ? 0
        : prev + 1
    );
  };

  const handleSave = () => {
    if (!hotel) return;
    const added = toggleFavorite(hotel);
    showToast(
      added
        ? `${hotel.name} saved to your favorites`
        : `${hotel.name} removed from favorites`,
      "info"
    );
  };

  const handleProceedToCheckout = () => {
    if (!hotel) return;

    if (!isDirectBooking && selectedRooms.length === 0) {
      showToast("Please select at least one available room below", "info");
      roomsSectionRef.current?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    dispatch({
      type: "NEW_SEARCH",
      payload: {
        destination: hotel.city || "",
        date: stayDate,
        options: guests,
      },
    });

    const checkoutState = {
      hotel,
      stayDate,
      guests,
      nights,
      nightTimestamps,
      isDirectBooking,
      selectedRooms,
      selectedRoomObjects,
    };

    if (!user) {
      showToast("Please sign in to complete your booking", "info");
      navigate("/login", {
        state: {
          redirectTo: `/checkout/${hotel._id}`,
          checkoutState,
        },
      });
      return;
    }

    navigate(`/checkout/${hotel._id}`, { state: checkoutState });
  };

  const saved = isFavorite(hotel?._id);
  const amenities = getPropertyAmenities(hotel);

  return (
    <div className="min-h-screen flex flex-col bg-white text-forest">
      <Navbar />

      <main className="stayvora-hotel flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {loading && (
          <div className="space-y-6">
            <div className="h-10 w-1/3 bg-cream rounded-xl animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 h-80 bg-cream rounded-2xl animate-pulse" />
              <div className="h-80 bg-cream rounded-2xl animate-pulse" />
            </div>
          </div>
        )}

        {!loading && (error || !hotel) && (
          <div className="rounded-2xl bg-cream p-10 text-center border border-black/[0.06]">
            <h1 className="text-xl font-semibold text-forest">
              Property not found
            </h1>
            <p className="mt-2 text-sm text-forest/65">
              We couldn&apos;t load this stay right now.
            </p>
            <button
              type="button"
              onClick={() => navigate("/hotels")}
              className="mt-5 rounded-xl bg-evergreen text-white text-sm font-medium px-5 py-2.5"
            >
              Browse all stays
            </button>
          </div>
        )}

        {!loading && !error && hotel && (
          <>
            {/* Property Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-forest">
                  {hotel.name}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-forest/75">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-evergreen" />
                    {hotel.address || hotel.city}
                    {hotel.city && hotel.address && !hotel.address.includes(hotel.city)
                      ? `, ${hotel.city}`
                      : ""}
                  </span>
                  {hotel.rating !== undefined && hotel.rating !== null && (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-forest">
                        <Star className="w-4 h-4 fill-gold text-gold" />
                        {Number(hotel.rating).toFixed(1)} {getRatingLabel(hotel.rating)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleSave}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors shrink-0 ${
                  saved
                    ? "bg-sage border-evergreen/30 text-evergreen"
                    : "bg-white border-black/10 text-forest hover:bg-cream"
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${saved ? "fill-red-500 text-red-500" : ""}`}
                />
                <span>{saved ? "Saved" : "Save stay"}</span>
              </button>
            </div>

            {/* 3-Column Editorial Image Gallery */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-4">
              <button
                type="button"
                onClick={() => handleOpenGallery(0)}
                className="md:col-span-6 relative aspect-[16/10] md:aspect-[4/3] rounded-2xl overflow-hidden bg-cream group text-left"
              >
                <img
                  src={photos[0]}
                  alt={`${hotel.name} primary view`}
                  onError={handlePhotoError}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur text-xs font-semibold text-forest shadow-soft">
                  <Images className="w-3.5 h-3.5 text-evergreen" />
                  View all {photos.length} photos
                </span>
              </button>

              <div className="md:col-span-6 grid grid-cols-2 gap-4">
                {photos.slice(1, 3).map((photo, index) => (
                  <button
                    type="button"
                    key={`${photo}-${index}`}
                    onClick={() => handleOpenGallery(index + 1)}
                    className="relative aspect-[4/3] md:aspect-auto md:h-full rounded-2xl overflow-hidden bg-cream group"
                  >
                    <img
                      src={photo}
                      alt={`${hotel.name} gallery ${index + 2}`}
                      loading="lazy"
                      decoding="async"
                      onError={handlePhotoError}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Main Content + Persistent Booking Card */}
            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Details */}
              <div className="lg:col-span-7 space-y-8">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-forest">
                    {hotel.title || `A calm stay in ${hotel.city}`}
                  </h2>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-forest/70">
                    {amenities.slice(0, 4).map((item, idx) => (
                      <span key={item} className="inline-flex items-center gap-1.5">
                        {idx > 0 && <span className="mr-2 text-forest/30">•</span>}
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-black/[0.07]">
                  <h3 className="text-base font-semibold text-forest mb-3">
                    About this stay
                  </h3>
                  <p className="text-sm sm:text-base text-forest/80 leading-relaxed whitespace-pre-line">
                    {hotel.desc}
                  </p>
                </div>

                {/* Amenities */}
                <div className="pt-6 border-t border-black/[0.07]">
                  <h3 className="text-base font-semibold text-forest mb-4">
                    Amenities
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {amenities.map((label) => {
                      const Icon = AMENITY_ICON_MAP[label] || Check;
                      return (
                        <div
                          key={label}
                          className="flex items-center gap-3 rounded-xl bg-cream px-4 py-3 text-sm font-medium text-forest"
                        >
                          <Icon className="w-4 h-4 text-evergreen shrink-0" />
                          <span>{label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Room Availability */}
                <div
                  ref={roomsSectionRef}
                  className="pt-6 border-t border-black/[0.07]"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-semibold text-forest">
                        Room availability
                      </h3>
                      <p className="text-xs text-forest/65 mt-0.5">
                        {isDirectBooking
                          ? "Entire property booking — instant confirmation available."
                          : "Select one or more available rooms for your selected dates."}
                      </p>
                    </div>
                  </div>

                  {roomsLoading ? (
                    <div className="h-28 rounded-2xl bg-cream animate-pulse" />
                  ) : isDirectBooking ? (
                    <div className="rounded-2xl bg-cream p-5 border border-black/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-forest">
                          {hotel.name} — Private {hotel.type || "Stay"}
                        </p>
                        <p className="text-xs text-forest/65 mt-1">
                          Available for {format(stayDate[0].startDate, "dd MMM")} –{" "}
                          {format(stayDate[0].endDate, "dd MMM yyyy")} ({nights}{" "}
                          {nights === 1 ? "night" : "nights"})
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sage text-evergreen text-xs font-semibold">
                        <Check className="w-3.5 h-3.5" />
                        Available
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {rooms.map((room) => (
                        <div
                          key={room._id}
                          className="rounded-2xl border border-black/[0.08] bg-white p-5 space-y-4 shadow-soft"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div>
                              <h4 className="text-base font-semibold text-forest">
                                {room.title}
                              </h4>
                              <p className="text-sm text-forest/70 mt-1">
                                {room.desc}
                              </p>
                              <p className="text-xs font-medium text-forest/60 mt-1.5">
                                Up to {room.maxPeople} guests
                              </p>
                            </div>
                            <div className="sm:text-right shrink-0">
                              <span className="text-lg font-bold text-forest">
                                {formatINR(room.price)}
                              </span>
                              <span className="text-xs text-forest/60"> / night</span>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-black/[0.06]">
                            <p className="text-xs font-semibold uppercase tracking-wider text-forest/55 mb-2.5">
                              Select room numbers
                            </p>
                            <div className="flex flex-wrap gap-2.5">
                              {(room.roomNumbers || []).map((rn) => {
                                const available = isRoomNumberAvailable(rn);
                                const checked = selectedRooms.includes(rn._id);

                                return (
                                  <label
                                    key={rn._id}
                                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors ${
                                      !available
                                        ? "bg-cream/60 border-black/5 text-forest/35 cursor-not-allowed line-through"
                                        : checked
                                        ? "bg-evergreen border-evergreen text-white cursor-pointer"
                                        : "bg-cream border-black/10 text-forest hover:border-evergreen cursor-pointer"
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      className="sr-only"
                                      disabled={!available}
                                      checked={checked}
                                      onChange={() => handleToggleRoom(rn._id)}
                                    />
                                    <span>Room {rn.number}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Persistent Availability Card (PDF Page 4) */}
              <div className="lg:col-span-5 lg:sticky lg:top-24">
                <div className="bg-sage rounded-3xl p-6 sm:p-8 border border-sage-border space-y-6">
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <span className="text-2xl sm:text-3xl font-bold text-forest">
                        {formatINR(nightlyRate)}
                      </span>
                      <span className="text-sm text-forest/70"> / night</span>
                    </div>
                    {hotel.rating !== undefined && hotel.rating !== null && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-forest bg-white/80 px-2.5 py-1 rounded-full">
                        <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                        {Number(hotel.rating).toFixed(1)}
                      </span>
                    )}
                  </div>

                  {/* Interactive Dates & Guests */}
                  <div className="bg-white rounded-2xl border border-black/[0.08] divide-y divide-black/[0.08]">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setDateOpen((prev) => !prev)}
                        className="w-full grid grid-cols-2 divide-x divide-black/[0.08] text-left"
                      >
                        <div className="p-3.5">
                          <span className="block text-[10px] font-semibold uppercase tracking-wider text-forest/55">
                            Check in
                          </span>
                          <span className="mt-0.5 text-sm font-medium text-forest flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-evergreen" />
                            {format(stayDate[0].startDate, "dd MMM yyyy")}
                          </span>
                        </div>
                        <div className="p-3.5">
                          <span className="block text-[10px] font-semibold uppercase tracking-wider text-forest/55">
                            Check out
                          </span>
                          <span className="mt-0.5 text-sm font-medium text-forest">
                            {format(stayDate[0].endDate, "dd MMM yyyy")}
                          </span>
                        </div>
                      </button>

                      {dateOpen && (
                        <div className="stayvora-daterange absolute right-0 top-full mt-2 z-50 bg-white rounded-2xl shadow-float border border-black/[0.08] p-2 max-w-[calc(100vw-2rem)]">
                          <DateRange
                            editableDateInputs={true}
                            onChange={(item) => setStayDate([item.selection])}
                            moveRangeOnFirstSelection={false}
                            ranges={stayDate}
                            minDate={new Date()}
                            rangeColors={["#2F6B5F"]}
                          />
                          <div className="flex justify-end px-3 pb-2">
                            <button
                              type="button"
                              onClick={() => setDateOpen(false)}
                              className="text-xs font-semibold text-evergreen px-3 py-1.5 rounded-lg bg-sage"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 flex items-center justify-between">
                      <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-forest/55">
                          Guests
                        </span>
                        <span className="mt-0.5 text-sm font-medium text-forest flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-evergreen" />
                          {guests.adult + guests.children} guests
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setGuests((p) => ({
                              ...p,
                              adult: Math.max(1, p.adult - 1),
                            }))
                          }
                          className="w-7 h-7 rounded-full border border-black/15 text-sm font-semibold hover:border-evergreen"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setGuests((p) => ({ ...p, adult: p.adult + 1 }))
                          }
                          className="w-7 h-7 rounded-full border border-black/15 text-sm font-semibold hover:border-evergreen"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Quick Breakdown */}
                  <div className="space-y-2 text-sm text-forest/80">
                    <div className="flex justify-between">
                      <span>
                        {formatINR(nightlyRate)} × {nights}{" "}
                        {nights === 1 ? "night" : "nights"}
                      </span>
                      <span className="font-semibold text-forest">
                        {formatINR(nightlyRate * nights)}
                      </span>
                    </div>
                    {!isDirectBooking && (
                      <div className="flex justify-between text-xs text-forest/65">
                        <span>Selected rooms</span>
                        <span>
                          {selectedRoomObjects.length > 0
                            ? selectedRoomObjects.map((r) => `#${r.roomNumber}`).join(", ")
                            : "Select a room on the left"}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleProceedToCheckout}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-evergreen hover:bg-evergreen-dark text-white font-semibold text-sm py-3.5 px-5 transition-colors shadow-soft"
                  >
                    <span>Check availability</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="flex items-center justify-center gap-2 text-xs text-forest/65">
                    <ShieldCheck className="w-4 h-4 text-evergreen" />
                    <span>Best price guarantee · Instant confirmation</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Photo Lightbox Modal */}
      {galleryOpen && (
        <div className="fixed inset-0 z-50 bg-forest/95 flex items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setGalleryOpen(false)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
            aria-label="Close gallery"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => handleMove("l")}
            className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center mr-3 sm:mr-6 transition-colors shrink-0"
            aria-label="Previous photo"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="max-w-4xl w-full aspect-[16/10] rounded-2xl overflow-hidden bg-black">
            <img
              src={photos[slideNumber]}
              alt={`${hotel?.name || "Property"} photo ${slideNumber + 1}`}
              onError={handlePhotoError}
              className="w-full h-full object-contain"
            />
          </div>

          <button
            type="button"
            onClick={() => handleMove("r")}
            className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center ml-3 sm:ml-6 transition-colors shrink-0"
            aria-label="Next photo"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Hotel;
