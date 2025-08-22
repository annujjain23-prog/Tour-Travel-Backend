import express from "express";
import {
  addroom,
  getrooms,
  getroom,
  updateroom,
  deleteroom,
} from "./room.controller";

import { uploadRoomFiles } from "./room.controller"; 

const roomroute = express.Router();

roomroute.post('/add-room',addroom)

roomroute.get("/get-rooms", getrooms);
roomroute.get("/get-room/:roomId", getroom);
roomroute.put("/update-room/:room_id", uploadRoomFiles, updateroom);
roomroute.delete("/delete-room/:room_id", deleteroom);


export default roomroute;
