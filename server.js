const express= require('express')
const app= express();
require('dotenv').config();
const db = require('./db');
const bodyParser = require('body-parser');
app.use(bodyParser.json());

// import the router files
const userRoutes = require('./routes/userRoutes');
app.use('/user', userRoutes);
const candidateRoutes = require('./routes/candidateRoutes');
app.use('/candidate',  candidateRoutes);

app.listen(3000, ()=>{
    console.log('listening on port 3000')
});