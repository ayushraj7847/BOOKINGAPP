import { useNavigate } from "react-router-dom";
import useFetch from "../../hooks/useFetch";

const PROPERTY_TYPES = [
  {
    type: "hotel",
    title: "Hotels",
    image:
      "https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    type: "apartment",
    title: "Apartments",
    image:
      "https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    type: "flat",
    title: "Flats",
    image:
      "https://images.pexels.com/photos/261388/pexels-photo-261388.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    type: "villa",
    title: "Villas",
    image:
      "https://images.pexels.com/photos/1438832/pexels-photo-1438832.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    type: "resort",
    title: "Resorts",
    image:
      "https://images.pexels.com/photos/338504/pexels-photo-338504.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    type: "hostel",
    title: "Hostels",
    image:
      "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
];

const PropertyList = () => {
  const navigate = useNavigate();
  const { data, loading, error } = useFetch("/hotels/countByType");

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-forest">
          Browse by property type
        </h2>
        <p className="mt-1 text-sm text-forest/65">
          Choose the atmosphere that suits your journey.
        </p>
      </div>

      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="aspect-[4/3] rounded-2xl bg-cream animate-pulse" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl bg-cream p-6 text-center text-sm text-forest/70">
          Unable to load property types.
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {PROPERTY_TYPES.map((item, index) => {
            const count = Array.isArray(data) && data[index]?.count ? data[index].count : 0;

            return (
              <button
                type="button"
                key={item.type}
                onClick={() => navigate(`/hotels?type=${item.type}`)}
                className="group text-left rounded-2xl bg-white border border-black/[0.06] shadow-soft hover:shadow-card transition-all overflow-hidden"
              >
                <div className="aspect-[4/3] overflow-hidden bg-cream">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                  />
                </div>
                <div className="p-3.5">
                  <h3 className="text-sm font-semibold text-forest group-hover:text-evergreen transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-forest/60 mt-0.5">
                    {count} {count === 1 ? "stay" : "stays"}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default PropertyList;
