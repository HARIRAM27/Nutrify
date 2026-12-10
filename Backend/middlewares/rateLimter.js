const limiter = require('express-rate-limit');

const range = limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"Limit exceeded wait for 5 mins"
})

module.exports = range;