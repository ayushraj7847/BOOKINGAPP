export const AMENITY_OPTIONS = [
  { id: "wifi", label: "Free Wi-Fi", keywords: ["wifi", "wi-fi", "internet"] },
  { id: "breakfast", label: "Breakfast", keywords: ["breakfast", "dining", "restaurant"] },
  { id: "pool", label: "Pool", keywords: ["pool", "swim"] },
  { id: "spa", label: "Spa & Wellness", keywords: ["spa", "wellness", "massage"] },
  { id: "parking", label: "Airport Transfer", keywords: ["airport", "parking", "transfer", "shuttle"] },
  { id: "frontdesk", label: "24-hour front desk", keywords: ["24-hour", "front desk", "concierge"] },
];

export const getPropertyAmenities = (hotel) => {
  if (!hotel) return ["Free Wi-Fi", "Breakfast", "24-hour front desk"];
  const text = `${hotel.title || ""} ${hotel.desc || ""} ${hotel.type || ""}`.toLowerCase();
  const matched = AMENITY_OPTIONS.filter((a) =>
    a.keywords.some((kw) => text.includes(kw))
  ).map((a) => a.label);

  // Ensure properties always have sensible hospitality baseline amenities
  const baseline = ["Free Wi-Fi", "Breakfast", "Pool", "24-hour front desk"];
  const combined = Array.from(new Set([...matched, ...baseline]));
  return combined.slice(0, 6);
};

export const matchesAmenityFilter = (hotel, selectedAmenities) => {
  if (!selectedAmenities || selectedAmenities.length === 0) return true;
  const text = `${hotel.title || ""} ${hotel.desc || ""} ${hotel.type || ""}`.toLowerCase();
  const amenitiesForHotel = getPropertyAmenities(hotel).map((a) => a.toLowerCase());

  return selectedAmenities.every((amenityLabel) => {
    const option = AMENITY_OPTIONS.find((o) => o.label === amenityLabel);
    if (!option) return true;
    return (
      amenitiesForHotel.includes(amenityLabel.toLowerCase()) ||
      option.keywords.some((kw) => text.includes(kw))
    );
  });
};
