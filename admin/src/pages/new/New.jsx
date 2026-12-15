import "./new.scss";
import Sidebar from "../../components/sidebar/Sidebar";
import Navbar from "../../components/navbar/Navbar";
import DriveFolderUploadOutlinedIcon from "@mui/icons-material/DriveFolderUploadOutlined";
import { useState } from "react";
import axios from "axios";

const API_URL =
  process.env.REACT_APP_API_URL ||
  "https://stayvora-backend.onrender.com/api";

const New = ({ inputs, title }) => {
  const [file, setFile] = useState("");
  const [info, setInfo] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleChange = (e) => {
    const value =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setInfo((prev) => ({
      ...prev,
      [e.target.id]: value,
    }));
  };

  const handleClick = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      let imgUrl = "";

      if (file) {
        const data = new FormData();
        data.append("file", file);
        data.append("upload_preset", "upload");
        const uploadRes = await axios.post(
          "https://api.cloudinary.com/v1_1/demvu46na/image/upload",
          data
        );
        imgUrl = uploadRes.data.url;
      }

      const newUser = {
        ...info,
        ...(imgUrl ? { img: imgUrl } : {}),
      };

      await axios.post(`${API_URL}/auth/register`, newUser, {
        withCredentials: true,
      });

      alert("User created successfully!");
      setInfo({});
      setFile("");
    } catch (error) {
      alert(error.response?.data?.message || "User creation failed!");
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
              <h1>{title}</h1>
              <p>Create a new guest or admin account.</p>
            </div>
          </div>

          <div className="sv-form-card">
            <div className="sv-form-preview">
              <img
                src={
                  file
                    ? URL.createObjectURL(file)
                    : "https://images.pexels.com/photos/941693/pexels-photo-941693.jpeg?auto=compress&cs=tinysrgb&w=400"
                }
                alt="User preview"
              />
              <label htmlFor="file" className="sv-btn-secondary">
                <DriveFolderUploadOutlinedIcon fontSize="small" />
                <span>Upload photo</span>
              </label>
              <input
                type="file"
                id="file"
                onChange={(e) => setFile(e.target.files[0])}
                style={{ display: "none" }}
              />
            </div>

            <form onSubmit={handleClick} className="sv-form-grid">
              {inputs.map((input) => (
                <div className="sv-field" key={input.id}>
                  <label htmlFor={input.id}>{input.label}</label>
                  <input
                    onChange={handleChange}
                    type={input.type}
                    placeholder={input.placeholder}
                    id={input.id}
                  />
                </div>
              ))}

              <div className="sv-field full">
                <button type="submit" className="sv-btn-primary" disabled={submitting}>
                  {submitting ? "Creating..." : "Create user"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default New;
