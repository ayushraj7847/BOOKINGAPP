import { useState } from "react";
import "./list.scss";
import Sidebar from "../../components/sidebar/Sidebar";
import Navbar from "../../components/navbar/Navbar";
import Datatable from "../../components/datatable/Datatable";

const List = ({ columns }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="admin-shell">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="admin-main">
        <Navbar onMenuClick={() => setMobileMenuOpen(true)} />

        <div className="admin-content">
          <Datatable columns={columns} />
        </div>
      </div>
    </div>
  );
};

export default List;
