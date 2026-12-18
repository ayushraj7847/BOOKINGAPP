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
    <section className="stayvora-hero">
      <div className="stayvora-hero__inner max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="stayvora-hero__copy">
          <span className="stayvora-hero__eyebrow">A considered collection of stays</span>
          <h1>
            Stay somewhere
            <br />
            <em>remembered.</em>
          </h1>
          <p>Places with a sense of place. Moments that stay with you.</p>
        </div>
        <div className="stayvora-hero__search">
          <SearchBar />
        </div>
      </div>
    </section>
  );
};

export default Header;
