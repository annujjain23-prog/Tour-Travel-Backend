import express from "express";
import {
  addcountry,
  getcountrys,
  getcountry,
  updatecountry,
  deletecountry,
} from "./country.controller";

import { countryUpload } from "../Continent/continent.controller";
import { verifyToken, verifyAdmin } from "../middleware/authmiddleware.js";
const countryroute = express.Router();

countryroute.post('/add-country',verifyToken, verifyAdmin,countryUpload,addcountry)

countryroute.get("/get-countrys", getcountrys);
countryroute.get("/get-country/:id", getcountry);
countryroute.put("/update-country/:countryId", updatecountry);

countryroute.delete('/delete-country/:id', verifyToken, verifyAdmin, deletecountry);



export default countryroute;