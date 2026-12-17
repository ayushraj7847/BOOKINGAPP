import { Link } from "react-router-dom";
import { Heart, MapPin, Star, ArrowRight } from "lucide-react";
import { getHotelImage } from "../../utils/api";
import { formatINR } from "../../utils/format";
import { useFavorites } from "../context/FavoritesContext";
import { useToast } from "../context/ToastContext";

const PropertyCard = ({ hotel, variant = "grid", linkState }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();
  const saved = isFavorite(hotel?._id);

  const handleToggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleFavorite(hotel);
    showToast(
      added
        ? `${hotel.name} saved to your favorites`
        : `${hotel.name} removed from favorites`,
      "info"
    );
  };

  const handleImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = getHotelImage([], 1);
  };

  const photo = getHotelImage(hotel?.photos, 0);
  const formattedType = hotel?.type
    ? hotel.type.charAt(0).toUpperCase() + hotel.type.slice(1)
    : "Stay";

  if (variant === "horizontal") {
    return (
      <article className="stayvora-property-card group bg-white rounded-2xl border border-black/[0.07] shadow-soft hover:shadow-card transition-all overflow-hidden flex flex-col sm:flex-row">
        <Link
          to={`/hotels/${hotel._id}`}
          state={linkState}
          className="relative sm:w-72 md:w-80 shrink-0 aspect-[16/10] sm:aspect-auto sm:min-h-[210px] overflow-hidden bg-cream block"
        >
          <img
            src={photo}
            alt={hotel.name}
            loading="lazy"
            decoding="async"
            onError={handleImageError}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={saved ? "Remove from saved properties" : "Save property"}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 backdrop-blur flex items-center justify-center shadow-soft hover:scale-105 transition-transform"
          >
            <Heart
              className={`w-4 h-4 ${
                saved ? "fill-red-500 text-red-500" : "text-forest"
              }`}
            />
          </button>
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur text-[11px] font-semibold text-forest">
            {formattedType}
          </span>
        </Link>

        <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <Link
                  to={`/hotels/${hotel._id}`}
                  state={linkState}
                  className="text-lg sm:text-xl font-semibold text-forest hover:text-evergreen transition-colors"
                >
                  {hotel.name}
                </Link>
                <p className="mt-1 text-sm text-forest/65 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-evergreen shrink-0" />
                  <span>
                    {hotel.city}
                    {hotel.distance ? ` · ${hotel.distance}` : ""}
                  </span>
                </p>
              </div>

              {hotel.rating !== undefined && hotel.rating !== null && (
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sage text-evergreen text-xs font-semibold shrink-0">
                  <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                  <span>{Number(hotel.rating).toFixed(1)}</span>
                </div>
              )}
            </div>

            {hotel.desc && (
              <p className="mt-3 text-sm text-forest/70 line-clamp-2 leading-relaxed">
                {hotel.desc}
              </p>
            )}
          </div>

          <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between gap-4">
            <div>
              <span className="text-lg sm:text-xl font-bold text-forest">
                {formatINR(hotel.cheapestPrice)}
              </span>
              <span className="text-sm text-forest/60"> / night</span>
            </div>

            <Link
              to={`/hotels/${hotel._id}`}
              state={linkState}
              className="inline-flex items-center gap-1.5 rounded-xl bg-evergreen hover:bg-evergreen-dark text-white text-sm font-medium px-4 py-2.5 transition-colors"
            >
              <span>View details</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <Link
      to={`/hotels/${hotel._id}`}
      state={linkState}
      className="stayvora-property-card group block rounded-2xl bg-white border border-black/[0.06] shadow-soft hover:shadow-card transition-all overflow-hidden"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-cream">
        <img
          src={photo}
          alt={hotel.name}
          loading="lazy"
          decoding="async"
          onError={handleImageError}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-label={saved ? "Remove from saved properties" : "Save property"}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 backdrop-blur flex items-center justify-center shadow-soft hover:scale-105 transition-transform"
        >
          <Heart
            className={`w-4 h-4 ${
              saved ? "fill-red-500 text-red-500" : "text-forest"
            }`}
          />
        </button>
      </div>

      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-forest group-hover:text-evergreen transition-colors line-clamp-1">
            {hotel.name}
          </h3>
          {hotel.rating !== undefined && hotel.rating !== null && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-forest shrink-0">
              <Star className="w-3.5 h-3.5 fill-gold text-gold" />
              {Number(hotel.rating).toFixed(1)}
            </span>
          )}
        </div>

        <p className="mt-1 text-xs text-forest/60 truncate">
          {hotel.city}
          {hotel.type ? ` · ${formattedType}` : ""}
        </p>

        <p className="mt-3 text-sm text-forest/75">
          <span className="font-semibold text-forest">
            {formatINR(hotel.cheapestPrice)}
          </span>{" "}
          / night
        </p>
      </div>
    </Link>
  );
};

export default PropertyCard;
