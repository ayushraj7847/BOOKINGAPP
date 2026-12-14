const DashboardStats = ({ items = [] }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
      {items.map((item) => {
        const displayValue =
          typeof item.value === "number" && item.padZero !== false
            ? String(item.value).padStart(2, "0")
            : item.value;

        return (
          <div
            key={item.label}
            onClick={item.onClick}
            className={`bg-sage rounded-2xl p-6 border border-sage-border flex items-baseline gap-4 transition-all ${
              item.onClick
                ? "cursor-pointer hover:border-evergreen/40 hover:shadow-soft"
                : ""
            }`}
          >
            <span className="text-3xl sm:text-4xl font-bold tracking-tight text-forest">
              {displayValue}
            </span>
            <span className="text-sm font-medium text-forest/70">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default DashboardStats;
