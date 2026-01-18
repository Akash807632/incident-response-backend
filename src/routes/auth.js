const express = require('express');
const prisma = require('../config/prisma');
const {hashPassword, verifyPassword} = require('../utils/password');
const jwt = require('jsonwebtoken');
const {generateToken} = require('../utils/jwt');

const authapp = express.Router();  // ✅ Router (not express app)

// Add to top of auth.js
authapp.use(express.json({ limit: '10mb' }));

// User Registration (YOUR CODE - WORKING)
authapp.post('/register',async(req,res)=>{
    try{
        const {username, email, password} = req.body || {};  // ✅ Safe destructuring
        
        if(!username?.trim() || !email?.trim() || !password||password.length<6){
            return res.status(400).json({message: 'Invalid input'});
        }
        
        const existingUser = await prisma.user.findFirst({
            where:{
                OR:[
                    {username: username.toLowerCase().trim()},
                    {email: email.toLowerCase().trim()}
                ]
            }
        })
        
        if(existingUser){
            return res.status(409).json({message: 'Username or email already exists'});
        }
        
        const hashedPassword = await hashPassword(password);
        const newUser = await prisma.user.create({
            data:{
                username: username.toLowerCase().trim(),
                email: email.toLowerCase().trim(),
                password: hashedPassword
            },
            select:{id:true,username:true,email:true}
        });
        
        const token = await generateToken({sub: newUser.id});
        return res.status(201).json({user: newUser, token});
    }
    catch(err){
        console.error('Registration error:', err);
        return res.status(500).json({message: 'Server error'});
    }
})

// User Login - FIXED
authapp.post('/login',async(req,res)=>{
    try{
        console.log('📥 LOGIN BODY:', req.body);  // DEBUG
        
        const {username, password} = req.body || {};  // ✅ username (NOT usernameOrEmail)
        
        // ✅ VALIDATION FIRST
        if(!username || !password){
            return res.status(400).json({message: 'Username and password required'});
        }
        
        const user = await prisma.user.findUnique({
            where:{
                username: username.toLowerCase().trim()  // ✅ Safe now
            }
        });
        
        if(!user || !(await verifyPassword(password, user.password))){
            return res.status(401).json({message: 'Invalid credentials'});
        }
        
        const token = await generateToken({sub: user.id});
        res.json({
            user: {id: user.id, username: user.username, email: user.email}, 
            token
        });
    }
    catch(err){
        console.error('Login error:', err);
        return res.status(500).json({message: 'Server error'});
    }
})

module.exports = authapp;
