import mongoose from "mongoose";

const roomsSchema = new mongoose.Schema({
  name: { type: String, required: true },
  totalRooms: { type: Number, required: true },
  bookedRooms: { type: Number, default: 0 },
});

export default mongoose.model("Rooms", roomsSchema);
