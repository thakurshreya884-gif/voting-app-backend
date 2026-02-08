const mongoose = require('mongoose');
const bcrypt = require('bcrypt')
// user schema
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true 
    },
    age: {
        type: Number,
        required: true
    },
    mobile: {
        type: String,
    },
    email: {
        type: String,
    },
    address: {
        type: String,
        required: true
    },
    aadharCardNumber: {
        type: Number,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['voter','admin'],
        default: 'voter'
    },
    isVoted: {
        type: Boolean,
        default: false
    }
});
userSchema.pre('save', async function() {
    const user = this;
    if(!user.isModified('password')) return ;
    try {
        // hash password generate
        const salt = await bcrypt.genSalt(10);
        // hash password generation 
        const hashPassword = await bcrypt.hash(user.password, salt);
        user.password = hashPassword;
    } catch (err) {
        throw err;
    }   
})
userSchema.methods.comparePassword = async function(condidatePassword){
    try {
        // use bcrypt to compare the provided password with the hashed password
        const isMatch = await bcrypt.compare(condidatePassword, this.password);
        return isMatch;
    } catch (err) {
        throw err;
    }
 }

const User = mongoose.model('User', userSchema);
module.exports = User;