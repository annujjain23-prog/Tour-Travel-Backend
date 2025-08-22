import express from "express";
import {
  addfresh,
  getfreshs,
  getfresh,
  updatefresh,
  deletefresh,
} from "./fresh.controller";


const freshroute = express.Router();

freshroute.post('/add-fresh',addfresh)

freshroute.get("/get-freshs", getfreshs);
freshroute.get("/get-fresh/:freshId", getfresh);
freshroute.put("/update-fresh/:freshId", updatefresh);
freshroute.delete("/delete-fresh/:freshId", deletefresh);


export default freshroute;