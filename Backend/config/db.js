const mongoose = require('mongoose');


const connectDb = async () => {
    try{
        let data = await mongoose.connect(process.env.MONGO_URL)
        console.log("NutrifyDB Connected successfully")
    }
    catch(err)
    {
        console.log(err,"Failed to connect with database")
    }
}

module.exports = connectDb;