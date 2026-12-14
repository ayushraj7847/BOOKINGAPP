import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, Building2, CheckCircle2, Upload } from "lucide-react";
import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import { FormField, TextareaField } from "../../components/formFields/FormFields";
import { useToast } from "../../components/context/ToastContext";
import { API_URL } from "../../utils/api";

const PROPERTY_TYPES = [
  { value: "hotel", label: "Hotel" },
  { value: "apartment", label: "Apartment" },
  { value: "flat", label: "Flat" },
  { value: "villa", label: "Villa" },
  { value: "resort", label: "Resort" },
  { value: "hostel", label: "Hostel" },
];

const Partner = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [createdHotel, setCreatedHotel] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    adminPassword: "",
    type: "hotel",
    city: "",
    address: "",
    distance: "",
    title: "",
    desc: "",
    rating: "",
    cheapestPrice: "",
    featured: false,
  });

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files || []));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const requiredFields = [
      ["name", "Property name"],
      ["adminPassword", "Property admin password"],
      ["city", "City"],
      ["address", "Address"],
      ["distance", "Distance from center"],
      ["title", "Property headline"],
      ["desc", "Description"],
      ["cheapestPrice", "Nightly price"],
    ];

    for (const [key, label] of requiredFields) {
      if (!String(formData[key] || "").trim()) {
        showToast(`Please enter ${label.toLowerCase()}`, "error");
        return;
      }
    }

    try {
      setLoading(true);
      setSuccess(false);

      const imageUrls = await Promise.all(
        files.map(async (file) => {
          const data = new FormData();
          data.append("file", file);
          data.append("upload_preset", "upload");

          const uploadRes = await axios.post(
            "https://api.cloudinary.com/v1_1/demvu46na/image/upload",
            data
          );

          return uploadRes.data.url;
        })
      );

      const propertyData = {
        ...formData,
        rating: formData.rating ? Number(formData.rating) : undefined,
        cheapestPrice: Number(formData.cheapestPrice),
        featured: formData.featured === true || formData.featured === "true",
        photos: imageUrls,
        rooms: [],
      };

      const res = await axios.post(`${API_URL}/hotels`, propertyData, {
        withCredentials: true,
      });

      setCreatedHotel(res.data);
      setSuccess(true);
      showToast("Property listed successfully!");
      setFiles([]);
    } catch (error) {
      showToast(
        error.response?.data?.message || "Property creation failed!",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-forest">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-forest/70 hover:text-forest mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Stayvora
        </button>

        <div className="flex items-start gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-sage text-evergreen flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-forest">
              List your property
            </h1>
            <p className="mt-1 text-sm sm:text-base text-forest/65">
              Partner with Stayvora and add your hotel, villa, apartment, or boutique stay.
            </p>
          </div>
        </div>

        {success ? (
          <div className="bg-sage rounded-3xl p-8 sm:p-10 border border-sage-border space-y-6 text-center">
            <div className="w-14 h-14 rounded-full bg-evergreen text-white flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-forest">
                Property created successfully
              </h2>
              <p className="mt-1 text-sm text-forest/70">
                Your property is now live on Stayvora.
              </p>
            </div>

            {createdHotel && (
              <div className="bg-white rounded-2xl p-5 border border-black/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-4 text-left text-sm">
                <div>
                  <span className="text-xs text-forest/55">Property Name</span>
                  <p className="font-semibold text-forest mt-0.5">
                    {createdHotel.name}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-forest/55">Hotel ID</span>
                  <p className="font-semibold text-forest mt-0.5 break-all">
                    {createdHotel._id}
                  </p>
                </div>
              </div>
            )}

            <p className="text-xs text-forest/70">
              Use your Property Name or Hotel ID with your admin password to sign into the Admin dashboard.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="rounded-xl bg-white border border-black/10 text-forest text-sm font-medium px-5 py-3"
              >
                Back to Stayvora
              </button>
              <button
                type="button"
                onClick={() => {
                  window.location.href =
                    "https://stayvora-admin.vercel.app/login";
                }}
                className="rounded-xl bg-evergreen hover:bg-evergreen-dark text-white text-sm font-semibold px-5 py-3"
              >
                Go to Admin
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-cream rounded-2xl p-6 sm:p-8 border border-black/[0.06] space-y-5">
              <h2 className="text-lg font-semibold text-forest">
                Property information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  id="name"
                  label="Property name"
                  placeholder="The Marigold House"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />

                <div className="space-y-1.5">
                  <label
                    htmlFor="type"
                    className="block text-sm font-medium text-forest"
                  >
                    Property type
                  </label>
                  <select
                    id="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="w-full rounded-xl bg-white px-4 py-3 text-sm text-forest border border-black/[0.09] focus:outline-none focus:border-evergreen"
                  >
                    {PROPERTY_TYPES.map((pt) => (
                      <option key={pt.value} value={pt.value}>
                        {pt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <FormField
                  id="city"
                  label="City"
                  placeholder="Jaipur"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
                <FormField
                  id="distance"
                  label="Distance from landmark"
                  placeholder="1 km from City Palace"
                  value={formData.distance}
                  onChange={handleChange}
                  required
                />
              </div>

              <FormField
                id="address"
                label="Full address"
                placeholder="Complete street address"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>

            <div className="bg-cream rounded-2xl p-6 sm:p-8 border border-black/[0.06] space-y-5">
              <h2 className="text-lg font-semibold text-forest">
                Property details &amp; pricing
              </h2>
              <FormField
                id="title"
                label="Property headline"
                placeholder="A calm heritage stay in the heart of Jaipur"
                value={formData.title}
                onChange={handleChange}
                required
              />
              <TextareaField
                id="desc"
                label="Description"
                placeholder="Describe the atmosphere, rooms, and nearby experiences..."
                value={formData.desc}
                onChange={handleChange}
                rows={4}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  id="rating"
                  label="Rating (0–5)"
                  type="number"
                  placeholder="4.8"
                  value={formData.rating}
                  onChange={handleChange}
                />
                <FormField
                  id="cheapestPrice"
                  label="Starting nightly price (₹)"
                  type="number"
                  placeholder="4200"
                  value={formData.cheapestPrice}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="bg-cream rounded-2xl p-6 sm:p-8 border border-black/[0.06] space-y-5">
              <h2 className="text-lg font-semibold text-forest">
                Property admin access &amp; photos
              </h2>
              <FormField
                id="adminPassword"
                label="Property admin password"
                type="password"
                placeholder="Create a secure password"
                value={formData.adminPassword}
                onChange={handleChange}
                helperText="Used to sign in to the Stayvora Admin dashboard for this property."
                required
              />

              <div>
                <label
                  htmlFor="propertyFiles"
                  className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-black/15 bg-white hover:border-evergreen p-6 cursor-pointer transition-colors"
                >
                  <Upload className="w-6 h-6 text-evergreen" />
                  <span className="text-sm font-medium text-forest">
                    Upload property photographs
                  </span>
                  <span className="text-xs text-forest/55">
                    Select one or multiple high-resolution images
                  </span>
                </label>
                <input
                  id="propertyFiles"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
                {files.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {files.map((file, idx) => (
                      <span
                        key={`${file.name}-${idx}`}
                        className="px-3 py-1 rounded-full bg-sage text-evergreen text-xs font-medium"
                      >
                        {file.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-evergreen hover:bg-evergreen-dark text-white font-semibold text-sm py-4 transition-colors disabled:opacity-60"
            >
              {loading ? "Creating property..." : "Create my property"}
            </button>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Partner;
