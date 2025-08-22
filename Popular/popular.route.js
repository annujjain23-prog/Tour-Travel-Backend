import express from "express";
import {
  addpopular,
  getpopulars,
  getpopular,
  updatepopular,
  deletepopular,
} from "./popular.controller";


const popularroute = express.Router();

popularroute.post('/add-popular',addpopular)

popularroute.get("/get-populars", getpopulars);
popularroute.get("/get-popular/:popularId", getpopular);
popularroute.put("/update-popular/:popularId", updatepopular);
popularroute.delete("/delete-popular/:popularId", deletepopular);


export default popularroute;