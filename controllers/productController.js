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


exports.getProducts = async (req, res) => {
      try{
            const [products] = await model.CORESQL.query('SELECT * FROM products');
            res.json(products);
      }catch(error){
            console.log(error);      
            return res.serverError(error.message);
      }
}

exports.addProduct = async (req, res) => {
      try{
            const { name, price, stock } = req.body;
            await model.CORESQL.query('INSERT INTO products (name, price, stock) VALUES (?, ?, ?)', [name, price, stock]);
            res.json({ message: 'Product added' });
      }catch(error){
            console.log(error);      
            return res.serverError(error.message);
      }
}

exports.reservProduct = async (req, res) => {
      try {
            const { productId, quantity, orderId } = req.body;
            const [rows] = await model.CORESQL.query('SELECT stock FROM products WHERE id = ? FOR UPDATE', [productId]);
            if (!rows.length) throw new Error('Product not found');
            const stock = rows[0].stock;
            if (stock < quantity) throw new Error('Insufficient stock');
            await model.CORESQL.query('UPDATE products SET stock = stock - ? WHERE id = ?', [quantity, productId]);
            const event = {
                  orderId,
                  productId,
                  quantity,
                  status: 'reserved'
            };
            await model.KAFKA.send('inventory.result', JSON.stringify(event));
            res.json({ message: 'Stock reserved', event });
      } catch (err) {
            console.log(err);
            return res.status(400).json({ message: err.message });
      }
}

