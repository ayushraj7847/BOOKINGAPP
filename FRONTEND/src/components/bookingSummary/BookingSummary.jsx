import { ShieldCheck } from "lucide-react";
import { formatDateRange, formatINR } from "../../utils/format";

const BookingSummary = ({
  hotelName,
  city,
  checkIn,
  checkOut,
  nights,
  guests,
  selectedRoomNumbers = [],
  roomSubtotal,
  taxes,
  total,
  onConfirm,
  loading = false,
  confirmLabel = "Confirm booking",
}) => {
  return (
    <div className="bg-sage rounded-2xl p-6 sm:p-8 border border-sage-border space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-forest">Booking summary</h2>
        <p className="mt-1 text-sm text-forest/65">
          Transparent pricing with no hidden fees.
        </p>
      </div>

      <div className="space-y-2 pb-5 border-b border-black/[0.08]">
        <h3 className="text-base font-semibold text-forest">{hotelName}</h3>
        {city && <p className="text-sm text-forest/70">{city}</p>}
        <p className="text-sm text-forest/80 font-medium">
          {formatDateRange(checkIn, checkOut)}
        </p>
        <p className="text-sm text-forest/75">
          {nights} {nights === 1 ? "night" : "nights"} · {guests}{" "}
          {guests === 1 ? "guest" : "guests"}
        </p>
        {selectedRoomNumbers.length > 0 && (
          <p className="text-xs font-medium text-evergreen pt-1">
            Selected rooms: {selectedRoomNumbers.join(", ")}
          </p>
        )}
      </div>

      <div className="space-y-3 text-sm">
        <div className="flex items-center justify-between text-forest/80">
          <span>Room subtotal</span>
          <span className="font-medium text-forest">{formatINR(roomSubtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-forest/80">
          <span>Taxes &amp; GST (18%)</span>
          <span className="font-medium text-forest">{formatINR(taxes)}</span>
        </div>
        <div className="pt-3 border-t border-black/[0.08] flex items-center justify-between">
          <span className="text-base font-semibold text-forest">Total</span>
          <span className="text-xl font-bold text-forest">{formatINR(total)}</span>
        </div>
      </div>

      {onConfirm && (
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="w-full rounded-xl bg-evergreen hover:bg-evergreen-dark disabled:opacity-60 text-white font-semibold text-sm py-3.5 px-5 transition-colors shadow-soft"
        >
          {loading ? "Confirming your stay..." : confirmLabel}
        </button>
      )}

      <div className="flex items-center justify-center gap-2 text-xs text-forest/65">
        <ShieldCheck className="w-4 h-4 text-evergreen" />
        <span>Instant confirmation · Best price guarantee</span>
      </div>
    </div>
  );
};

export default BookingSummary;
