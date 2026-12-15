import Featured from "../../components/featured/Featured";
import FeaturedPropeties from "../../components/featuredProperties/FeaturedPropeties";
import Footer from "../../components/footer/Footer";
import Header from "../../components/header/Header";
import MailList from "../../components/maillist/MailList";
import Navbar from "../../components/navbar/Navbar";
import PropertyList from "../../components/propertyList/PropertyList";

const Home = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-forest">
      <Navbar />
      <main className="flex-1">
        <Header />
        <FeaturedPropeties />
        <Featured />
        <PropertyList />
        <MailList />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
