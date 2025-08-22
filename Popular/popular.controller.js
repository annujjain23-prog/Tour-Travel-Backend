import popularModel from "./popular.model";
import multer from "multer";
import path from "path";
import fs from "fs";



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

const upload = multer({ storage: storage });



export const addpopular = async (req, res) => {
  try {
    
    const addDataWithFiles = upload.fields([
      { name: "thumbnail", maxCount: 1 },
      { name: "images", maxCount: 5 },
    ]);

    addDataWithFiles(req, res, async function (err) {
      if (err) return res.status(400).json({ message: err.message });
      console.log(req.body);
      console.log(req.files);
    const img = req.files["thumbnail"]
      ? req.files["thumbnail"][0].filename
      : null;

    const imgArr = req.files["images"]
      ? req.files["images"].map((file) => file.filename)
      : [];

    const {
      name,
      duration,
      price,
      maxGuests,
      bestTime,
      
    } = req.body;

    const created = await popularModel.create({
      name,
      duration,
      price,
      maxGuests,
      bestTime,
      thumbnail: img,
      images:imgArr
    
    });

    return res.status(200).json({
      data: created,
      message: "popular created successfully",
      success: true,
    });
  })
  } catch (error) {
    console.error("Add popular error:", error);
    return res.status(500).json({ message: error.message, success: false });
  }
};



export const getpopulars = async (req, res) => {
  try {
    const popularsData = await popularModel.find();
    return res.status(200).json({
      data: popularsData,
      filepath: "http://localhost:3000/uploads",
      massage: "populars Fetched",
      success: true,
    });
  } catch (error) {
    return res.status(500).json({ massage: error.massage, success: false });
  }
};




export const getpopular = async (req, res) => {
  try {
    const { popularId } = req.params;

  

    // Check if the ID is a valid MongoDB ObjectId
    if (!popularId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "Invalid ID format", success: false });
    }

    const tour = await popularModel.findById(popularId); // Make sure this model is correct

    if (!tour) {
      return res.status(404).json({ message: "Tour not found", success: false });
    }

    return res.status(200).json({
      data: tour,
      message: "Tour fetched successfully",
      success: true,
    });

  } catch (error) {
    console.error("Server Error:", error.message);
    return res.status(500).json({ message: error.message, success: false });
  }
};




// Middleware to handle multiple file fields
const updateWithFiles = upload.fields([
  { name: "thumbnail", maxCount: 1 },
  { name: "images", maxCount: 5 },
]);

export const updatepopular = async (req, res) => {
  try {
    updateWithFiles(req, res, async function (err) {
      if (err) return res.status(400).json({ message: err.message });

      const popularId = req.params.popularId;
      const { name, duration, price, maxGuests, bestTime } = req.body;

      const existing = await popularModel.findById(popularId);
      if (!existing) {
        return res.status(404).json({ message: "Popular item not found", success: false });
      }

      // Handle thumbnail update
      let newThumbnail = existing.thumbnail;
      if (req.files["thumbnail"]) {
        const uploadedThumb = req.files["thumbnail"][0].filename;

        // Delete old thumbnail if it exists
        if (existing.thumbnail && fs.existsSync(`./uploads/${existing.thumbnail}`)) {
          fs.unlinkSync(`./uploads/${existing.thumbnail}`);
        }

        newThumbnail = uploadedThumb;
      }

      // Handle images update
      let newImages = existing.images || [];
      if (req.files["images"]) {
        // Delete old images
        if (Array.isArray(existing.images)) {
          for (const img of existing.images) {
            const filePath = `./uploads/${img}`;
            if (fs.existsSync(filePath)) {
              fs.unlinkSync(filePath);
            }
          }
        }

        // Replace with new uploaded images
        newImages = req.files["images"].map((file) => file.filename);
      }

      // Update database
      const update = await popularModel.updateOne(
        { _id: popularId },
        {
          $set: {
            name,
            duration,
            price,
            maxGuests,
            bestTime,
            thumbnail: newThumbnail,
            images: newImages,
          },
        }
      );

      if (update.modifiedCount > 0) {
        return res.status(200).json({
          message: "Popular data updated!",
          success: true,
        });
      }

      return res.status(400).json({
        message: "No changes made.",
        success: false,
      });
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
      success: false,
    });
  }
};


export const deletepopular = async (req, res) => {
  try {
    const popularid = req.params.popular_id;
    const imgData = await popularModel.findOne({ _id: popularid });

    const deletedpopular = await popularModel.deleteOne({ _id: popularid });
    if (deletedpopular.deletedCount > 0) {
      if (fs.existsSync("./uploads/" + imgData.img)) {
        fs.unlinkSync("./uploads/" + imgData.img);
      }
      return res.status(200).json({
        message: "popular data deleted!",
        success: true,
      });
    }
    return res.status(400).json({
      message: "Something went wrong!",
      success: false,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
      success: false,
    });
  }
};