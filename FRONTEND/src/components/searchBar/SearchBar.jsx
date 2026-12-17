import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DateRange } from "react-date-range";
import { format } from "date-fns";
import { MapPin, Calendar, Users, Search, Minus, Plus } from "lucide-react";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { SearchContext } from "../context/searchContext";

const SearchBar = ({ initialCity = "", compact = false, onSearchSubmit }) => {
  const navigate = useNavigate();
  const { city, date, options, dispatch } = useContext(SearchContext);

  const [destination, setDestination] = useState(initialCity || city || "");
  const [hasChosenDates, setHasChosenDates] = useState(
    Boolean(date && date.length > 0 && date[0]?.startDate && date[0]?.endDate)
  );
  const [dateRange, setDateRange] = useState(() => {
    if (date && date.length > 0 && date[0]?.startDate && date[0]?.endDate) {
      return [
        {
          startDate: new Date(date[0].startDate),
          endDate: new Date(date[0].endDate),
          key: "selection",
        },
      ];
    }
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    return [
      {
        startDate: today,
        endDate: tomorrow,
        key: "selection",
      },
    ];
  });

  const [guestOptions, setGuestOptions] = useState({
    adult: options?.adult || 2,
    children: options?.children || 0,
    room: options?.room || 1,
  });

  const [openDate, setOpenDate] = useState(false);
  const [openOptions, setOpenOptions] = useState(false);

  const dateRef = useRef(null);
  const guestsRef = useRef(null);

  useEffect(() => {
    if (initialCity !== undefined && initialCity !== "") {
      setDestination(initialCity);
    }
  }, [initialCity]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dateRef.current && !dateRef.current.contains(e.target)) {
        setOpenDate(false);
      }
      if (guestsRef.current && !guestsRef.current.contains(e.target)) {
        setOpenOptions(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleOption = (name, operation) => {
    setGuestOptions((prev) => ({
      ...prev,
      [name]: operation === "i" ? prev[name] + 1 : prev[name] - 1,
    }));
  };

  const totalGuests = guestOptions.adult + guestOptions.children;

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setOpenDate(false);
    setOpenOptions(false);

    dispatch({
      type: "NEW_SEARCH",
      payload: {
        destination: destination.trim(),
        date: dateRange,
        options: guestOptions,
      },
    });

    if (onSearchSubmit) {
      onSearchSubmit({
        destination: destination.trim(),
        date: dateRange,
        options: guestOptions,
      });
      return;
    }

    const query = destination.trim()
      ? `/hotels?city=${encodeURIComponent(destination.trim())}`
      : "/hotels";

    navigate(query, {
      state: {
        destination: destination.trim(),
        date: dateRange,
        options: guestOptions,
        fromSearch: true,
      },
    });
  };

  return (
    <form
      onSubmit={handleSearch}
      className={`stayvora-search bg-white rounded-2xl border border-black/[0.08] shadow-card ${
        compact ? "p-2 sm:p-2.5" : "p-2.5 sm:p-3"
      }`}
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 sm:gap-2.5 items-stretch">
        {/* Destination */}
        <div className="md:col-span-4 flex flex-col justify-center px-4 py-2.5 rounded-xl bg-white hover:bg-cream/60 transition-colors border border-transparent focus-within:border-evergreen/40 focus-within:bg-white">
          <label
            htmlFor="search-destination"
            className="text-[11px] font-semibold uppercase tracking-wider text-forest/55 flex items-center gap-1.5"
          >
            <MapPin className="w-3.5 h-3.5 text-evergreen" />
            Destination
          </label>
          <input
            id="search-destination"
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Where are you going?"
            className="mt-0.5 w-full bg-transparent text-sm font-medium text-forest placeholder:text-forest/45 focus:outline-none"
          />
        </div>

        {/* Check-in & Check-out */}
        <div
          ref={dateRef}
          className="md:col-span-4 relative grid grid-cols-2 divide-x divide-black/[0.08]"
        >
          <button
            type="button"
            onClick={() => {
              setOpenDate((prev) => !prev);
              setOpenOptions(false);
            }}
            className="text-left px-4 py-2.5 rounded-l-xl hover:bg-cream/60 transition-colors flex flex-col justify-center"
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-forest/55 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-evergreen" />
              Check in
            </span>
            <span className="mt-0.5 text-sm font-medium text-forest truncate">
              {hasChosenDates
                ? format(dateRange[0].startDate, "dd MMM yyyy")
                : "Add date"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOpenDate((prev) => !prev);
              setOpenOptions(false);
            }}
            className="text-left px-4 py-2.5 rounded-r-xl hover:bg-cream/60 transition-colors flex flex-col justify-center"
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-forest/55">
              Check out
            </span>
            <span className="mt-0.5 text-sm font-medium text-forest truncate">
              {hasChosenDates
                ? format(dateRange[0].endDate, "dd MMM yyyy")
                : "Add date"}
            </span>
          </button>

          {openDate && (
            <div className="stayvora-daterange absolute top-full left-0 sm:left-1/2 sm:-translate-x-1/2 mt-3 z-50 bg-white rounded-2xl shadow-float border border-black/[0.08] p-2 overflow-hidden max-w-[calc(100vw-2rem)]">
              <DateRange
                editableDateInputs={true}
                onChange={(item) => {
                  setDateRange([item.selection]);
                  setHasChosenDates(true);
                }}
                moveRangeOnFirstSelection={false}
                ranges={dateRange}
                minDate={new Date()}
                rangeColors={["#66735b"]}
              />
              <div className="flex justify-end px-3 pb-2">
                <button
                  type="button"
                  onClick={() => setOpenDate(false)}
                  className="text-xs font-semibold text-evergreen hover:text-evergreen-dark px-3 py-1.5 rounded-lg bg-sage"
                >
                  Apply dates
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Guests */}
        <div ref={guestsRef} className="md:col-span-2 relative flex flex-col justify-center">
          <button
            type="button"
            onClick={() => {
              setOpenOptions((prev) => !prev);
              setOpenDate(false);
            }}
            className="w-full h-full text-left px-4 py-2.5 rounded-xl hover:bg-cream/60 transition-colors flex flex-col justify-center"
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-forest/55 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-evergreen" />
              Guests
            </span>
            <span className="mt-0.5 text-sm font-medium text-forest truncate">
              {totalGuests} {totalGuests === 1 ? "guest" : "guests"}
              {guestOptions.room > 1 ? ` · ${guestOptions.room} rooms` : ""}
            </span>
          </button>

          {openOptions && (
            <div className="absolute top-full right-0 mt-3 w-72 bg-white rounded-2xl shadow-float border border-black/[0.08] p-4 z-50 space-y-4">
              {[
                { key: "adult", label: "Adults", sub: "Ages 13+", min: 1 },
                { key: "children", label: "Children", sub: "Ages 0–12", min: 0 },
                { key: "room", label: "Rooms", sub: "Minimum 1", min: 1 },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-forest">{item.label}</p>
                    <p className="text-xs text-forest/55">{item.sub}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={guestOptions[item.key] <= item.min}
                      onClick={() => handleOption(item.key, "d")}
                      className="w-8 h-8 rounded-full border border-black/15 flex items-center justify-center text-forest disabled:opacity-35 hover:border-evergreen transition-colors"
                      aria-label={`Decrease ${item.label}`}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-5 text-center text-sm font-semibold text-forest">
                      {guestOptions[item.key]}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOption(item.key, "i")}
                      className="w-8 h-8 rounded-full border border-black/15 flex items-center justify-center text-forest hover:border-evergreen transition-colors"
                      aria-label={`Increase ${item.label}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setOpenOptions(false)}
                className="w-full py-2 rounded-xl bg-sage text-evergreen text-xs font-semibold hover:bg-sage-border/60 transition-colors"
              >
                Done
              </button>
            </div>
          )}
        </div>

        {/* Search Button */}
        <div className="md:col-span-2 flex">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-evergreen hover:bg-evergreen-dark text-white font-medium text-sm px-5 py-3.5 transition-colors shadow-soft"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </div>
      </div>
    </form>
  );
};

export default SearchBar;
