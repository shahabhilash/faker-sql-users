const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require('express');
const app = express();
const path =require('path');
const { count } = require('console');
const methodeOverride = require('method-override');

app.use(methodeOverride('_method'));
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));

const connection = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'test',
  password: '',
});

let q= "SHOW TABLES";

let data =[];
for (let i=1; i<= 100; i++){
    data.push(getRandomUser());
}

// Home Route
app.get('/', (req, res) => {
  try {
    connection.query(q, (err, result) => {
        if (err) throw err;
        console.log(result);
        res.render("home.ejs", {count: result.length});
    });
    }catch(err){
    console.log(err);
    res.send('some error in DB');
    };
});

// Show Route
app.get('/users', (req, res) => {
    try {
    connection.query(q, (err, result) => {
        if (err) throw err;
        console.log(result);
        res.send(data);
    });
    }catch(err){
    console.log(err);
    res.send('some error in DB');
    };
});

//Edit Route
app.get('/users/:id/edit', (req, res) => {
    q = `SELECT * FROM user WHERE id = ${req.params.id}`;
    let id = req.params;
    res.render("edit.ejs");
});

// Update Route
app.patch('/users/:id', (req, res) => {
    let id = req.params;
    let {password: formPass, username: NewUsername} = req.body;
    let q=`SELCT * FROM user WHERE id = ${req.params.id}`;
    console.log("Update Route");
    try {
        connection.query(q, (err, result) => {
            if (err) throw err;
            let user = result[0];
            if (user.password != formPass){
                res.send("wrong password");
            }else {
                let q2 = `UPDATE user SET username = '${NewUsername}' WHERE id = ${req.params.id}`;
                connection.query(q2, (err, result) => {
                    if (err) throw err;
                    res.redirect('/users');
                });
            }
        });
        }catch(err){
        console.log(err);
        res.send('some error in DB');
        };
});

app.listen(8080, () => {
    console.log('Server is running on port 8080');
})

let getRandomUser = () => {
  return {
    userId: faker.string.uuid(),
    username: faker.internet.username(),
    email: faker.internet.email(),
    password: faker.internet.password(),
    birthdate: faker.date.birthdate(),
    registeredAt: faker.date.past(),
  };
};

console.log(getRandomUser());
