const express = require('express');
const router = express.Router();
const{getAllFoods,searchFoods,addNewFoods} = require('../controllers/foodControllers');
const{middleware,adminMiddleware} = require('../middlewares/authMiddleware')


router.get('/allFoods',middleware,getAllFoods);
router.get('/searchFoods/:name',middleware,searchFoods);
router.post('/addFoods',middleware,adminMiddleware,addNewFoods);

module.exports = router;