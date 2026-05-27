import express, { json, Router } from 'express';

import bcrypt  from 'bcryptjs';
 import jwt from 'jsonwebtoken';
 import pool from '../config/db.js';
 import protect from '../middleware/authMiddleware.js';
 import generateToken from '../utills/generateToken.js';



 const cookieOptions = {
    httpOnly: true,
    secure: false,
    maxAge: 7 * 24 * 60 * 60 * 1000
};


 // register user

 export const registerUser =  async(req, res) => {
    const {name, email , password } = req.body;

    const role = 'admin';


    if(!name || !email || !password){
        return res.status(400).json({
            message: 'Please provide all fields'
        })
    }

    const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

    if(userExists.rows.length > 0){
 
        return res.status(400).json({
            message: 'user with this email already exists'
        })
    }

    const hashedPassword = await bcrypt.hash(password, 10);

     const newUser = await pool.query(
        'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *',
        [name, email, hashedPassword, role]
    );

    const token = generateToken(newUser.rows[0]);

    res.cookie('token', token, cookieOptions);

    return res.status(201).json({user: newUser.rows[0]});

    
 } 


 export const loginUser = async(req, res) => {
    const {email, password} = req.body;

    if(!email || !password){
        return res.status(400).json({
            message: 'Please provide both email and password'
        });
    }

    const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

    if(user.rows.length === 0){
        return res.status(400).json({
            message: 'User does not exist with this email'
        });
    }

    const userData = user.rows[0];

    const isMatch = await bcrypt.compare(password, userData.password);

    if(!isMatch){
        return res.status(400).json({
            message: 'Invalid credential'
        })
    }

   const token = generateToken(userData)

    res.cookie('token', token, cookieOptions);

    res.json({
        user: {
            id: userData.id,
            name: userData.name,
            email: userData.email,
            token: token
        }
    });
}


export const logoutUser = async(req, res) => {
    
     res.clearCookie('token');

    res.status(200).json({
        message: 'Logged out successfully'
    });

};

export const getMe = async(req, res) => {

    try {

        const user = await pool.query(
            `SELECT id, name, email, role
             FROM users
             WHERE id = $1`,
            [req.user.id]
        );

        if(user.rows.length === 0){
            return res.status(404).json({
                message: 'User not found'
            });
        }

        return res.status(200).json({
            user: user.rows[0]
        });

    } catch(error){

        return res.status(500).json({
            message: error.message
        });
    }
};