const prisma = require('../config/prisma');
const {verifyToken} = require('../utils/jwt');

async function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if(!token){
        return res.status(401).json({message: 'No token provided'});
    }

    const decoded = await verifyToken(token).catch(err => {
        return res.status(403).json({message: 'Invalid token'});
    });

    const user = await prisma.user.findUnique({
        where: {id: decoded.sub}
    });

    if(!user?.isActive){
        return res.status(403).json({message: 'User is inactive'});
    }

    req.user = user;
    next(); 
}
module.exports = {authenticateToken};