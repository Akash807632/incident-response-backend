const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

console.log('🔑 JWT_SECRET:', process.env.JWT_SECRET ? 'LOADED' : 'MISSING');
async function generateToken(payload) {

    const secret = process.env.JWT_SECRET;
    const token = jwt.sign(payload, secret, {expiresIn: process.env.JWT_EXPIRES_IN});
    return token;
}

async function verifyToken(token){
    try{
        const secret = process.env.JWT_SECRET;
        const decoded = jwt.verify(token, secret);
        return decoded;
    }
    catch(err){
        throw new Error('Invalid token');
    }
} 

module.exports={generateToken, verifyToken};