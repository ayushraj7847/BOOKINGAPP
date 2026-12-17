import { useContext, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { SlidersHorizontal, X, ArrowUpDown } from "lucide-react";
import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import SearchBar from "../../components/searchBar/SearchBar";
import FilterSidebar from "../../components/filterSidebar/FilterSidebar";
import PropertyCard from "../../components/propertyCard/PropertyCard";
import useFetch from "../../hooks/useFetch";
import { SearchContext } from "../../components/context/searchContext";
import { matchesAmenityFilter } from "../../utils/amenities";

const DEFAULT_FILTERS = {
  minPrice: 0,
  maxPrice: 25000,
  minRating: 0,
  propertyType: "",
  amenities: [],
};

const List = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { city } = useContext(SearchContext);

  const searchParams = new URLSearchParams(location.search);
  const cityFromURL = searchParams.get("city");
  const typeFromURL = searchParams.get("type");

  const searchedCity = cityFromURL
    ? cityFromURL.trim()
    : typeFromURL
    ? ""
    : city?.trim() || "";

  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    propertyType: typeFromURL ? typeFromURL.toLowerCase() : "",
  });

  const [sortBy, setSortBy] = useState("recommended");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      propertyType: typeFromURL ? typeFromURL.toLowerCase() : "",
    }));
  }, [typeFromURL]);

  // Fetch matching city hotels from backend, then apply instant client filters + sorting
  let apiQuery = `/hotels?min=0&max=999999`;
  if (searchedCity) {
    apiQuery += `&city=${encodeURIComponent(searchedCity)}`;
  }

  const { data, loading, error } = useFetch(apiQuery);

  const hotels = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const maxPriceInData = useMemo(() => {
    if (hotels.length === 0) return 25000;
    const highest = Math.max(...hotels.map((h) => Number(h.cheapestPrice || 0)));
    return Math.max(25000, Math.ceil(highest / 1000) * 1000);
  }, [hotels]);

  const filteredHotels = useMemo(() => {
    const result = hotels.filter((hotel) => {
      const price = Number(hotel.cheapestPrice || 0);
      if (price < filters.minPrice || price > filters.maxPrice) return false;

      if (filters.minRating > 0) {
        const rating = Number(hotel.rating || 0);
        if (rating < filters.minRating) return false;
      }

      if (filters.propertyType) {
        const hotelType = String(hotel.type || "").trim().toLowerCase();
        const normalizedTarget = filters.propertyType.toLowerCase();
        if (
          hotelType !== normalizedTarget &&
          hotelType !== normalizedTarget.replace(/s$/, "")
        ) {
          return false;
        }
      }

      if (!matchesAmenityFilter(hotel, filters.amenities)) {
        return false;
      }

      return true;
    });

    if (sortBy === "price_asc") {
      return [...result].sort(
        (a, b) => Number(a.cheapestPrice || 0) - Number(b.cheapestPrice || 0)
      );
    }
    if (sortBy === "price_desc") {
      return [...result].sort(
        (a, b) => Number(b.cheapestPrice || 0) - Number(a.cheapestPrice || 0)
      );
    }
    if (sortBy === "rating_desc") {
      return [...result].sort(
        (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
      );
    }
    return result;
  }, [hotels, filters, sortBy]);

  const handleResetFilters = () => {
    setFilters({ ...DEFAULT_FILTERS, maxPrice: maxPriceInData });
    if (typeFromURL) {
      navigate(
        searchedCity
          ? `/hotels?city=${encodeURIComponent(searchedCity)}`
          : "/hotels"
      );
    }
  };

  const handleSearchSubmit = ({ destination }) => {
    const target = destination
      ? `/hotels?city=${encodeURIComponent(destination)}`
      : "/hotels";
    navigate(target, { state: { fromSearch: true } });
  };

  const headingTitle = searchedCity
    ? `Stays in ${searchedCity}`
    : filters.propertyType
    ? `${filters.propertyType.charAt(0).toUpperCase() + filters.propertyType.slice(1)} stays`
    : "Explore all stays";

  return (
    <div className="min-h-screen flex flex-col bg-white text-forest">
      <Navbar />

      {/* Compact Top Search Bar */}
      <section className="stayvora-list-search bg-cream/60 border-b border-black/[0.06] py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SearchBar
            initialCity={searchedCity}
            compact
            onSearchSubmit={handleSearchSubmit}
          />
        </div>
      </section>

      <main className="stayvora-listings flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Heading & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-black/[0.06]">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-forest">
              {headingTitle}
            </h1>
            <p className="mt-1 text-sm text-forest/65">
              {loading
                ? "Searching properties..."
                : `${filteredHotels.length} ${
                    filteredHotels.length === 1 ? "property matches" : "properties match"
                  } your search`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 rounded-xl bg-cream border border-black/10 px-4 py-2.5 text-sm font-medium text-forest hover:bg-cream-dark transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4 text-evergreen" />
              <span>Filters</span>
            </button>

            <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-black/10 px-3 py-2 text-sm">
              <ArrowUpDown className="w-4 h-4 text-evergreen shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort properties"
                className="bg-transparent text-sm font-medium text-forest focus:outline-none cursor-pointer"
              >
                <option value="recommended">Recommended</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating_desc">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Two-Column Layout */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Left Filter Sidebar */}
          <div className="hidden lg:block lg:col-span-3 sticky top-24">
            <FilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
              maxPriceLimit={maxPriceInData}
            />
          </div>

          {/* Right Listings */}
          <div className="lg:col-span-9 space-y-5">
            {loading && (
              <div className="space-y-5">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-52 rounded-2xl bg-cream animate-pulse border border-black/[0.04]"
                  />
                ))}
              </div>
            )}

            {!loading && error && (
              <div className="rounded-2xl bg-cream p-8 text-center border border-black/[0.06]">
                <h2 className="text-base font-semibold text-forest">
                  Unable to load properties
                </h2>
                <p className="mt-1 text-sm text-forest/65">
                  Please check your connection and try again.
                </p>
              </div>
            )}

            {!loading && !error && filteredHotels.length === 0 && (
              <div className="rounded-2xl bg-cream p-10 text-center border border-black/[0.06] space-y-3">
                <h2 className="text-lg font-semibold text-forest">
                  No properties found
                </h2>
                <p className="text-sm text-forest/65 max-w-md mx-auto">
                  Try widening your price range, clearing some filters, or searching another city.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-2 inline-flex items-center justify-center rounded-xl bg-evergreen hover:bg-evergreen-dark text-white text-sm font-medium px-5 py-2.5 transition-colors"
                >
                  Reset all filters
                </button>
              </div>
            )}

            {!loading &&
              !error &&
              filteredHotels.map((item) => (
                <PropertyCard
                  key={item._id}
                  hotel={item}
                  variant="horizontal"
                  linkState={{ fromSearch: true }}
                />
              ))}
          </div>
        </div>
      </main>

      {/* Mobile/Tablet Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-forest/40 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-full max-w-sm bg-white h-full overflow-y-auto p-5 shadow-float">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-forest">Filter stays</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-xl hover:bg-cream text-forest"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={handleResetFilters}
              maxPriceLimit={maxPriceInData}
            />
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-5 w-full rounded-xl bg-evergreen text-white font-semibold text-sm py-3"
            >
              Show {filteredHotels.length} stays
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default List;
