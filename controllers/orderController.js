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

const { Kafka } = require('kafkajs');

const kafka = new Kafka({ clientId: 'order-service', brokers: ['localhost:9092'] });
const producer = kafka.producer();


exports.createOrder = async (req, res) => {
      try{
            const { productId, quantity } = req.body;
            const idempotencyKey = req.headers['idempotency-key'];
            const userId = req.user.id;
            if (!idempotencyKey) return res.status(400).json({ message: 'Idempotency key required' });
            const [existing] = await model.CORESQL.query('SELECT * FROM orders WHERE idempotency_key = ?', [idempotencyKey]);
            if (existing.length > 0) {
                  return res.json(existing[0]);
            }
            const [result] = await model.CORESQL.query('INSERT INTO orders (user_id, product_id, quantity, status, idempotency_key) VALUES (?, ?, ?, ?, ?)', 
                  [userId, productId, quantity, 'pending', idempotencyKey]);
            const orderId = result.insertId;
            res.json({ orderId, userId, productId, quantity });
      }catch(error){
            console.log(error);      
            return res.serverError(error.message);
      }
}



