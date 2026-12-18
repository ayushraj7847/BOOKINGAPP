import { useNavigate } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import useFetch from "../../hooks/useFetch";

const CITIES = [
  {
    name: "Delhi",
    tagline: "Heritage & boulevard stays",
    image:
      "https://images.pexels.com/photos/789750/pexels-photo-789750.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
  {
    name: "Mumbai",
    tagline: "Coastal luxury & skyline views",
    image:
      "https://images.pexels.com/photos/2409953/pexels-photo-2409953.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
  {
    name: "Bangalore",
    tagline: "Garden sanctuaries & modern lofts",
    image:
      "https://images.pexels.com/photos/2102587/pexels-photo-2102587.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
  {
    name: "Kolkata",
    tagline: "Colonial charm & riverfront calm",
    image:
      "https://images.pexels.com/photos/1007426/pexels-photo-1007426.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
];

export default function Featured() {
  const navigate = useNavigate();
  const { data, loading, error } = useFetch(
    "/hotels/countByCity?cities=Delhi,Mumbai,Bangalore,Kolkata"
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-forest">
            Explore by destination
          </h2>
          <p className="mt-1 text-sm text-forest/65">
            Discover curated stays across India&apos;s iconic cities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/hotels")}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-evergreen hover:text-evergreen-dark transition-colors shrink-0"
        >
          <span>All destinations</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="aspect-[4/5] rounded-2xl bg-cream animate-pulse"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl bg-cream p-6 text-center text-sm text-forest/70">
          Unable to load destination counts.
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CITIES.map((item, index) => {
            const propertyCount =
              Array.isArray(data) && data[index] ? data[index] : 0;

            return (
              <button
                type="button"
                key={item.name}
                onClick={() =>
                  navigate(`/hotels?city=${encodeURIComponent(item.name)}`)
                }
                className="group relative aspect-[4/3] sm:aspect-[4/5] rounded-2xl overflow-hidden text-left bg-cream border border-black/[0.05] shadow-soft hover:shadow-card transition-all"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <div className="inline-flex items-center gap-1 text-xs font-medium text-white/85 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-gold" />
                    <span>
                      {propertyCount}{" "}
                      {propertyCount === 1 ? "property" : "properties"}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold tracking-tight">
                    {item.name}
                  </h3>
                  <p className="text-xs text-white/80 mt-0.5">{item.tagline}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
