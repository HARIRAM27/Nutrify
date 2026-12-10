const foodModel = require('../models/foodsSchema');

const getAllFoods = async (req, res) => {
    try {
        let found = await foodModel.find();
        if (found) {
            res.send(found)
        }
        else {
            res.send("Data Not Found")
        }
    }
    catch(err) {
        console.log(err)   
    }
}

const searchFoods = async(req,res) => {
    let userFood = req.params.name
    try
    {
        let data = await foodModel.find({name:{$regex:userFood,$options:'i'}})
        if(!data)
        {
            res.status(404).send({"Message":"Item not found"})
        }
        else
        {
            res.status(200).send(data)
        }
    }
    catch(err)
    {
        res.status(500).send({"Message":"Server failed to load"})
        console.log(err)
    }
}

const addNewFoods = async(req,res) => {
    try
    {
        let body = req.body;
        let data = await foodModel.create(body)

        res.status(201).send({"Message":"Food added successfully"})
    }
    catch(err)
    {
        res.status(500).send({"Message":"SERVER ERROR"})
        console.log(err)
    }
}

module.exports = {getAllFoods,searchFoods,addNewFoods};