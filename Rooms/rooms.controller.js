import Room from "./rooms.model";
export const bookRoom = async (req, res) => {
    try {
      const { roomId } = req.params;
      const { rooms } = req.body;
  
      const room = await Room.findById(roomId);
      if (!room) return res.status(404).json({ message: "Room not found" });
  
      if (room.bookedRooms + rooms > room.totalRooms) {
        return res.status(400).json({ message: "Not enough rooms available" });
      }
  
      room.bookedRooms += rooms;
      await room.save();
  
      res.status(200).json({ message: "Room(s) booked successfully", room });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  };
  

export const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find();
    res.status(200).json({ rooms });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
