import { SlidersHorizontal, RotateCcw } from "lucide-react";
import { AMENITY_OPTIONS } from "../../utils/amenities";
import { formatINR } from "../../utils/format";

const PROPERTY_TYPES = [
  { value: "", label: "All types" },
  { value: "hotel", label: "Hotel" },
  { value: "villa", label: "Villa" },
  { value: "resort", label: "Resort" },
  { value: "apartment", label: "Apartment" },
  { value: "flat", label: "Flat" },
  { value: "hostel", label: "Hostel" },
];

const RATING_OPTIONS = [
  { value: 0, label: "Any rating" },
  { value: 4.5, label: "4.5+ Exceptional" },
  { value: 4.0, label: "4.0+ Excellent" },
  { value: 3.5, label: "3.5+ Very Good" },
];

const FilterSidebar = ({
  filters,
  onChange,
  onReset,
  maxPriceLimit = 25000,
}) => {
  const handleAmenityToggle = (label) => {
    const exists = filters.amenities.includes(label);
    const updated = exists
      ? filters.amenities.filter((item) => item !== label)
      : [...filters.amenities, label];
    onChange({ ...filters, amenities: updated });
  };

  return (
    <aside className="bg-cream rounded-2xl p-5 sm:p-6 border border-black/[0.05] space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-black/[0.08]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-evergreen" />
          <h2 className="text-base font-semibold text-forest">Filters</h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-evergreen hover:text-evergreen-dark transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {/* Price Range */}
      <div className="space-y-3 pb-5 border-b border-black/[0.08]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-forest">Price range</h3>
          <span className="text-xs font-medium text-evergreen">
            Up to {formatINR(filters.maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={500}
          max={maxPriceLimit}
          step={500}
          value={filters.maxPrice}
          onChange={(e) =>
            onChange({ ...filters, maxPrice: Number(e.target.value) })
          }
          className="w-full accent-evergreen cursor-pointer"
          aria-label="Maximum nightly price"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] text-forest/60 mb-1">
              Min (₹)
            </label>
            <input
              type="number"
              min={0}
              value={filters.minPrice}
              onChange={(e) =>
                onChange({
                  ...filters,
                  minPrice: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full rounded-xl bg-white border border-black/10 px-3 py-1.5 text-sm text-forest focus:outline-none focus:border-evergreen"
            />
          </div>
          <div>
            <label className="block text-[11px] text-forest/60 mb-1">
              Max (₹)
            </label>
            <input
              type="number"
              min={0}
              value={filters.maxPrice}
              onChange={(e) =>
                onChange({
                  ...filters,
                  maxPrice: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full rounded-xl bg-white border border-black/10 px-3 py-1.5 text-sm text-forest focus:outline-none focus:border-evergreen"
            />
          </div>
        </div>
      </div>

      {/* Guest Rating */}
      <div className="space-y-2.5 pb-5 border-b border-black/[0.08]">
        <h3 className="text-sm font-semibold text-forest">Guest rating</h3>
        <div className="space-y-2">
          {RATING_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2.5 text-sm text-forest/80 cursor-pointer hover:text-forest"
            >
              <input
                type="radio"
                name="minRating"
                checked={filters.minRating === opt.value}
                onChange={() =>
                  onChange({ ...filters, minRating: opt.value })
                }
                className="accent-evergreen w-4 h-4 cursor-pointer"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Property Type */}
      <div className="space-y-2.5 pb-5 border-b border-black/[0.08]">
        <h3 className="text-sm font-semibold text-forest">Property type</h3>
        <div className="space-y-2">
          {PROPERTY_TYPES.map((pt) => (
            <label
              key={pt.value || "all"}
              className="flex items-center gap-2.5 text-sm text-forest/80 cursor-pointer hover:text-forest"
            >
              <input
                type="radio"
                name="propertyType"
                checked={filters.propertyType === pt.value}
                onChange={() =>
                  onChange({ ...filters, propertyType: pt.value })
                }
                className="accent-evergreen w-4 h-4 cursor-pointer"
              />
              <span>{pt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-forest">Amenities</h3>
        <div className="space-y-2">
          {AMENITY_OPTIONS.map((amenity) => (
            <label
              key={amenity.id}
              className="flex items-center gap-2.5 text-sm text-forest/80 cursor-pointer hover:text-forest"
            >
              <input
                type="checkbox"
                checked={filters.amenities.includes(amenity.label)}
                onChange={() => handleAmenityToggle(amenity.label)}
                className="accent-evergreen w-4 h-4 rounded cursor-pointer"
              />
              <span>{amenity.label}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default FilterSidebar;
