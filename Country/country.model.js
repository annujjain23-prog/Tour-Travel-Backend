import mongoose from "mongoose";
import continentModel from "../Continent/continent.model.js";

const CountrySchema = new mongoose.Schema({
  name: { type: String, required: true },
  duration: { type: String, required: true },
  price: { type: String, required: true, min: 0 },
  maxGuests: { type: Number, required: true, min: 1 },
  bestTime: { type: String, required: true },
  thumbnail: { type: String, default: null },
  continentId: { type: mongoose.Schema.Types.ObjectId, ref: "Continent", required: true },

  images: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
});





export default mongoose.model("Country", CountrySchema);