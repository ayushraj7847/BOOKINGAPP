import "./table.scss";

const List = ({ bookings = [], loading = false }) => {
  if (loading) {
    return (
      <div className="sv-table-card">
        <div className="sv-table-empty">Loading recent bookings...</div>
      </div>
    );
  }

  const rows = bookings.slice(0, 8);

  return (
    <div className="sv-table-card">
      <div className="sv-table-scroll">
        <table className="sv-table">
          <thead>
            <tr>
              <th>GUEST</th>
              <th>PROPERTY</th>
              <th>DATE</th>
              <th>AMOUNT</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {rows.length > 0 ? (
              rows.map((row) => {
                const status = row.status || "Pending";
                const isConfirmed = status.toLowerCase() === "confirmed";
                const guestName =
                  row.guestName || row.user?.username || "Guest";
                const dateText = row.checkIn
                  ? new Date(row.checkIn).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : row.createdAt
                  ? new Date(row.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "N/A";

                return (
                  <tr key={row._id}>
                    <td className="guest-cell">{guestName}</td>
                    <td>{row.hotel?.name || "Property"}</td>
                    <td>{dateText}</td>
                    <td className="amount-cell">
                      ₹{Number(row.totalPrice || 0).toLocaleString("en-IN")}
                    </td>
                    <td>
                      <span
                        className={`sv-status ${
                          isConfirmed ? "confirmed" : "pending"
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="sv-table-empty">
                  No recent bookings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default List;
