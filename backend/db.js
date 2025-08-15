const  mysql = require('mysql2');
const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "adminJI2025#",
    database:"biblioteca_comunitaria"

});

connection.connect((err) => {
    if(err)throw err;
    console.log("Conectado  ao banco de dados mysql");
});

module.exports = connection;