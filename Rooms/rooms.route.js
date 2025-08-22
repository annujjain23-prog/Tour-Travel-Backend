import express from "express";
import { bookRoom, getRooms } from "./rooms.controller.js";

const roomsrouter = express.Router();

roomsrouter.post("/book/:roomId", bookRoom);
roomsrouter.get("/rooms", getRooms);

export default roomsrouter;
