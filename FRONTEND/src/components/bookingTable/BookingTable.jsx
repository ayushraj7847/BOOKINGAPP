import { formatINR } from "../../utils/format";

const BookingTable = ({ bookings = [], onCancel }) => {
  if (!bookings || bookings.length === 0) {
    return (
      <div className="bg-cream rounded-2xl p-8 text-center text-sm text-forest/65 border border-black/[0.05]">
        No bookings to display.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-white rounded-2xl border border-black/[0.08] shadow-soft">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-cream border-b border-black/[0.07]">
            <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-forest/65">
              Property
            </th>
            <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-forest/65">
              Dates
            </th>
            <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-forest/65">
              Rooms
            </th>
            <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-forest/65">
              Total
            </th>
            <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-forest/65">
              Status
            </th>
            {onCancel && (
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-forest/65 text-right">
                Action
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-black/[0.06] text-sm">
          {bookings.map((booking) => {
            const isConfirmed = booking.status === "Confirmed";
            return (
              <tr key={booking._id} className="hover:bg-cream/40 transition-colors">
                <td className="py-4 px-5 font-medium text-forest">
                  <div>{booking.hotel?.name || "Property"}</div>
                  <div className="text-xs text-forest/60">
                    {booking.hotel?.city || "India"}
                  </div>
                </td>
                <td className="py-4 px-5 text-forest/80 whitespace-nowrap">
                  {booking.checkIn
                    ? new Date(booking.checkIn).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "N/A"}{" "}
                  –{" "}
                  {booking.checkOut
                    ? new Date(booking.checkOut).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "N/A"}
                </td>
                <td className="py-4 px-5 text-forest/80">
                  {booking.rooms?.length > 0
                    ? booking.rooms.map((r) => `#${r.roomNumber}`).join(", ")
                    : "Entire property"}
                </td>
                <td className="py-4 px-5 font-semibold text-forest">
                  {formatINR(booking.totalPrice)}
                </td>
                <td className="py-4 px-5">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                      isConfirmed
                        ? "bg-sage text-evergreen"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {booking.status || "Confirmed"}
                  </span>
                </td>
                {onCancel && (
                  <td className="py-4 px-5 text-right">
                    {isConfirmed && (
                      <button
                        type="button"
                        onClick={() => onCancel(booking._id)}
                        className="text-xs font-medium text-red-700 hover:text-red-800 underline underline-offset-2"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default BookingTable;
