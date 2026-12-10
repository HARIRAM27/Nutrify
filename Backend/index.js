// const express = require('express');
// const mongoose = require('mongoose');
// const bcrypt = require('bcrypt');
// const jwt = require('jsonwebtoken');
// const userModel = require('./models/userSchema');
// const foodModel = require('./models/foodsSchema');
// const trackModel = require('./models/trackSchema');
// require('dotenv').config();
// const helmet = require('helmet');
// const limiter = require('express-rate-limit');
// const cors = require('cors');

// // Creating server
// const app = express()
// app.use(express.json())

// // Extra Security to server
// app.use(helmet())

// app.use(cors())

// // Declare a range
// const range = limiter.rateLimit({
//     windowMs:5*60*1000,
//     limit:5,
//     message:"Limit exceeded wait for 5 mins"
// })

// // Middleware
// function middleware(req,res,next)
// { 
//     let auth = req.headers.authorization
//     if(auth)
//     {
//         let token = auth.split(' ')[1]
//         if(!token)
//         {
//             res.status(404).send({"Message":"Unauthorized User"})
//         }  
//         else
//         {
//             jwt.verify(token,process.env.secret_key,(err,success) => {
//                 if(success)
//                 {
//                     req.user = success
//                     console.log(req.user)
//                     next()
//                 }
//                 else
//                 {
//                     res.status(404).send({"Message":"Unauthorized User"})
//                 }
//             })
//         }
//     }
//     else
//     {
//         res.status(404).send({"Message":"Unauthorized User"})
//     }                                       
// }

// // Auth middleware
// function authMiddleware(req,res,next)
// {
//     if(req.user.role != 'admin')
//     {
//         res.status(401).send({"Message":"Only Admins are allowed"})
//     }
//     else
//     {
//         next()
//     }
// }

// // Register endpoint
// app.post('/register',range,async (req, res) => {
//     let userDetails = req.body;
//     // bcrypt.hash(userDetails.password,10,(err,hashP) => {
//     //     if(err)
//     //         console.log(err);
//     //     else
//     //     {
//     //         userDetails.password = hashP;
//     //         userModel.create(userDetails)
//     //         .then(() => res.send("User Created"))
//     //         .catch((err) => console.log(err))
//     //     }
//     // })

//     try 
//     {
//         let password = userDetails.password;
//         bcrypt.hash(password, 10, async (err, hp) => {
//             if (!err) {
//                 userDetails.password = hp
//                 let data = await userModel.create(userDetails)
//                 res.status(201).send({"Message":"USER CREATED"})
//             }
//             else
//                 console.log(err)
//         })
//     }
//     catch (err) {
//         console.log(err);
//     }
// })

// // Login endpoint
// app.post('/login',range,async (req, res) => {
//     try {
//         let body = req.body;
//         let found = await userModel.findOne({ email: body.email })
//         if (found) {
//             bcrypt.compare(body.password, found.password, (err, success) => {
//                 if (success) {
//                     jwt.sign({id:found.id,role:found.role,email:found.email}, process.env.secret_key, (err, token) => {
//                         if (token) {
//                             res.send({ "Message": "User Loged In", "Token": token})
//                         }
//                         else {
//                             res.send({"Message":"Token not generated"})
//                         }
//                     })                       
//                 }
//                 else {
//                     res.send({"Message":"Incorrect Password"})
//                 }
//             })
//         }
//         else {
//             res.send("User not exists")
//         }
//     }
//     catch (err) {
//         console.log(err)
//     }
// })

// // Foods endpoint
// app.get('/foods',middleware,async (req, res) => {
//     try {
//         let found = await foodModel.find();
//         if (found) {
//             res.send(found)
//         }
//         else {
//             res.send("Data Not Found")
//         }
//     }
//     catch(err) {
//         console.log(err)   
//     }
// })

// // Searching specific food item
// app.get('/foods/:name',middleware,async(req,res) => {
//     let userFood = req.params.name
//     try
//     {
//         let data = await foodModel.find({name:{$regex:userFood,$options:'i'}})
//         if(!data)
//         {
//             res.status(404).send({"Message":"Item not found"})
//         }
//         else
//         {
//             res.status(200).send(data)
//         }
//     }
//     catch(err)
//     {
//         res.status(500).send({"Message":"Server failed to load"})
//         console.log(err)
//     }
// })

// // User adding food data into track
// app.post('/addFoodTrack',middleware,async(req,res) => {
//     let userData = req.body;
//     try
//     {
//         let data = await trackModel.create(userData)
//         res.status(201).send("Message : FoodTrack Added")
//     }
//     catch(err)
//     {
//         res.status(500).send({"Message":"Server Failed to Load"})
//         console.log(err)
//     }
// })
   
// // Tracking my food I 
// app.get('/myTrack/:id',middleware,async(req,res) => {
//     try{
//         let id = req.params.id
//         let found = await trackModel.find({userId:id})
//         if(found.length === 0)
//         {
//             res.status(404).send({"Message":"NO DATA FOUND"})
//         }
//         else
//         {
//             res.send(found)
//         }
//     }
//     catch(err)
//     {
//         res.status(500).send({"Message":"SERVER ERROR"})
//         console.log(err)
//     }
// })

// // Track by date
// app.get('/myTrack/:id/:date',middleware,async(req,res) => {
//     try{
//         let dat = new Date(req.params.date)
//         let stringDate = dat.getDate() + '/' + (dat.getMonth()+1) + '/' + dat.getFullYear()
//         let id = req.params.id
//         let found = await trackModel.find({
//             userId:id,
//             date:stringDate
//         }).populate("userId")
//         res.send(found)
        
//     }
//     catch(err)
//     {
//         res.status(500).send({"Message":"SERVER ERROR"})
//         console.log(err)
//     }
// })

// // Users endpoint 
// app.get('/users',middleware,authMiddleware,async(req,res) => {
//     try{
//         let data = await userModel.find()
//         res.status(200).send(data)
//     }
//     catch(err)
//     {
//         res.status(500).send({"Message":"SERVER ERROR"})
//         console.log(err)
//     }
// })

// // Add new dishes
// app.post('/addNewDish',middleware,authMiddleware,async(req,res) => {
//     try
//     {
//         let body = req.body;
//         let data = await foodModel.create(body)

//         res.status(201).send({"Message":"Food added successfully"})
//     }
//     catch(err)
//     {
//         res.status(500).send({"Message":"SERVER ERROR"})
//         console.log(err)
//     }
// })





// // Connecting mongoDB
// mongoose.connect(process.env.MONGO_URL)
//     .then(() => console.log("NutrifyDB connected"))

// // Creating Port number
// app.listen(process.env.port, () => {
//     console.log("Server is running")
// });