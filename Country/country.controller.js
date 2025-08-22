import countryModel from "./country.model";
import continentModel from "../Continent/continent.model.js";
import multer from "multer";
import path from "path";
import fs from "fs";
import mongoose from "mongoose";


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


export const addcountry = async (req, res) => {
  try {
    const {
      continentId,
      name,
      duration,
      price,
      maxGuests,
      bestTime,
    } = req.body;

    const thumbnail = req.files?.thumbnail?.[0]?.filename || null;
    const images = req.files?.images?.map((file) => file.filename) || [];

    const newCountry = await countryModel.create({
      name,
      duration,
      price,
      maxGuests,
      bestTime,
      thumbnail,
      images,
      continentId: continentId ? (Array.isArray(continentId) ? continentId : [continentId]) : [],
    });

    // Optional: push to continent model
    if (continentId) {
      const continents = Array.isArray(continentId) ? continentId : [continentId];
      await continentModel.updateMany(
        { _id: { $in: continents } },
        { $addToSet: { countries: newCountry._id } }
      );
    }

    return res.status(200).json({
      data: newCountry,
      message: "Country created successfully.",
      success: true,
    });
  } catch (error) {
    console.error("Add country error:", error);
    return res.status(500).json({ message: error.message, success: false });
  }
};









//

export const getcountry = async (req, res) => {
  try {
    const country = await countryModel.findById(req.params.id);
    if (country) {
      return res.status(200).json({
        success: true,
        data: country,
        filepath: "http://localhost:3000/uploads",
        message: "Country fetched successfully",
      });
    }
    res.status(404).json({
      success: false,
      message: "Country not found",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




export const getcountrys = async (req, res) => {
  try {
    const { duration, price, continentId } = req.query;
    let filter = {};

    // If continentId is provided, fetch continent to get country IDs
    if (continentId) {
      if (!mongoose.Types.ObjectId.isValid(continentId)) {
        return res.status(400).json({ success: false, message: "Invalid continent ID" });
      }

      const continent = await continentModel.findById(continentId);

      if (!continent || !continent.countries || continent.countries.length === 0) {
        return res.status(404).json({ success: false, message: "No countries found for this continent" });
      }

      filter._id = { $in: continent.countries };
    }

    // Price filter (assumes price stored as number or string parsable to number)
    if (price === "low") filter.price = { $lt: 100 };
    else if (price === "medium") filter.price = { $gte: 100, $lte: 1000 };
    else if (price === "high") filter.price = { $gt: 1000 };

    console.log("📦 MongoDB Query filter:", filter);

    // Query countries with filter (continent + price)
    let countries = await countryModel.find(filter).populate("continentId");

    console.log("📊 Total countries matched continent/price:", countries.length);

    // Duration filter client-side
    if (duration && countries.length > 0) {
      countries = countries.filter((c) => {
        // Extract number from duration string (e.g. "5 days", "2-4 days")
        const daysStr = c.duration?.match(/\d+/g);
        if (!daysStr) return false;

        let days;
        if (daysStr.length === 1) {
          days = parseInt(daysStr[0]);
        } else if (daysStr.length === 2) {
          // For ranges like "2-4"
          days = (parseInt(daysStr[0]) + parseInt(daysStr[1])) / 2; // average
        } else {
          return false;
        }

        if (isNaN(days)) return false;

        if (duration === "1") return days === 1;
        if (duration === "2-4") return days >= 2 && days <= 4;
        if (duration === "5-7") return days >= 5 && days <= 7;

        return false;
      });

      console.log("⏱ Countries after duration filter:", countries.length);
    }

    return res.status(200).json({ success: true, countries });
  } catch (err) {
    console.error("❌ Error in getcountrys:", err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  }
};
















export const updatecountry = async (req, res) => {
  try {
    const updateWithFile = upload.single("img");

    updateWithFile(req, res, async function (err) {
      if (err) return res.status(400).json({ message: err.message });

      const countryId = req.params.countryId;
      const {
        name,
        duration,
        price,
        maxGuests,
        bestTime,
        continentId,
      } = req.body;

      const country = await countryModel.findById(countryId);
      if (!country) {
        return res.status(404).json({ message: "Country not found" });
      }

      const newThumbnail = req.file ? req.file.filename : country.thumbnail;

      // Delete old image if new one is uploaded
      if (req.file && country.thumbnail && fs.existsSync("./uploads/" + country.thumbnail)) {
        fs.unlinkSync("./uploads/" + country.thumbnail);
      }

      // Update country data
      const updatedCountry = await countryModel.findByIdAndUpdate(
        countryId,
        {
          name,
          duration,
          price,
          maxGuests,
          bestTime,
          thumbnail: newThumbnail,
        },
        { new: true } // return updated document
      );

      // If continentId is provided, link the country to the continent
      if (continentId) {
        const continent = await continentModel.findById(continentId);
        if (!continent) {
          return res.status(404).json({ message: "Continent not found" });
        }

        if (!continent.countries.map(id => id.toString()).includes(countryId.toString())) {
          continent.countries.push(countryId);
          await continent.save();
        }
      }

      // ✅ Final response moved inside here
      return res.status(200).json({
        message: "Country updated successfully",
        data: updatedCountry,
        success: true,
      });
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
      success: false,
    });
  }
};




export const deletecountry = async (req, res) => {
  try {
    const countryid = req.params.id;

    const imgData = await countryModel.findOne({ _id: countryid });

    const deletedcountry = await countryModel.deleteOne({ _id: countryid });
    if (deletedcountry.deletedCount > 0) {
      if (fs.existsSync("./uploads/" + imgData.img)) {
        fs.unlinkSync("./uploads/" + imgData.img);
      }
      return res.status(200).json({
        message: "country data deleted!",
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
