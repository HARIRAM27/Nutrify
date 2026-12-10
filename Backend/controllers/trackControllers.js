const trackModel = require('../models/trackSchema');

const addNewTracks = async(req,res) => {
    let userData = req.body;
    try
    {
        let data = await trackModel.create(userData)
        res.status(201).send("Message : FoodTrack Added")
    }
    catch(err)
    {
        res.status(500).send({"Message":"Server Failed to Load"})
        console.log(err)
    }
}

const getTrackById = async(req,res) => {
    try{
        let id = req.params.id
        let found = await trackModel.find({userId:id})
        if(found.length === 0)
        {
            res.status(404).send({"Message":"NO DATA FOUND"})
        }
        else
        {
            res.send(found)
        }
    }
    catch(err)
    {
        res.status(500).send({"Message":"SERVER ERROR"})
        console.log(err)
    }
}

const getTrackByIdAndDate = async(req,res) => {
    try{
        let dat = new Date(req.params.date)
        let stringDate = dat.getDate() + '/' + (dat.getMonth()+1) + '/' + dat.getFullYear()
        let id = req.params.id
        let found = await trackModel.find({
            userId:id,
            date:stringDate
        }).populate("userId")
        res.send(found)
        
    }
    catch(err)
    {
        res.status(500).send({"Message":"SERVER ERROR"})
        console.log(err)
    }
}

module.exports = {addNewTracks,getTrackById,getTrackByIdAndDate};