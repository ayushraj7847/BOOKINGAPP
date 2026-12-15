import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";

const FavoritesContext = createContext({
  favorites: [],
  isFavorite: () => false,
  toggleFavorite: () => {},
});

const getStorageKey = (user) =>
  user?._id ? `stayvora_favorites_${user._id}` : "stayvora_favorites_guest";

export const FavoritesProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const storageKey = getStorageKey(user);

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setFavorites(saved ? JSON.parse(saved) : []);
    } catch {
      setFavorites([]);
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites, storageKey]);

  const isFavorite = useCallback(
    (hotelId) => favorites.some((item) => item._id === hotelId),
    [favorites]
  );

  const toggleFavorite = useCallback((hotel) => {
    if (!hotel?._id) return false;
    let added = false;
    setFavorites((prev) => {
      const exists = prev.some((item) => item._id === hotel._id);
      if (exists) {
        added = false;
        return prev.filter((item) => item._id !== hotel._id);
      }
      added = true;
      return [
        {
          _id: hotel._id,
          name: hotel.name,
          city: hotel.city,
          address: hotel.address,
          cheapestPrice: hotel.cheapestPrice,
          rating: hotel.rating,
          type: hotel.type,
          photos: hotel.photos || [],
          desc: hotel.desc,
        },
        ...prev,
      ];
    });
    return added;
  }, []);

  return (
    <FavoritesContext.Provider value={{ favorites, isFavorite, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoritesContext);
