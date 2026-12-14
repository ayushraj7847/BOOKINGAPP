import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import useFetch from "../../hooks/useFetch";
import PropertyCard from "../propertyCard/PropertyCard";

const FeaturedPropeties = () => {
  const { data, loading, error } = useFetch("/hotels?limit=50");

  const properties = Array.isArray(data) ? data : [];

  const sortedProperties = [...properties]
    .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
    .slice(0, 6);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-forest">
            Popular stays
          </h2>
          <p className="mt-1 text-sm text-forest/65">
            Handpicked boutique hotels, heritage homes, and serene retreats.
          </p>
        </div>

        <Link
          to="/hotels"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-evergreen hover:text-evergreen-dark transition-colors shrink-0"
        >
          <span>View all stays</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="rounded-2xl bg-cream animate-pulse overflow-hidden border border-black/[0.04]"
            >
              <div className="aspect-[16/10] bg-cream-dark" />
              <div className="p-5 space-y-3">
                <div className="h-4 bg-cream-dark rounded w-2/3" />
                <div className="h-3 bg-cream-dark rounded w-1/3" />
                <div className="h-4 bg-cream-dark rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl bg-cream p-8 text-center text-sm text-forest/70 border border-black/[0.06]">
          Unable to load popular stays right now. Please try again shortly.
        </div>
      )}

      {!loading && !error && sortedProperties.length === 0 && (
        <div className="rounded-2xl bg-cream p-8 text-center text-sm text-forest/70 border border-black/[0.06]">
          No properties available yet.
        </div>
      )}

      {!loading && !error && sortedProperties.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedProperties.map((item) => (
            <PropertyCard key={item._id} hotel={item} variant="grid" />
          ))}
        </div>
      )}
    </section>
  );
};

export default FeaturedPropeties;
