const express = require('express');
const router = express.Router();
const{addNewTracks,getTrackById,getTrackByIdAndDate} = require('../controllers/trackControllers');
const{middleware} = require('../middlewares/authMiddleware');

router.post('/addTracks',middleware,addNewTracks);
router.get('/myTracks/:id',middleware,getTrackById);
router.get('/myTracks/:id/:date',middleware,getTrackByIdAndDate);

module.exports = router;