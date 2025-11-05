const { _, moment, mongooseTypes } = require('../config/common-includes');
const bcrypt1 = require('bcrypt-nodejs');
const jwt = require('jsonwebtoken');
const Hashids = require("hashids");
const bcrypt = require('bcrypt');

let cipherService = {

    hashPassword: function (password) {
        if (password) {
            return bcrypt1.hashSync(password);
        }
    },

    hashEncryptPassword: function (raw_value) {
        console.log(raw_value);
        
        return bcrypt.hashSync(raw_value);
    },
    /**
     * Compare user password hash with unhashed password
     * @returns boolean indicating a match
     */
    comparePassword: function(password, user){
         user.password = (_.isUndefined(user.password) || _.isNull(user.password) || user.password == '') ? this.hashEncryptPassword('a') : user.password;
         console.log(password);
        console.log(user.password);
        //abc= bcrypt.hashSync(user.password,10);
      
        return bcrypt.compare(password, user.password);
    },

    /**
     * Create a token based on the passed user
     * @param user
     */
    createToken:async function(token_id){
        // let encrypt_token_id = await this.getCipherId(token_id);
        return jwt.sign({ token_id: token_id },
            process.env.SECRET,
            {
                algorithm: process.env.ALGORITHM,
                expiresIn:'1y',
                issuer: process.env.ISSUER,
                audience: process.env.AUDIENCE
            }
        );
    },

    getCipherId: function (id) {
        hashids = new Hashids(process.env.hash_token);
        return hashids.encode(id);
    },

    getDecodedId: function (uid) {
        hashids = new Hashids(process.env.hash_token);
        return hashids.decode(uid)[0];
    }
};

module.exports = cipherService;
