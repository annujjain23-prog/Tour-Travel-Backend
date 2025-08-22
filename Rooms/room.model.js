const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true 
  },
  description: {
    type: String,
    default: ''
  },
  price: {
    type: String,
    required: true,
    min: 0
  },
  maxGuests: {
    type: Number,
    required: true,
    min: 1
  },
  amenities: [{
    type: String 
  }],
  thumbnail:{
    type:String,
    default:null
},
  images: {
    type: Array,
    default: [],
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  totalRooms: {
    type: Number,
    default: 1
  },

  createdAt:{
    type:Date,
    default:Date.now() 
  }
})

 export default mongoose.model('Room', roomSchema);
