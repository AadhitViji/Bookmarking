const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const connectDB = require('./database/db');
const authRoutes = require('./routes/auth');
const bookmarkRoutes = require('./routes/bookmarks');

dotenv.config();
connectDB();

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));



app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
}));

app.set('view engine', 'ejs');
app.get('/', (req, res) => {
    res.render('index');
});

app.use('/', authRoutes);
app.use('/bookmarks', bookmarkRoutes);

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
