const jwt = require('jsonwebtoken');

const middleware = (req,res,next) => { 
    let auth = req.headers.authorization
    if(auth)
    {
        let token = auth.split(' ')[1]
        if(!token)
        {
            res.status(404).send({"Message":"Unauthorized User"})
        }  
        else
        {
            jwt.verify(token,process.env.secret_key,(err,success) => {
                if(success)
                {
                    req.user = success
                    console.log(req.user)
                    next()
                }
                else
                {
                    res.status(404).send({"Message":"Unauthorized User"})
                }
            })
        }
    }
    else
    {
        res.status(404).send({"Message":"Unauthorized User"})
    }                                       
}

const adminMiddleware = (req,res,next) => {
    if(req.user.role != 'admin')
    {
        res.status(401).send({"Message":"Only Admins are allowed"})
    }
    else
    {
        next()
    }
}

module.exports = {middleware, adminMiddleware};