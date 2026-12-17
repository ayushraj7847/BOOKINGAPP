import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowRight } from "lucide-react";
import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import { FormField } from "../../components/formFields/FormFields";
import { AuthContext } from "../../components/context/AuthContext.jsx";
import { useToast } from "../../components/context/ToastContext.jsx";
import { API_URL } from "../../utils/api";

const Register = () => {
  const [credentials, setCredentials] = useState({
    username: "",
    email: "",
    country: "",
    city: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});

  const { dispatch, error, loading } = useContext(AuthContext);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { id, value } = e.target;
    setCredentials((prev) => ({ ...prev, [id]: value }));
    if (fieldErrors[id]) {
      setFieldErrors((prev) => ({ ...prev, [id]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = {};
    if (!credentials.username.trim()) nextErrors.username = "Username is required.";
    if (
      !credentials.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email.trim())
    ) {
      nextErrors.email = "Valid email address is required.";
    }
    if (!credentials.country.trim()) nextErrors.country = "Country is required.";
    if (!credentials.city.trim()) nextErrors.city = "City is required.";
    if (!credentials.password || credentials.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    dispatch({ type: "LOGIN_START" });

    try {
      const res = await axios.post(`${API_URL}/auth/register`, credentials, {
        withCredentials: true,
      });

      dispatch({
        type: "LOGIN_SUCCESS",
        payload: {
          ...res.data.details,
          isAdmin: res.data.isAdmin,
        },
      });

      showToast("Account created! Welcome to Stayvora.");
      navigate("/");
    } catch (err) {
      const errPayload = err.response?.data || {
        message: "Registration failed",
      };
      dispatch({
        type: "LOGIN_FAILURE",
        payload: errPayload,
      });
      showToast(errPayload.message || "Registration failed", "error");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-forest">
      <Navbar />

      <main className="stayvora-auth-main flex-1 flex items-center justify-center px-4 py-12 sm:py-16">
        <div className="stayvora-auth-card max-w-lg w-full bg-cream rounded-3xl p-8 sm:p-10 border border-black/[0.06] shadow-card space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-evergreen">
              Join Stayvora
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-forest">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-forest/65">
              Start booking thoughtful stays and managing your trips effortlessly.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              id="username"
              label="Username"
              placeholder="alex_morgan"
              value={credentials.username}
              onChange={handleChange}
              error={fieldErrors.username}
              required
              autoComplete="username"
            />

            <FormField
              id="email"
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={credentials.email}
              onChange={handleChange}
              error={fieldErrors.email}
              required
              autoComplete="email"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                id="country"
                label="Country"
                placeholder="India"
                value={credentials.country}
                onChange={handleChange}
                error={fieldErrors.country}
                required
                autoComplete="country-name"
              />
              <FormField
                id="city"
                label="City"
                placeholder="Jaipur"
                value={credentials.city}
                onChange={handleChange}
                error={fieldErrors.city}
                required
                autoComplete="address-level2"
              />
            </div>

            <FormField
              id="password"
              label="Password"
              type="password"
              placeholder="At least 6 characters"
              value={credentials.password}
              onChange={handleChange}
              error={fieldErrors.password}
              required
              autoComplete="new-password"
            />

            {error?.message && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
                {error.message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-evergreen hover:bg-evergreen-dark text-white font-semibold text-sm py-3.5 transition-colors disabled:opacity-60"
            >
              <span>{loading ? "Creating account..." : "Create account"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-black/[0.08] text-center text-sm text-forest/70">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-evergreen hover:text-evergreen-dark"
            >
              Sign in
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Register;
