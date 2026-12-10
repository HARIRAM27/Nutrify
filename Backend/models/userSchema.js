const mongoose = require('mongoose');

let userSchema = mongoose.Schema({
    name:
    {
        type:String,
        required:[true,"Name is required"],
        minlength:[3,"Atleast 3 characters reuired"]
    },
    age:
    {
        type:Number,
        required:[true,"Age is mandatory"],
        min:[16,"Age must be atleast 16"]
    },
    email:
    {
        type:String,
        unique:[true,"Email already exists"],
        required:[true,"Email is required"],
    },
    password:
    {
        type:String,
        required:[true,"Password is required"],
        minlength:[8,"Minimum length is 8"]
    },
    height:
    {
        type:Number,
        required:[true,"Height field is mandatory"]
    },
    weight:
    {
        type:Number,
        required:[true,"Weight field is mandatory"]
    },
    role:
    {
        type:String,
        required:[true,"Role is required"],
        enum:["user","admin"]
    }
},{timestamps:true})

let userModel = mongoose.model('Users',userSchema);

module.exports = userModel;