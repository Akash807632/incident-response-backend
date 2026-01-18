const bycrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

async function hashPassword(plainPassword) {
    const hashedPassword = await bycrypt.hash(plainPassword, SALT_ROUNDS);
    return hashedPassword;
}

async function verifyPassword(plainPassword, hashedPassword) {
    const isMatch = await bycrypt.compare(plainPassword, hashedPassword);
    return isMatch;
}

module.exports={hashPassword, verifyPassword};