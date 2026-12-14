import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import useFetch from "../../hooks/useFetch";
import { SearchContext } from "../context/searchContext";
import { getNightsCount, getNightTimestamps, isDirectBookingType } from "../../utils/format";

const Reserve = ({ setOpen, hotelId }) => {
  const [selectedRooms, setSelectedRooms] = useState([]);
  const navigate = useNavigate();

  const { data, loading, error } = useFetch(`/hotels/room/${hotelId}`);
  const { data: hotelData, loading: hotelLoading } = useFetch(`/hotels/find/${hotelId}`);
  const { date, options } = useContext(SearchContext);

  const stayDate =
    date && date.length > 0 && date[0]?.startDate && date[0]?.endDate
      ? date
      : [
          {
            startDate: new Date(),
            endDate: new Date(Date.now() + 86400000),
            key: "selection",
          },
        ];

  const nightTimestamps = getNightTimestamps(stayDate[0].startDate, stayDate[0].endDate);
  const nights = getNightsCount(stayDate[0].startDate, stayDate[0].endDate);
  const rooms = Array.isArray(data) ? data.filter(Boolean) : [];
  const isDirectBooking = isDirectBookingType(hotelData?.type) || rooms.length === 0;

  const isAvailable = (roomNumber) =>
    !(roomNumber.unavailableDates || []).some((d) => {
      const normalized = new Date(d);
      normalized.setHours(0, 0, 0, 0);
      return nightTimestamps.includes(normalized.getTime());
    });

  const handleSelect = (e) => {
    const { checked, value } = e.target;
    setSelectedRooms((prev) =>
      checked ? [...prev, value] : prev.filter((item) => item !== value)
    );
  };

  const handleProceed = () => {
    if (!isDirectBooking && selectedRooms.length === 0) return;
    const selectedRoomObjects = [];
    rooms.forEach((room) => {
      (room.roomNumbers || []).forEach((rn) => {
        if (selectedRooms.includes(rn._id)) {
          selectedRoomObjects.push({
            roomId: room._id,
            roomNumberId: rn._id,
            title: room.title,
            roomNumber: rn.number,
            price: Number(room.price || hotelData?.cheapestPrice || 0),
          });
        }
      });
    });

    setOpen(false);
    navigate(`/checkout/${hotelId}`, {
      state: {
        hotel: hotelData,
        stayDate,
        guests: options,
        nights,
        nightTimestamps,
        isDirectBooking,
        selectedRooms,
        selectedRoomObjects,
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-forest/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-float border border-black/[0.08] space-y-5 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-cream text-forest"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-forest">
          {isDirectBooking ? "Confirm property stay" : "Select your rooms"}
        </h2>

        {(loading || hotelLoading) && <p className="text-sm text-forest/65">Loading rooms...</p>}
        {error && <p className="text-sm text-red-600">Unable to load rooms.</p>}

        {!loading && !hotelLoading && !isDirectBooking && (
          <div className="space-y-4">
            {rooms.map((item) => (
              <div key={item._id} className="rounded-2xl bg-cream p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-sm font-semibold text-forest">{item.title}</h3>
                    <p className="text-xs text-forest/65">{item.desc}</p>
                  </div>
                  <span className="text-sm font-bold text-forest">₹{item.price}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(item.roomNumbers || []).map((rn) => (
                    <label key={rn._id} className="inline-flex items-center gap-1.5 text-xs font-medium">
                      <input
                        type="checkbox"
                        value={rn._id}
                        disabled={!isAvailable(rn)}
                        onChange={handleSelect}
                        className="accent-evergreen"
                      />
                      <span>Room {rn.number}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={handleProceed}
          className="w-full rounded-xl bg-evergreen hover:bg-evergreen-dark text-white font-semibold text-sm py-3.5 transition-colors"
        >
          Continue to checkout
        </button>
      </div>
    </div>
  );
};

export default Reserve;
