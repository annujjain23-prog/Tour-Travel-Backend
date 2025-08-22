const mongoose = require('mongoose');

const popularSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    
  },
  duration: {
    type: String,
    required:true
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
  bestTime: {
    type: String ,
    required:true
  },
  thumbnail:{
    type:String,
    default:null
},
  images: {
    type: Array,
    default: [],
  },

  createdAt:{
    type:Date,
    default:Date.now() 
  }
})

 export default mongoose.model('popular', popularSchema);