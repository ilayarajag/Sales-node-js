const model = require('../../models');
const cipherService = require('../services/data-cipher');
const jwtService = require('../services/jwt-service');
const jwt = require('jsonwebtoken');
const userService = require('../services/user-service');
const roleService = require('../services/role-service');

//to validate jwt token
exports.isAuth = async (req, res, next) => {
    try {
        let authorization = req.headers['authorization'];

        if(authorization == '' || authorization == undefined) return res.invalidRequest({ message :'No Token Found'});

        // let [checkDevice, tmpcheckDevice] = await model.CORESQL.query('SELECT * FROM fl_devices WHERE access_token=?',[authorization]);
        // if (_.isEmpty(checkDevice)) {
        //     return res.invalidRequest({message:'Invalid access token'});
        // }

        let token = authorization.replace("JWT", "").trim();

        let decoded= jwt.verify(token, process.env.SECRET, function (err,decoded){
            if(err){
                return res.invalidRequest({ message :'Invalid Token'});
            }else {
                return decoded;
            }
        });

        let membership_id = decoded.token_id;
        let logged_user = await userService.loggedUserDetails(membership_id);
        let userInfo = logged_user.user_details;

        let membership_status =  userInfo.status;
        if(membership_status != 1){
           let message = "please verify your account.";
            message = (membership_status == 2) ? "waiting for admin's approval" : message;
            message = (membership_status == 3) ? "account has been deleted" : message;
            message = (membership_status == 4) ? "Your account has been locked. contact administrator." : message;
            return res.invalidRequest({message:message});
        }
        req.logged_user = userInfo;
        next();

    } catch (err) {
        return res.serverError(err);
    }
};

exports.isRoleCheck = async (req, res, next) => {
    let language = (_.isUndefined(req.body.language)) ? 'en' : req.body.language;
    try {
        let authorization = req.headers['authorization'];
        let app_type = (_.isUndefined(req.body.app_type)) ? '' : req.body.app_type;

        if (_.isUndefined(authorization) || _.isUndefined(app_type)){
            return res.invalidRequest("Invalid Request.10");
        }

        let role_ids = await roleService.getRoleIds(app_type);
        let [found_users,tmpfound] = await model.CORESQL.query("SELECT a.id as membership_id, b.id, b.email FROM fl_membership as a "+
        "LEFT JOIN fl_users as b ON a.user_id = b.id WHERE (a.status = 1 OR a.status = 2 OR a.status = 4) AND (b.email='"+req.body.email+"' OR b.phone_no='"+req.body.email+"') AND a.role_id IN ("+role_ids+")");

        if (found_users.length == 0){
            return res.invalidRequest({ code: 'E_USER_NOT_FOUND', message: 'user not found' });
        }
        else{
            let user_ids = _.uniq(_.map(found_users,'id'));
            let [users,tmpUser] = await model.CORESQL.query('SELECT * FROM fl_users WHERE id IN ('+user_ids+')');
            let password_check = [];
            for(let i=0;i<users.length;i++){
                let user = users[i];
                let comparePassword = await cipherService.comparePassword(req.body.password, user);
                if(comparePassword){ password_check.push('true');}
                else { password_check.push('false');}
            }

            let counts = {};
            for(let i = 0; i< password_check.length; i++) {
                var num = password_check[i];
                counts[num] = counts[num] ? counts[num]+1 : 1;
            }
            if(counts.true == 0 || counts.true ==undefined){
                return res.invalidRequest({ code: 'E_WRONG_PASSWORD', message: 'Password is wrong' });
            }
            if(counts.true == 1){
                req.user = users[password_check.indexOf('true')];;
            }
            if(counts.true > 1){
                req.user = users;
            }
            next();
        }

    } catch (err) {
        //console.log(err);
        let message = '';
        if(!_.isUndefined(err.errorInfo)){
            if(!_.isUndefined(err.errorInfo.code)){
                if(err.errorInfo.code == "auth/argument-error"){
                    message = "Invalid Token";
                    return res.invalidRequest(message);
                }

                if(err.errorInfo.code == "auth/id-token-expired" || err.errorInfo.code == "auth/invalid-id-token" || err.errorInfo.code == "auth/user-not-found"){
                    message = "Token expired.";
                    return res.invalidRequest(message);
                }
            }
        }
        else {
            message = err.message;
        }
        return res.serverError(message);
    }
};

























