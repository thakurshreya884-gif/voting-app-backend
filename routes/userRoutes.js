const express = require('express');
const router = express.Router();
const User = require('./../models/user');
const {jwtAuthMiddleware, generateToken} = require('./../jwt');

// post method for user signup
router.post('/signup',async(req,res)=>{
    try{
        const data = req.body // assuming the request body contains the user data 
        //single admin role
        if(data.role=='admin'){
            const existingAdmin = await User.findOne({role:'admin'});
        if(existingAdmin){
           return res.status(400).json({error : 'Admin already exists. Only one admin is allowed'});
          }
        }
        // create a new user document using the Mongoose model
        const newUser = new User(data);
        //save the new user to the database
        const response = await newUser.save();
        console.log('User data saved');
        const payload= {
          id : response.id,     
        }
        const token = generateToken(payload);
        console.log('Token is :', token);
        res.status(200).json({response: response, token: token});
    }
    catch(err){
        console.log(err);
        res.status(500).json({error: ' Internal Server Error'});
    }
})

router.post('/login',async(req,res)=>{
  try {
    const {aadharCardNumber,password} = req.body;
    const user = await User.findOne({aadharCardNumber:aadharCardNumber});
    if(!user||!(await user.comparePassword(password))){
      return res.status(401).json({error:'Invalid aadhar and password'});
    }
    const payload = {
      id:user.id,
    }
    const token = generateToken(payload);
    res.json({token});

  } catch (err) {
    console.error(err);
    res.status(500).json({error:'Internal server error'})  }
})

//profile ssection 
router.get('/profile',jwtAuthMiddleware,async(req, res)=>{
  try {
    
    const userData = req.user;
    const userId = userData.id;
    const user = await User.findById(userId);
    res.status(200).json({user});
  } catch (err) {
    console.error(err);
    re.status(500).json({error:'Internal server Error'});
  }
})

router.put('/profile/password',jwtAuthMiddleware, async (req, res)=>{
      try {
    const userId = req.user;
    const {currentPassword, newPassword} =req.body;
    // find the user bu userId
    const user = await User.findById(userId);
    // if password does not match , return erroe
     if(!await user.comparePassword(currentPassword)){
      return res.status(401).json({error:'Invalid curent password'});
    }
    //update the user's password
    user.password = newPassword;
    await user.save();
    console.log('password update')
    res.status(200).json({message: 'password updated'});
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});


module.exports = router;