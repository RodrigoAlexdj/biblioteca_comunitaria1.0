const  mysql = require('mysql2');
const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "08233m99k1jd1",
    database:"biblioteca_comunitaria"

});

connection.connect((err) => {
    if(err)throw err;
    console.log("Conectado  ao banco de dados mysql");
});

module.exports = connection;