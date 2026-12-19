import crypto from "node:crypto";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Hotel from "../models/Hotel.js";

dotenv.config();

const cities = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Jaipur",
  "Ahmedabad",
  "Lucknow",
  "Goa",
  "Kochi",
  "Varanasi",
  "Agra",
  "Udaipur",
  "Shimla",
  "Indore",
  "Bhopal",
  "Chandigarh",
  "Mysuru",
];

const propertyTypes = [
  "hotel",
  "apartment",
  "flat",
  "villa",
  "resort",
  "hostel",
];

const propertyImages = [
  "https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/338504/pexels-photo-338504.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/261388/pexels-photo-261388.jpeg?auto=compress&cs=tinysrgb&w=1200",
];

const properties = cities.map((city, index) => {
  const type = propertyTypes[index % propertyTypes.length];
  const titleCaseType = type[0].toUpperCase() + type.slice(1);

  return {
    name: `Stayvora Demo ${titleCaseType} ${city}`,
    type,
    city,
    address: `Demo listing, ${city} City Centre`,
    distance: `${1 + (index % 5) * 0.5} km from city centre`,
    photos: [propertyImages[index % propertyImages.length]],
    title: `${titleCaseType} stay in ${city}`,
    desc: `Sample ${type} listing in ${city}, India. Replace this description and verify availability before accepting bookings.`,
    rating: Number((4 + (index % 10) / 10).toFixed(1)),
    rooms: [],
    cheapestPrice: 1800 + (index % 8) * 500,
    featured: false,
  };
});

const run = async () => {
  if (!process.argv.includes("--apply")) {
    console.log("Dry run: no database changes were made.");
    console.log(`Would create ${properties.length} demo properties:`);
    properties.forEach(({ name, type, city }) => {
      console.log(`- ${name} (${type}, ${city})`);
    });
    console.log("\nPass --apply to insert these records into MONGOURI.");
    return;
  }

  if (!process.env.MONGOURI) {
    throw new Error("MONGOURI is required to seed properties.");
  }

  await mongoose.connect(process.env.MONGOURI);

  const credentials = [];
  let skipped = 0;

  for (const property of properties) {
    const existing = await Hotel.findOne({
      name: property.name,
      city: property.city,
    }).select("_id");

    if (existing) {
      skipped += 1;
      continue;
    }

    const password = `Sv-${crypto.randomBytes(12).toString("hex")}`;
    const adminPassword = await bcrypt.hash(password, 10);
    const saved = await Hotel.create({
      ...property,
      adminPassword,
    });

    credentials.push({
      propertyId: saved._id.toString(),
      name: saved.name,
      city: saved.city,
      type: saved.type,
      title: property.title,
      address: property.address,
      distance: property.distance,
      image: property.photos[0],
      rating: property.rating,
      nightlyPrice: property.cheapestPrice,
      password,
    });
  }

  console.log(
    `Created ${credentials.length} demo properties; skipped ${skipped} existing.`
  );
  if (credentials.length) {
    console.log("Save these one-time property admin credentials securely:");
    console.log(JSON.stringify(credentials, null, 2));
  }
};

run()
  .catch((error) => {
    console.error("Property seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
