import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowRight } from "lucide-react";
import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import { FormField } from "../../components/formFields/FormFields";
import { AuthContext } from "../../components/context/AuthContext.jsx";
import { useToast } from "../../components/context/ToastContext.jsx";
import { API_URL } from "../../utils/api";

const Login = () => {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});

  const { loading, error, dispatch } = useContext(AuthContext);
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.redirectTo || "/";
  const checkoutState = location.state?.checkoutState;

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
    if (!credentials.username.trim()) {
      nextErrors.username = "Username is required.";
    }
    if (!credentials.password) {
      nextErrors.password = "Password is required.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    dispatch({ type: "LOGIN_START" });

    try {
      const res = await axios.post(
        `${API_URL}/auth/login`,
        {
          username: credentials.username.trim(),
          password: credentials.password,
        },
        { withCredentials: true }
      );

      dispatch({
        type: "LOGIN_SUCCESS",
        payload: {
          ...res.data.details,
          isAdmin: res.data.isAdmin,
        },
      });

      showToast(`Welcome back, ${res.data.details?.username || "traveler"}!`);
      navigate(redirectTo, {
        state: checkoutState ? checkoutState : undefined,
      });
    } catch (err) {
      const errPayload = err.response?.data || {
        message: "Invalid username or password",
      };
      dispatch({
        type: "LOGIN_FAILURE",
        payload: errPayload,
      });
      showToast(errPayload.message || "Sign in failed", "error");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-forest">
      <Navbar />

      <main className="stayvora-auth-main flex-1 flex items-center justify-center px-4 py-12 sm:py-16">
        <div className="stayvora-auth-card max-w-md w-full bg-cream rounded-3xl p-8 sm:p-10 border border-black/[0.06] shadow-card space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-evergreen">
              Stayvora Account
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-forest">
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-forest/65">
              Sign in to manage your stays and bookings.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              id="username"
              label="Username"
              placeholder="Enter your username"
              value={credentials.username}
              onChange={handleChange}
              error={fieldErrors.username}
              required
              autoComplete="username"
            />

            <FormField
              id="password"
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={credentials.password}
              onChange={handleChange}
              error={fieldErrors.password}
              required
              autoComplete="current-password"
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
              <span>{loading ? "Signing in..." : "Sign in"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-black/[0.08] text-center text-sm text-forest/70">
            New to Stayvora?{" "}
            <Link
              to="/register"
              className="font-semibold text-evergreen hover:text-evergreen-dark"
            >
              Create an account
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Login;
