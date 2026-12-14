import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { SearchContextProvider } from "./components/context/searchContext.jsx";
import { AuthContextProvider } from "./components/context/AuthContext";
import { ToastProvider } from "./components/context/ToastContext";
import { FavoritesProvider } from "./components/context/FavoritesContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthContextProvider>
      <SearchContextProvider>
        <FavoritesProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </FavoritesProvider>
      </SearchContextProvider>
    </AuthContextProvider>
  </React.StrictMode>
);
