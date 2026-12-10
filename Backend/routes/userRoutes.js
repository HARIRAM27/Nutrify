const express = require('express');
const router = express.Router();
const{Login,Register,getUsers} = require('../controllers/userControllers');
const range = require('../middlewares/rateLimter');
const { middleware, adminMiddleware } = require('../middlewares/authMiddleware');

router.post("/login",range,Login)
router.post("/register",range,Register)
router.get("/users",middleware,adminMiddleware,getUsers);

module.exports = router;