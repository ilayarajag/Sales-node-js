const { _, moment, momenTz } = require('../config/common-includes');

const model = require('../models/index');
const { response } = require('express');
const axios = require('axios');
const multer = require('multer');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { promisify } = require('util');
require('dotenv').config();
const userService = require('../services/user-service');
const roleService = require('../services/role-service');
const dataCipher = require('../services/data-cipher');


exports.registerUser = async (req, res) => {
    try {
        const { email, first_name, last_name, phone_no, phone_prefix, password } = req.body;
      
        if (!email || !first_name || !phone_no || !password) {
            return res.invalidRequest("Required parameters missing");
        }

        // Check if email already exists
        const [emailResults] = await model.CORESQL.query('SELECT * FROM users WHERE email = ?', [email]);
        if (emailResults.length > 0) {
            return res.invalidRequest('User with this email already exists');
        }

        // Check if phone number already exists
        const [phoneResults] = await model.CORESQL.query('SELECT * FROM users WHERE phone_no = ?', [phone_no]);
        if (phoneResults.length > 0) {
            return res.invalidRequest('Phone number already exists');
        }

        // Hash the password before storing
        const hashedPassword = await bcrypt.hash(password, 10);

        let createRec = {
            email: email,
            first_name: first_name,
            phone_no: phone_no,
            password: hashedPassword
        };

        let query = `
            INSERT INTO users (email, first_name, phone_no, password)
            VALUES (?, ?, ?, ?)
        `;

        let values = [
            createRec.email,
            createRec.first_name,
            createRec.phone_no,
            createRec.password
        ];

        await model.CORESQL.query(query, values);

        return res.sendOk({ message: 'User added successfully' });
    } catch (err) {
        console.error(err);
        return res.serverError(err.message);
    }
};


exports.userLogIn = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.invalidRequest("Required parameters missing");
        }

        const [userRows] = await model.CORESQL.query('SELECT * FROM users WHERE email = ?', [email]);
        if (userRows.length === 0) {
            return res.invalidRequest("User does not exist");
        }

        const user = userRows[0];

        // Compare passwords
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.invalidRequest("Incorrect password");
        }

        // Create token with user info (e.g., id and email)
        const token = jwt.sign({  email: user.email }, process.env.ND_TOKEN_SECRET, { expiresIn: '1h' });
         
           
        return res.sendOk({ id: user.id, token });
    } catch (err) {
        console.error(err);
        return res.serverError(err.message);
    }
};


exports.refreshToken = async (req, res) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.invalidRequest("Refresh token is required");
        }

        // Verify and decode the refresh token
        const decoded = jwt.verify(refreshToken, process.env.ND_TOKEN_SECRET);
         console.log(decoded);
         
        // Generate a new access token
        const accessToken = jwt.sign({ email: decoded.email }, process.env.ND_TOKEN_SECRET, { expiresIn: '1h' });

        return res.sendOk({ accessToken });
    } catch (err) {
        console.error(err);
        return res.serverError(err.message);
    }
};  







