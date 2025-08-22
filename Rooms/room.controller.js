import roomModel from "./room.model";
import multer from "multer";
import path from "path";
import fs from "fs";
// Storage setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = "./uploads";
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${Date.now()}${ext}`);
  },
});

const upload = multer({ storage });
export const uploadRoomFiles = upload.fields([
  { name: "thumbnail", maxCount: 1 },
  { name: "images", maxCount: 5 },
]);


// ✅ ADD ROOM
export const addroom = async (req, res) => {
  // 👇 This runs multer first
  upload.fields([
    { name: "thumbnail", maxCount: 1 },
    { name: "images", maxCount: 5 }
  ])(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });

    try {
      const img = req.files["thumbnail"]?.[0]?.filename || null;
      const imgArr = req.files["images"]?.map(file => file.filename) || [];

      const {
        name,
        description,
        price,
        maxGuests,
        amenities,
        isAvailable,
        totalRooms,
      } = req.body;

      const created = await roomModel.create({
        name,
        description,
        price,
        maxGuests,
        amenities: amenities?.split(",").map(a => a.trim()), // in case it's comma-separated
        isAvailable: isAvailable === "true" || isAvailable === true,
        totalRooms,
        thumbnail: img,
        images: imgArr,
      });

      return res.status(200).json({
        data: created,
        message: "Room created successfully",
        success: true,
      });
    } catch (error) {
      console.error("Add room error:", error);
      return res.status(500).json({ message: error.message, success: false });
    }
  });
};

// ✅ GET ALL ROOMS
export const getrooms = async (req, res) => {
  try {
    const roomsData = await roomModel.find();
    return res.status(200).json({
      data: roomsData,
      filepath: "http://localhost:5000/uploads",
      message: "Rooms fetched",
      success: true,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message, success: false });
  }
};

// ✅ GET SINGLE ROOM
export const getroom= async (req, res) => {
  try {
    const room = await roomModel.findById(req.params.roomId);
    if (!room) {
      return res.status(404).json({ message: "Room not found", success: false });
    }
    return res.status(200).json({ data: room, success: true });
  } catch (error) {
    return res.status(500).json({ message: error.message, success: false });
  }
};

// ✅ UPDATE ROOM


export const updateroom = async (req, res) => {
  try {
    const roomId = req.params.room_id;
    console.log("Received Room ID:", roomId);
    console.log("BODY:", req.body);
console.log("FILES:", req.files);


    const existingRoom = await roomModel.findById(roomId);

    if (!existingRoom) {
      return res.status(404).json({ message: "Room not found", success: false });
    }

    // ✅ Delete old thumbnail if new one is uploaded
    if (req.files?.thumbnail?.[0]) {
      if (existingRoom.thumbnail && fs.existsSync("./uploads/" + existingRoom.thumbnail)) {
        fs.unlinkSync("./uploads/" + existingRoom.thumbnail);
      }
      existingRoom.thumbnail = req.files.thumbnail[0].filename;
    }

    // ✅ Delete old images if new ones are uploaded
    if (req.files?.images?.length > 0) {
      for (const img of existingRoom.images) {
        const imgPath = "./uploads/" + img;
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      }
      existingRoom.images = req.files.images.map(file => file.filename);
    }

    // ✅ Update remaining fields
    const {
      name,
      description,
      price,
      maxGuests,
      amenities,
      isAvailable,
      totalRooms,
    } = req.body;

    existingRoom.name = name || existingRoom.name;
    existingRoom.description = description || existingRoom.description;
    existingRoom.price = price || existingRoom.price;
    existingRoom.maxGuests = maxGuests || existingRoom.maxGuests;
    existingRoom.amenities = amenities ? amenities.split(',').map(a => a.trim()) : existingRoom.amenities;
    existingRoom.isAvailable = isAvailable !== undefined ? isAvailable : existingRoom.isAvailable;
    existingRoom.totalRooms = totalRooms || existingRoom.totalRooms;

    await existingRoom.save();

    return res.status(200).json({
      message: "Room updated successfully",
      data: existingRoom,
      success: true,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
      success: false,
    });
  }
};


// ✅ DELETE ROOM
export const deleteroom = async (req, res) => {
  try {
    const roomId = req.params.room_id;
    const room = await roomModel.findById(roomId);

    if (!room) return res.status(404).json({ message: "Room not found", success: false });

    if (room.thumbnail && fs.existsSync("./uploads/" + room.thumbnail)) {
      fs.unlinkSync("./uploads/" + room.thumbnail);
    }

    if (room.images?.length > 0) {
      for (let img of room.images) {
        if (fs.existsSync("./uploads/" + img)) fs.unlinkSync("./uploads/" + img);
      }
    }

    await roomModel.findByIdAndDelete(roomId);

    return res.status(200).json({
      message: "Room deleted successfully",
      success: true,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
      success: false,
    });
  }
};

