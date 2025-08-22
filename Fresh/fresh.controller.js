import freshModel from "./fresh.model";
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



export const addfresh = async (req, res) => {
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

    const created = await freshModel.create({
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
      message: "fresh created successfully",
      success: true,
    });
  })
  } catch (error) {
    console.error("Add fresh error:", error);
    return res.status(500).json({ message: error.message, success: false });
  }
};



export const getfreshs = async (req, res) => {
  try {
    const freshsData = await freshModel.find();
    return res.status(200).json({
      data: freshsData,
      filepath: "http://localhost:3000/uploads",
      massage: "freshs Fetched",
      success: true,
    });
  } catch (error) {
    return res.status(500).json({ massage: error.massage, success: false });
  }
};

export const getfresh = async (req, res) => {
  try {
    const freshid = req.params.freshId;
    const freshData = await freshModel.findOne({ _id: freshid });
    if (freshData) {
      return res.status(200).json({
        data: freshData,
        filepath: "http://localhost:3000/uploads",
        massage: "fresh Fetched",
        success: true,
      });
    }
    return res.status(400).json({
      message: "Something went wrong!",
      success: false,
    });
  } catch (error) {
    return res.status(500).json({ massage: error.massage, success: false });
  }
};

export const updatefresh = async (req, res) => {
  try {
    const updateWithFile = upload.single("img");
    updateWithFile(req, res, async function (err) {
      if (err) return res.status(400).json({ massage: err.message });

      const freshid = req.params.fresh_id;
      const {
        name,
      duration,
      price,
      maxGuests,
      bestTime,
      } = req.body;

      const imgData = await freshModel.findOne({ _id: freshid });

      const img = req.file ? req.file.filename : imgData.img;

      if (req.file) {
        if (fs.existsSync("./uploads/" + imgData.img)) {
          fs.unlinkSync("./uploads/" + imgData.img);
        }
      }
      const updatefresh = await freshModel.updateOne(
        { _id: freshid },
        {
          $set: {
            name:name,
            duration:duration,
            price:price,
            maxGuests:maxGuests,
            bestTime:bestTime,
            thumbnail: img,
            images: imgArr,
          },
        }
      );

      if (updatefresh.modifiedCount > 0) {
        return res.status(200).json({
          message: "fresh data updated!",
          success: true,
        });
      }

      return res.status(400).json({
        message: "Something went wrong!",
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

export const deletefresh = async (req, res) => {
  try {
    const freshid = req.params.fresh_id;
    const imgData = await freshModel.findOne({ _id: freshid });

    const deletedfresh = await freshModel.deleteOne({ _id: freshid });
    if (deletedfresh.deletedCount > 0) {
      if (fs.existsSync("./uploads/" + imgData.img)) {
        fs.unlinkSync("./uploads/" + imgData.img);
      }
      return res.status(200).json({
        message: "fresh data deleted!",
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