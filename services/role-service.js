const { _, moment, mongooseTypes } = require('../config/common-includes');
const model = require('../models/index');
const cipherService = require('../services/data-cipher');

let roleService = {

    getRoleIds: function(user_type) {
        return new Promise(async function (resolve, reject) {
            try{
                andFilter = (user_type == 'admin' || user_type == 'bunit') ? ' primary_type IN("admin","bunit")' : ' primary_type="'+user_type+'"';

                let [roles, tmp] = await model.CORESQL.query('SELECT id FROM fl_primary_roles WHERE'+andFilter);
                if(_.isEmpty(roles)){
                    return reject({message:'role not found'});
                }

                let role_ids = _.uniq(_.map(roles, 'id'));
                return resolve(role_ids);
            }catch(err){
                console.log(err);
                return reject(err.message);
            }
        });
    },

    getRoleUser: function(user_type,phone_no,phone_prefix) {
        return new Promise(async function (resolve, reject) {
            try{
                let [roles, tmp] = await model.CORESQL.query('SELECT id FROM fl_primary_roles WHERE primary_type=?',[user_type]);
                if(_.isEmpty(roles)){
                    return reject({message:'role not found'});
                }
                let role_ids = _.uniq(_.map(roles, 'id'));

                let [found_user, tmpUser] = await model.CORESQL.query('SELECT m.* FROM fl_membership m LEFT JOIN fl_users a ON m.user_id = a.id WHERE m.role_id IN ('+role_ids+') AND a.phone_no="'+phone_no+'"');
                if (_.isEmpty(found_user)){
                    return reject({message:'user not found'});
                }

                let membership_id = null;
                if(!_.isEmpty(found_user)){
                        let membership = found_user[0];
                        if(membership.status != 3){
                            membership_id = membership.id;
                        }
                }

                let to_return = { membership_id: membership_id };
                return resolve(to_return);
            }catch(err){
                console.log(err);
                return reject(err.message);
            }
        });
    }
};

module.exports = roleService;
