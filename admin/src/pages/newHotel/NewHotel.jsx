import "./newHotel.scss";
import Sidebar from "../../components/sidebar/Sidebar";
import Navbar from "../../components/navbar/Navbar";
import DriveFolderUploadOutlinedIcon from "@mui/icons-material/DriveFolderUploadOutlined";
import { useState } from "react";
import { hotelInputs } from "../../formSource.js";
import axios from "axios";
import useFetch from "../../context/hooks/useFetch";

const API_URL =
  process.env.REACT_APP_API_URL ||
  "https://stayvora-backend.onrender.com/api";

const NewHotel = () => {
  const [files, setFiles] = useState("");
  const [info, setInfo] = useState({});
  const [rooms, setRooms] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { data, loading } = useFetch("/rooms");

  const handleChange = (e) => {
    setInfo((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };

  const handleSelect = (e) => {
    const value = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );
    setRooms(value);
  };

  const handleClick = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      const list = files
        ? await Promise.all(
            Object.values(files).map(async (file) => {
              const data = new FormData();
              data.append("file", file);
              data.append("upload_preset", "upload");
              const uploadRes = await axios.post(
                "https://api.cloudinary.com/v1_1/demvu46na/image/upload",
                data
              );
              return uploadRes.data.url;
            })
          )
        : [];

      const newhotel = {
        ...info,
        rooms,
        photos: list,
      };

      await axios.post(`${API_URL}/hotels`, newhotel, {
        withCredentials: true,
      });

      alert("Property has been created successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Property creation failed!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-shell">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="admin-main">
        <Navbar onMenuClick={() => setMobileMenuOpen(true)} />

        <div className="admin-content">
          <div className="admin-page-header">
            <div>
              <h1>Add new property</h1>
              <p>Create a new stay listing with photos and room assignments.</p>
            </div>
          </div>

          <div className="sv-form-card">
            <div className="sv-form-preview">
              <img
                src={
                  files && files.length > 0
                    ? URL.createObjectURL(files[0])
                    : "https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg?auto=compress&cs=tinysrgb&w=600"
                }
                alt="Property preview"
              />
              <label htmlFor="file" className="sv-btn-secondary">
                <DriveFolderUploadOutlinedIcon fontSize="small" />
                <span>Upload images</span>
              </label>
              <input
                type="file"
                id="file"
                multiple
                onChange={(e) => setFiles(e.target.files)}
                style={{ display: "none" }}
              />
            </div>

            <form onSubmit={handleClick} className="sv-form-grid">
              {hotelInputs.map((input) => (
                <div className="sv-field" key={input.id}>
                  <label htmlFor={input.id}>{input.label}</label>
                  <input
                    id={input.id}
                    onChange={handleChange}
                    type={input.type}
                    placeholder={input.placeholder}
                  />
                </div>
              ))}

              <div className="sv-field">
                <label htmlFor="adminPassword">Property Admin Password</label>
                <input
                  id="adminPassword"
                  type="password"
                  placeholder="Enter property admin password"
                  onChange={handleChange}
                />
              </div>

              <div className="sv-field">
                <label htmlFor="featured">Featured</label>
                <select id="featured" onChange={handleChange} defaultValue="false">
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              </div>

              <div className="sv-field full">
                <label htmlFor="rooms">Rooms</label>
                <select id="rooms" multiple onChange={handleSelect}>
                  {loading ? (
                    <option>Loading...</option>
                  ) : data && data.length > 0 ? (
                    data.map((room) => (
                      <option key={room._id} value={room._id}>
                        {room.title}
                      </option>
                    ))
                  ) : (
                    <option disabled>No rooms found</option>
                  )}
                </select>
              </div>

              <div className="sv-field full">
                <button type="submit" className="sv-btn-primary" disabled={submitting}>
                  {submitting ? "Creating..." : "Create property"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewHotel;
