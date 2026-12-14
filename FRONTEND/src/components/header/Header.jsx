import SearchBar from "../searchBar/SearchBar";

const Header = ({ type }) => {
  if (type === "list") {
    return (
      <section className="bg-cream/60 border-b border-black/[0.06] py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SearchBar compact />
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-4">
      <div className="relative bg-sage rounded-3xl px-6 sm:px-10 lg:px-14 pt-10 sm:pt-14 pb-10 sm:pb-12 border border-sage-border">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-forest leading-[1.12]">
            Find your place to stay.
          </h1>
          <p className="mt-3 sm:mt-4 text-base sm:text-lg text-forest/75 font-normal">
            Thoughtful stays. Memorable journeys.
          </p>
        </div>

        <div className="mt-8 sm:mt-10">
          <SearchBar />
        </div>
      </div>
    </section>
  );
};

export default Header;
