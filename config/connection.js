const mysql = require('mysql2');
require('dotenv').config();

function mysqlConnectionCore() {
    var pool = mysql.createPool({
        host: process.env.ND_HOST,
        user: process.env.ND_USERNAME,
        password: process.env.ND_PASSWORD,
        database: process.env.ND_DATABASE,
       port: parseInt(process.env.ND_PORT, 10) || 3306
    });
    
    const promisePool = pool.promise();
    console.log(`Mysql :: CORESQL connected successfully`);
    return promisePool;
}

module.exports = {
    coreMysql: mysqlConnectionCore()
};

