import "./featured.scss";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

const Featured = ({ bookings = [], loading = false }) => {
  const list = Array.isArray(bookings) ? bookings : [];
  const isConfirmed = (b) => b.status === "Confirmed";
  const getAmount = (b) => Number(b.totalPrice || 0);
  const getDate = (b) => new Date(b.createdAt);

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfLast7Days = new Date();
  startOfLast7Days.setDate(now.getDate() - 7);
  const startOfLast30Days = new Date();
  startOfLast30Days.setDate(now.getDate() - 30);

  const sumSince = (since) =>
    list
      .filter((b) => isConfirmed(b) && getDate(b) >= since && getDate(b) <= now)
      .reduce((total, b) => total + getAmount(b), 0);

  const todayRevenue = sumSince(startOfToday);
  const lastWeekRevenue = sumSince(startOfLast7Days);
  const lastMonthRevenue = sumSince(startOfLast30Days);
  const totalRevenue = list
    .filter(isConfirmed)
    .reduce((total, b) => total + getAmount(b), 0);

  const todayPercentage =
    totalRevenue > 0
      ? Math.min(Math.round((todayRevenue / totalRevenue) * 100), 100)
      : 0;

  if (loading) {
    return (
      <div className="featured">
        <span>Loading revenue breakdown...</span>
      </div>
    );
  }

  return (
    <div className="featured">
      <div className="featured-header">
        <h3 className="itemTitle">Revenue summary</h3>
        <span className="tag">Confirmed</span>
      </div>

      <div className="featured-body">
        <div className="featuredChart">
          <CircularProgressbar
            value={todayPercentage}
            text={`${todayPercentage}%`}
            strokeWidth={6}
            styles={buildStyles({
              pathColor: "#2F6B5F",
              textColor: "#142B2B",
              trailColor: "#EAF2EE",
            })}
          />
        </div>

        <p className="title">Today&apos;s revenue</p>
        <p className="amount">₹{todayRevenue.toLocaleString("en-IN")}</p>
        <p className="desc">Share of total confirmed revenue generated today</p>

        <div className="summary">
          <div className="item">
            <div className="itemTitle">Last 7 days</div>
            <div className="itemResult">
              ₹{lastWeekRevenue.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="item">
            <div className="itemTitle">Last 30 days</div>
            <div className="itemResult">
              ₹{lastMonthRevenue.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="item">
            <div className="itemTitle">All time</div>
            <div className="itemResult">
              ₹{totalRevenue.toLocaleString("en-IN")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Featured;
