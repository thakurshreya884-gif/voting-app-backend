const express = require('express');
const router = express.Router();
const Candidate = require('../models/candidate');
const User = require('../models/user');
const {jwtAuthMiddleware, generateToken} = require('../jwt');


// function to check role of user 
const checkAdminrole = async(userId)=>{
  try {
    const user = await User.findById(userId);
    return user.role === 'admin';
  } catch (err) {
    return false;
  }
};

// post method to add candidate through admin
router.post('/',jwtAuthMiddleware,async(req,res)=>{
    try{
      if(!await checkAdminrole(req.user.id)){
        return res.status(403).json({message:'User has not addmin role'})
      }
        const data = req.body // assuming the request body contains the candidate data 
        // create a new candidate document using the Mongoose model
        const newCandidate = new Candidate(data);
        //save the new candidate to the database
        const response = await newCandidate.save();
        
        res.status(200).json({response: response});
    }
    catch(err){
        console.log(err);
        res.status(500).json({error: ' Internal Server Error'});
    }
});

router.put('/:candidateID', jwtAuthMiddleware,async (req, res)=>{
      try {
        if(!await checkAdminrole(req.user.id)){
         return res.status(403).json({message:'User has not addmin role'})}
        const candidateID = req.params.candidateID;
        const updatedCandidateData = req.body;
        const response = await Candidate.findByIdAndUpdate(candidateID,updatedCandidateData,{
          new: true,        
          runValidators: true 
        });
        if (!response) {
          return res.status(404).json({ error: 'Candidate not found' });
        }
        res.status(200).json(response);
      } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Internal Server Error' });
      }
});

router.delete('/:candidateID',jwtAuthMiddleware, async (req, res)=>{
      try {
        if(!await checkAdminrole(req.user.id)){
         return res.status(403).json({message:'User has not addmin role'})}
        const candidateID = req.params.candidateID;

        const response = await Candidate.findByIdAndDelete(candidateID);
        if (!response) {
          return res.status(404).json({ error: 'Candidate not found' });
        }
        res.status(200).json(response);
      } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Internal Server Error' });
      }
});

//start voting
router.post('/vote/:candidateID',jwtAuthMiddleware,async(req,res)=>{
  candidateID= req.params.candidateID;
  userId = req.user.id;
  try {
    const candidate = await Candidate.findById(candidateID);
    if(!candidate){
      return res.status(404).json({ message: 'Cadidate not found'});
    }
    const user = await User.findById(userId);
    if(!user){
      return res.status(404).json({message:'User not found'});
    }
    if(user.isVoted){
      return res.status(400).json({ message:'You have already voted'});
    }
    if(user.role=='admin'){
      return res.status(403).json({message:'Admin is not allowed'})
    }
    //Update the candidate document to record the vote
    candidate.votes.push({user: userId});
    candidate.voteCount++;
    await candidate.save();
    //update the user document to record the vote
    user.isVoted = true;
    await user.save();

    res.status(200).json({message:'Vote recorded successfuly'})
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Vote count
router.get('/vote/count',async(req,res) =>{ 
  try {
    //find all candidate and sort them by voteCount in descending order
  const candidate = (await Candidate.find().sort({voteCount:'descending'}))
  //map the candidate to only return their name and voteCount
  const record= candidate.map((data)=>{
    return{
      party: data.party,
      count: data.voteCount
    }
  });
  return res.status(200).json(record);
  } catch (err) {
       console.log(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
  
});

router.get('/',async(req,res)=>{
  try {
    const candidate = await Candidate.find();
    res.status(200).json(candidate);
  } catch (err) {
     console.log(err);
     res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;