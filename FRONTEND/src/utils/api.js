export const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://stayvora-backend.onrender.com/api";

export const FALLBACK_HOTEL_IMAGES = [
  "https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/338504/pexels-photo-338504.jpeg?auto=compress&cs=tinysrgb&w=1200",
];

export const getHotelImage = (photos, index = 0) => {
  if (Array.isArray(photos) && photos.length > 0 && photos[index]) {
    return photos[index];
  }
  if (Array.isArray(photos) && photos.length > 0 && photos[0]) {
    return photos[0];
  }
  return FALLBACK_HOTEL_IMAGES[index % FALLBACK_HOTEL_IMAGES.length];
};
