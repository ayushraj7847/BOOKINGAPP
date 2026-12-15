import "./chart.scss";
import {
  AreaChart,
  Area,
  XAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const Chart = ({ aspect = 2 / 1, bookings = [], loading = false }) => {
  const now = new Date();
  const months = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      month: date.toLocaleString("en-US", { month: "short" }),
      year: date.getFullYear(),
      monthIndex: date.getMonth(),
      Total: 0,
    });
  }

  (Array.isArray(bookings) ? bookings : []).forEach((booking) => {
    if (booking.status !== "Confirmed") return;
    const bookingDate = new Date(booking.createdAt);
    const amount = Number(booking.totalPrice || 0);
    const matchingMonth = months.find(
      (item) =>
        item.year === bookingDate.getFullYear() &&
        item.monthIndex === bookingDate.getMonth()
    );
    if (matchingMonth) {
      matchingMonth.Total += amount;
    }
  });

  if (loading) {
    return <div className="chart">Loading revenue trend...</div>;
  }

  return (
    <div className="chart">
      <div className="title">Last 6 months revenue</div>

      <ResponsiveContainer width="100%" aspect={aspect}>
        <AreaChart
          data={months}
          margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="stayvoraRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2F6B5F" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#2F6B5F" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(20, 43, 43, 0.08)" />
          <XAxis dataKey="month" stroke="rgba(20, 43, 43, 0.55)" fontSize={12} />
          <Tooltip
            formatter={(value) => [
              `₹${Number(value).toLocaleString("en-IN")}`,
              "Revenue",
            ]}
          />
          <Area
            type="monotone"
            dataKey="Total"
            stroke="#2F6B5F"
            fill="url(#stayvoraRevenue)"
            strokeWidth={2.5}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Chart;
