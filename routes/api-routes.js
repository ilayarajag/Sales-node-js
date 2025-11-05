
const { _, moment } = require('../config/common-includes');
const express = require('express');

const app = express();
const multer = require('multer');
const upload = multer({ /* configuration */ });
const multerS3 = require('multer-s3');
const bodyParser     = require('body-parser');
const aws = require('aws-sdk');
const path = require('path');
const fs = require('fs');
let multerStorage = multer.memoryStorage()

app.use(express.urlencoded({ extended : true }));
app.use(express.json());
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    console.log("🚀 ~ file: upload.ts:11 ~ file", process.cwd());
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    // Specify how the file should be named
    cb(null, Date.now() + '-' + file.originalname);
},
});
function uploadFiles(req, res) {
  console.log(req.body);
}
app.post('/upload', upload.single('file'), (req, res) => {
  // Handle the uploaded file
});

function wrappedFileFilter (req, file, cb) {
  if ((filesLeft[file.fieldname] || 0) <= 0) {
    return cb(makeError('LIMIT_UNEXPECTED_FILE', file.fieldname))
  }
  multer.single('file');
  filesLeft[file.fieldname] -= 1
  fileFilter(req, file, cb)
}


let api = express.Router();

const userController = require("../controllers/userController");
const productController = require("../controllers/productController");
const orderController = require("../controllers/orderController");

api.route('/user/add').post(userController.registerUser);
api.route('/user/login').post(userController.userLogIn);
api.route('/user/refresh').post(userController.refreshToken);


api.route('/product/add').post(productController.addProduct);
api.route('/product/list').post(productController.getProducts);
api.route('/product/reserv').post(productController.reservProduct);

api.route('/order/create').post(orderController.createOrder);





module.exports = api;
