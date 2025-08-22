import mongoose from "mongoose";

const Schema = mongoose.Schema;

const continentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    default: null,
  },
  countries: [
    {
      type: Schema.Types.ObjectId,
      required: true,
     ref: "Country"

    },
  ],
});

export default mongoose.model("Continent", continentSchema); // ✅ Capitalized

