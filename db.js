const mongoose = require('mongoose');
// connection steps by step
//1. define the mongoDB connecton URL
const mongoURL = 'mongodb://localhost:27017/votting';// hotel is your dataabase name
// 2. set up mongoDB connection
mongoose.connect(mongoURL)
// 3.acess the default connection object
const db = mongoose.connection;
// 4. definen Event listeners
db.on('connected', ()=>{
    console.log('connected to MongoDB server')
});
db.on('disconnected',()=>{
    console.log('MongoDB is disconnected')
});
db.on('error', (err)=>{
    console.error('MongoDB connected error')
});
//5.  export the database connection
module.exports= db;