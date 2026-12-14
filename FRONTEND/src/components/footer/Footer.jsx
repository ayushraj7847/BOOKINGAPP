import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="bg-cream border-t border-black/[0.06] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          <div>
            <Link to="/" className="text-xl font-bold tracking-tight text-forest">
              stayvora
            </Link>
            <p className="mt-3 text-sm text-forest/70 leading-relaxed max-w-xs">
              Thoughtful stays and memorable journeys across India&apos;s most inspiring cities, heritage homes, and boutique retreats.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-forest/60 mb-4">
              Destinations
            </h3>
            <ul className="space-y-2.5 text-sm text-forest/80">
              <li>
                <Link to="/hotels?city=Jaipur" className="hover:text-evergreen transition-colors">
                  Jaipur
                </Link>
              </li>
              <li>
                <Link to="/hotels?city=Delhi" className="hover:text-evergreen transition-colors">
                  Delhi
                </Link>
              </li>
              <li>
                <Link to="/hotels?city=Mumbai" className="hover:text-evergreen transition-colors">
                  Mumbai
                </Link>
              </li>
              <li>
                <Link to="/hotels?city=Bangalore" className="hover:text-evergreen transition-colors">
                  Bangalore
                </Link>
              </li>
              <li>
                <Link to="/hotels?city=Kolkata" className="hover:text-evergreen transition-colors">
                  Kolkata
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-forest/60 mb-4">
              Property Types
            </h3>
            <ul className="space-y-2.5 text-sm text-forest/80">
              <li>
                <Link to="/hotels?type=hotel" className="hover:text-evergreen transition-colors">
                  Boutique Hotels
                </Link>
              </li>
              <li>
                <Link to="/hotels?type=villa" className="hover:text-evergreen transition-colors">
                  Private Villas
                </Link>
              </li>
              <li>
                <Link to="/hotels?type=resort" className="hover:text-evergreen transition-colors">
                  Resorts
                </Link>
              </li>
              <li>
                <Link to="/hotels?type=apartment" className="hover:text-evergreen transition-colors">
                  Apartments
                </Link>
              </li>
              <li>
                <Link to="/hotels?type=hostel" className="hover:text-evergreen transition-colors">
                  Hostels
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-forest/60 mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm text-forest/80">
              <li>
                <Link to="/hotels" className="hover:text-evergreen transition-colors">
                  Explore all stays
                </Link>
              </li>
              <li>
                <Link to="/mybookings" className="hover:text-evergreen transition-colors">
                  My bookings
                </Link>
              </li>
              <li>
                <Link to="/partner" className="hover:text-evergreen transition-colors">
                  List your property
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-evergreen transition-colors">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-black/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-forest/60">
          <p>© {new Date().getFullYear()} Stayvora. All rights reserved.</p>
          <p>Crafted for clarity, comfort, and confidence.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
