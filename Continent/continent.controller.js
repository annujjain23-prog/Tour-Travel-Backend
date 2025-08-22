import countryModel from "../Country/country.model"

import  continentModel from "./continent.model"; // adjust path as needed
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

export const continentUpload = upload.fields([{ name: "image", maxCount: 1 }]);
export const countryUpload = upload.fields([
  { name: "thumbnail", maxCount: 1 },
  { name: "images", maxCount: 5 },
]);


// export const addContinent = async (req, res) => {

//     try {
//       const addDataWithFiles = upload.fields([
//         { name: "image", maxCount: 1 },
//       ]);
  
//       addDataWithFiles(req, res, async function (err) {
//         if (err) return res.status(400).json({ message: err.message });
  
//         const img = req.files["image"]
//           ? req.files["image"][0].filename
//           : null;
  
    
  
//     const { name, countries } = req.body;

//     const countryIds = countries
//     ? Array.isArray(countries)
//       ? countries
//       : [countries]
//     : [];


//     const newContinent = await continentModel.create({
//       name,
//       image: img,
//       countries: countryIds,
//     });

//     res.status(201).json({
//       data: newContinent,
//       message: "Continent created successfully.",
//       success: true,
//     });
//   })
//   }catch (err) {
//     console.error("Error adding continent:", err);
//     res.status(500).json({ message: "Server error", success: false });
//   }   
// }
export const addContinent = async (req, res) => {
  try {
    const img = req.files?.image?.[0]?.filename || null;
    const { name, countries } = req.body;

    const countryIds = countries
      ? Array.isArray(countries)
        ? countries
        : [countries]
      : [];

    const newContinent = await continentModel.create({
      name,
      image: img,
      countries: countryIds,
    });

    return res.status(201).json({
      data: newContinent,
      message: "Continent created successfully.",
      success: true,
    });
  } catch (err) {
    console.error("Error adding continent:", err);
    res.status(500).json({ message: "Server error", success: false });
  }
};





export const getContinents= async (req, res) => {
  try {
    const continents= await continentModel .aggregate([
      {
        $lookup: {
          from: "countries",
          localField: "countries",
          foreignField: "_id",
          as: "countryData",
        },
      },
     
    ]);
    res.status(200).json({
      data: continents,
      message: "fetched",
      success: true,
    });
  } catch(error) {
    res.status(500).json({
      message: error.message,
      success: false,
    });
  }
};

export const getContinent= async (req, res) => {


  try {
    const continentId = req.params.id;
  
    const continent = await continentModel.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(continentId),
        },
      },
      {
        $lookup: {
          from: "countries",
          localField: "countries",
          foreignField: "_id",
          as: "countryData",
        },
      },
    ]);

    if (continent.length === 0) {
      return res.status(404).json({
        message: "Continent not found",
        success: false,
      });
    }

    res.status(200).json({
      data: continent[0], // since aggregate returns an array
      message: "Continent fetched successfully",
      success: true,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
      success: false,
    });
  }
};


// export const updateContinent = async (req, res) => {
//   try {
//     const { name, country } = req.body; // countryIds is an array of ObjectIds (as strings)

//     const updated = await continentModel.findOneAndUpdate(
//       { name },
//       {
//         $addToSet: {
//           countries: { $each: country } // correct usage
//         }
//       },
//       {
//         new: true,
//         upsert: true // create continent if not exists
//       }
//     );

//     res.status(200).json({
//       message: 'Countries added successfully',
//       data: updated
//     });

//   } catch (err) {
//     console.error('Error updating continent:', err);
//     res.status(500).json({ message: 'Internal server error' });
//   }
// };






// export const updateContinent = async (req, res) => {
//   try {
//     const continentId = req.params.id;
//     const { name, country } = req.body;

//     if (!name || !country) {
//       return res.status(400).json({ message: "Both name and country ID are required." });
//     }

//     const updated = await continentModel.findByIdAndUpdate(
//       continentId,
//       {
//         $set: { name }, // update name
//         $addToSet: { countries: country } // add country only if not already present
//       },
//       { new: true } // return updated document
//     );

//     if (!updated) {
//       return res.status(404).json({ message: "Continent not found." });
//     }

//     res.status(200).json({ message: "Continent updated successfully", data: updated });

//   } catch (err) {
//     console.error("Error updating continent:", err);
//     res.status(500).json({ message: "Internal server error" });
//   }
// };


// export const addContinent = async (req, res) => {
//   try {
//     const { name, country } = req.body;
//     console.log(name,country)

//     if (!name || !Array.isArray(country)) {
//       return res.status(400).json({ message: 'Name and country (array of IDs) are required' });
//     }

//     // Validate country IDs
//     const validCountries = await countryModel.find({ _id: { $in: country } });
//     if (validCountries.length !== country.length) {
//       return res.status(400).json({ message: 'Some country IDs are invalid' });
//     }

//     // Create continent
//     const newContinent = new continentModel({
//       name,
//       countryIds: country, // assumes your schema uses "countryIds"
//     });

//     await newContinent.save();
//     res.status(201).json({ message: 'Continent created successfully', continent: newContinent });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error', error });
//   }
// };

