const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema');

const Register = (req, res) => {
    let userDetails = req.body;
    // bcrypt.hash(userDetails.password,10,(err,hashP) => {
    //     if(err)
    //         console.log(err);
    //     else
    //     {
    //         userDetails.password = hashP;
    //         userModel.create(userDetails)
    //         .then(() => res.send("User Created"))
    //         .catch((err) => console.log(err))
    //     }
    // })

    try 
    {
        let password = userDetails.password;
        bcrypt.hash(password, 10, async (err, hp) => {
            if (!err) {
                userDetails.password = hp
                let data = await userModel.create(userDetails)
                res.status(201).send({"Message":"USER CREATED"})
            }
            else
                console.log(err)
        })
    }
    catch (err) {
        console.log(err);
    }
}

const Login = async(req, res) => {
    try {
        let body = req.body;
        let found = await userModel.findOne({ email: body.email })
        if (found) {
            bcrypt.compare(body.password, found.password, (err, success) => {
                if (success) {
                    jwt.sign({id:found.id,role:found.role,email:found.email}, process.env.secret_key, (err, token) => {
                        if (token) {
                            res.send({ "Message": "User Loged In", "Token": token})
                        }
                        else {
                            res.send({"Message":"Token not generated"})
                        }
                    })                       
                }
                else {
                    res.send({"Message":"Incorrect Password"})
                }
            })
        }
        else {
            res.send("User not exists")
        }
    }
    catch (err) {
        console.log(err)
    }
}

const getUsers = async(req,res) => {
    try{
        let data = await userModel.find()
        res.status(200).send(data)
    }
    catch(err)
    {
        res.status(500).send({"Message":"SERVER ERROR"})
        console.log(err)
    }
}

module.exports = {Register,Login,getUsers};