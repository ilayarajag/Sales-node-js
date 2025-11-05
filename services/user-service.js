const { _, moment, mongooseTypes } = require('../config/common-includes');
const model = require('../models/index');

const cipherService = require('../services/data-cipher');

let userService = {

    addUpdateUser: function(params){
        return new Promise(async function (resolve, reject) {
            try{
                let email   =   params.email,
                password  = params.password,
                first_name = params.first_name,
                last_name = params.last_name,
                phone_no = params.phone_no,
                phone_prefix = params.phone_prefix,
                country_code = params.country_code,
                salutation = params.salutation,
                dob = params.date_of_birth,
                license_number = params.license_number,
                city = params.city,
                role_id = params.role_id,
                ssn_ein = params.ein,
                identity_type = params.identity_type,
                position = params.position,
                company = params.company,
                user_id = params.user_id,
                login_type = params.login_type;
                log_user_id = params.log_user_id;

                city = (!city) ? params.locality : city;
                salutation = (!salutation) ? 'Mr' : salutation;
                dob = (!dob) ? null : dob;
                login_type = (!login_type) ? 'normal' : params.login_type;
               
                 phone_no = (!phone_no) ? 1 : phone_no.replace(/[^0-9]/g,'').replace(/\s+/, "").trim();
                 params.phone_prefix = (!phone_prefix) ? 1 : String(phone_prefix).replace(/[^0-9]/g,"").replace(/\s+/, "").trim();
                 //params.phone_prefix = (!phone_prefix) ? 1 : phone_prefix.replace(/[^0-9]/g,'').replace(/\s+/, "").trim();
              // console.log(params);
             
                let to_return ={};

                let userFields = {
                    email:  email,
                    phone_no: phone_no,
                    phone_prefix: phone_prefix,
                    country_code: country_code,
                    login_type: login_type,
                    first_name: first_name,
                    last_name: last_name,
                    created_by: log_user_id
                };
               
                if(!_.isUndefined(password) && !_.isNull(password) && password != ''){
                    userFields.password = await cipherService.hashPassword(password);
                }
                 
                if(last_name){
                    userFields.last_name = last_name;
                }
                let qry = ' WHERE phone_no="'+phone_no+'" AND email="'+email+'"';
                if(!_.isUndefined(user_id) && !_.isNull(user_id) && user_id != '' ){
                    qry += ' AND id='+user_id+'';
                }
               
                if(!params.reg_type){
                    delete params.login_type;
                }

                let find = 'SELECT * FROM fl_users' ;
               
               
                let [userField,tmpuser] = await model.CORESQL.query(find+qry);
               // console.log(find+qry);
               // console.log(userField);
               
                let user_id1 = '';
                  // console.log(userField);
               
                if(_.isEmpty(userField)){
                    let [user] = await model.CORESQL.query('INSERT INTO fl_users SET?',[userFields]);
                 
                    user_id1 = user.insertId;
                }else{
                    user_id1 =userField[0].id;
                    let [userUpadte] = await model.CORESQL.query('UPDATE fl_users SET? WHERE id=?',[userFields,user_id1]);
                   
                }
                let userInfoFields = {
                    user_id: user_id1
                };

                if(role_id == 5 || role_id == 6 || role_id == 7){
                    userInfoFields.salutation = salutation;
                    userInfoFields.date_of_birth = dob;
                }

                if(role_id == 3 || role_id == 4 || role_id == 11){
                    if(role_id == 3){
                        userInfoFields.identity_type = (!_.isUndefined(identity_type) && !_.isNull(identity_type) && identity_type != '') ? identity_type.toLowerCase() : 'ssn';
                        userInfoFields.ssn_ein = ssn_ein;
                    }
                    userInfoFields.license_number = license_number;
                    userInfoFields.city = city;
                }

                if(role_id == 2 || role_id > 9){
                    userInfoFields.position = position;
                    userInfoFields.company = company;
                }
                
                 
                let [usersInfo,tmpuserIn] = await model.CORESQL.query('SELECT * FROM fl_users_info WHERE user_id=?',[user_id1]);
               
                if(_.isEmpty(usersInfo)){
                    let [userIn] = await model.CORESQL.query('INSERT INTO fl_users_info SET?',userInfoFields);
                }else{
                  //console.log(userInfoFields);
                  
                    let [updateduserInfo] = await model.CORESQL.query('UPDATE fl_users_info SET? WHERE user_id=?',[userInfoFields,user_id]);
                  
                }
                return resolve(user_id1);

            }catch(err){
                console.log(err);
                return reject(err.message);
            }
        });
    },


    addb2bUser: function(params){
        return new Promise(async function (resolve, reject) {
            try{
                let email   =   params.email,
                password  = params.password,
                first_name = params.first_name,
                last_name = params.last_name,
                phone_no = params.phone_no,
                phone_prefix = params.phone_ext,
                country_code = params.country_code,
                salutation = params.salutation,
                dob = params.date_of_birth,
                license_number = params.license_number,
                city = params.city,
                role_id = params.role_id,
                ssn_ein = params.ein,
                identity_type = params.identity_type,
                position = params.position,
                company = params.company,
                user_id = params.user_id,
                login_type = params.login_type,
                business_id = params.business_id,
                maxspend = params.maxspend,
                log_role_id = params.log_role_id,
                log_user_id = params.log_user_id,
                duration = params.duration;

                city = (!city) ? params.locality : city;
                salutation = (!salutation) ? 'Mr' : salutation;
                dob = (!dob) ? null : dob;
                login_type = (!login_type) ? 'normal' : params.login_type;

                phone_no = (!phone_no) ? 1 : phone_no.replace(/[^0-9]/g,'').replace(/\s+/, "").trim();
                phone_prefix = (!phone_prefix) ? 1 : phone_prefix.replace(/[^0-9]/g,'').replace(/\s+/, "").trim();
                let to_return ={};

                let userFields = {
                    email:  email,
                    phone_no: phone_no,
                    phone_prefix: phone_prefix,
                    country_code: country_code,
                    login_type: login_type,
                    first_name: first_name,
                    created_by: log_user_id
                };

                // let [get_busamount,tmpBus] = await model.CORESQL.query('SELECT * FROM fl_business_duration WHERE business_id=? AND user_id=? ORDER BY id DESC LIMIT 1',[business_id,log_user_id]);
                // if(_.isEmpty(get_busamount)){
                //     return reject('Invalid business_id');
                // }
                // if(parseInt(get_busamount[0].credit_limit)<maxspend){
                //     return reject("your enter amount is greater than business.");
                // }
               
                if(!_.isUndefined(password) && !_.isNull(password) && password != ''){
                    userFields.password = await cipherService.hashPassword(password);
                }

                if(last_name){
                    userFields.last_name = last_name;
                }
                let qry = ' WHERE phone_no='+phone_no+' AND phone_prefix='+phone_prefix+'';
                if(!_.isUndefined(user_id) && !_.isNull(user_id) && user_id != '' ){
                    qry += ' AND id='+user_id+'';
                }
                if(!params.reg_type){
                    delete params.login_type;
                }

                let find = 'SELECT * FROM fl_users' ;

                let [userField,tmpuser] = await model.CORESQL.query(find+qry);

                if(_.isEmpty(userField)){
                    let [user] = await model.CORESQL.query('INSERT INTO fl_users SET?',userFields);
                    user_id = user.insertId;
                }else{
                    user_id = userField[0].id;
                    let [updatedInfo] = await model.CORESQL.query('UPDATE fl_users SET? WHERE id=?',[userFields,user_id]);
                }

                let userInfoFields = {
                    user_id: user_id,
                    salutation: salutation,
                    position: position
                };
               
                let [usersInfo,tmpuserIn] = await model.CORESQL.query('SELECT * FROM fl_users_info WHERE user_id=?',[user_id]);

                if(_.isEmpty(usersInfo)){
                    let [userIn] = await model.CORESQL.query('INSERT INTO fl_users_info SET?',[userInfoFields]);
                   
                }else{
                    let [updateduserInfo] = await model.CORESQL.query('UPDATE fl_users_info SET? WHERE user_id=?',[userInfoFields,user_id]);
                  
                }

                let businessuserInfoFields = {
                    business_id: business_id,
                    amount: maxspend,
                    duration: duration,
                    user_id: user_id,
                    remaining_amount: maxspend
                };

                let [business_usersInfo,tmpBusIn] = await model.CORESQL.query('SELECT * FROM fl_business_users_map WHERE business_id=? AND user_id=?',[business_id,user_id]);

                if(_.isEmpty(business_usersInfo)){
                    [business_usersInfo] = await model.CORESQL.query('INSERT INTO fl_business_users_map SET?',[businessuserInfoFields]);
                }

                return resolve(user_id);
            }catch(err){
                console.log(err);
                return reject(err.message);
            }
        });
    },


    loggedUserDetails: function (membership_id){
        return new Promise(async function (resolve, reject) {
            try{
                let [membership, tmpMembership] =await model.CORESQL.query('SELECT * FROM fl_membership WHERE id=?',[membership_id]);
                if (_.isEmpty(membership)) {
                    return reject({message:'invalid token'});
                }

                let [users,tmpuser] = await model.CORESQL.query('SELECT * FROM fl_users WHERE id=?',[membership[0].user_id]);

                users = users[0];
                let [role,tmprole] = await model.CORESQL.query('SELECT * FROM fl_primary_roles WHERE id=?',[membership[0].role_id]);

                role = role[0];

                let user_details = {};
                let temp_partner_id = membership[0].partner_id;
                let temp_business_id = membership[0].business_id;
                if(_.isNull(temp_partner_id)){
                    temp_partner_id = '';
                }

                if(_.isNull(temp_business_id)){
                    temp_business_id = '';
                }

                user_details.id = users.id;
                user_details.first_name = users.first_name;
                user_details.last_name = users.last_name;
                user_details.role_id = role.id;
                user_details.phone_no = users.phone_no;
                user_details.user_type = role.role_key;
                user_details.password = users.password;
                user_details.status = membership[0].status;
                user_details.membership_id = membership[0].id;
                user_details.bunit_id = membership[0].bunit_id;
                user_details.partner_id = temp_partner_id;
                user_details.business_id = temp_business_id;

                user_details.group = {};
                if(!_.isNull(membership[0].group_id)){
                    let [group,tmpgroup] = await model.CORESQL.query('SELECT a.id as group_id,a.*,b.* FROM fl_groups as a LEFT JOIN fl_images as b ON a.group_logo=b.id WHERE a.id=?',[membership[0].group_id]);
                    if(!_.isEmpty(group)){
                        user_details.group.id = group[0].group_id;
                        user_details.group.group_name = group[0].group_name;
                        user_details.group.group_logo = group[0].group_logo;
                    }
                }

                user_details.image = {};
                if(!_.isNull(membership[0].image_id)){
                    let [images,tmpImg] = await model.CORESQL.query('SELECT * FROM fl_images WHERE id=?',[membership[0].image_id]);
                    if(!_.isEmpty(images)){
                        user_details.image = images[0];
                    }
                }

                return resolve({ user_details: user_details });
            }catch(err){
                console.log(err);
                return reject(err.message);
            }
        });
    },

}

module.exports = userService;
