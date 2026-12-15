import { useNavigate } from "react-router-dom";
import { ArrowRight, Building2, ShieldCheck, TrendingUp } from "lucide-react";

const MailList = () => {
  const navigate = useNavigate();

  return (
    <section
      id="experiences"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12"
    >
      <div className="bg-forest text-white rounded-3xl p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-gold">
            Host with Stayvora
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
            Share your hotel, villa, or heritage stay with thoughtful travelers.
          </h2>
          <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-xl">
            List your property in minutes, manage room availability seamlessly, and welcome guests who value clarity, comfort, and authentic hospitality.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate("/partner")}
              className="inline-flex items-center gap-2 rounded-xl bg-evergreen hover:bg-evergreen-dark text-white text-sm font-semibold px-6 py-3.5 transition-colors"
            >
              <span>Become a partner</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate("/hotels")}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium px-5 py-3.5 transition-colors"
            >
              <span>Explore stays</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-1 gap-4">
          {[
            {
              icon: Building2,
              title: "Curated listing setup",
              desc: "Publish rooms, nightly rates, and photography with ease.",
            },
            {
              icon: TrendingUp,
              title: "Real-time booking insights",
              desc: "Track reservations, occupancy, and revenue in your admin hub.",
            },
            {
              icon: ShieldCheck,
              title: "Trusted guest verification",
              desc: "Confirmed bookings with clear dates and transparent pricing.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-2xl bg-white/[0.06] border border-white/10 p-4"
              >
                <div className="w-10 h-10 rounded-xl bg-evergreen/40 text-gold flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-white/70 mt-0.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default MailList;
