import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import roomroute from "./Rooms/room.route"
import freshroute from "./Fresh/fresh.route"
import popularroute from "./Popular/popular.route"
import continentroute from "./Continent/continent.route"
import countryroute from "./Country/country.route"
import authroutes from "./User/user.route"
import bookingroutes from "./Bookings/booking.route.js";
import adminRouter from "./User/admin.js";
import roomsroutes from "./Rooms/rooms.route"
import dotenv from "dotenv";

dotenv.config();

const app=express()
app.use(express.json())
app.use(cors({ origin: "http://localhost:3000" }));

const PORT=5000;

app.use('/node-files',express.static('uploads'))
app.get("/",(req,res)=>{
    res.send(('Hello '))
});



mongoose.connect("mongodb://localhost:27017/rooms")
.then(()=>console.log('connected'))
.catch((err)=>console.log(err))

app.listen(PORT, () => {
    console.log("Server is running on port:" + PORT);
  });

app.use("/api/v1/",roomroute)
app.use("/api/v1/",freshroute)
app.use("/api/v1/",popularroute)
app.use("/api/v1/",countryroute)
app.use("/api/v1/",continentroute)
app.use("/api/v1/auth", authroutes);
app.use("/api/v1/", roomsroutes);

app.use("/api/v1/bookings", bookingroutes);

app.use("/admin", adminRouter);
