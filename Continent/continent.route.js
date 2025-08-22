import express from "express";
import { addContinent, getContinents, updateContinent,getContinent } from "./continent.controller";
import { uploadContinentFiles } from "./continent.controller";
import { continentUpload } from "./continent.controller.js";
import { verifyToken, verifyAdmin } from "../middleware/authmiddleware.js";
const continentroute = express.Router();

continentroute.post("/add-continent",continentUpload, addContinent);
continentroute.get("/get-continents", getContinents);
continentroute.get("/get-continent/:id", getContinent);

// continentroute.put("/update-continents/:id", updateContinent);

export default continentroute;
