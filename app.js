require('dotenv').config();
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');
const connectDB = require('./config/db');

const app = express();

// Database Connection
connectDB();

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Session Config
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URI
  }),
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 24 Hours
}));

// Routes
app.use('/auth', require('./routes/authRoutes'));

// .env ထဲမှ ADMIN_PATH (/aungaungaug15-admin) ကို တိုက်ရိုက် အသုံးပြုခြင်း
const adminPath = process.env.ADMIN_PATH || '/admin';
app.use(adminPath, require('./routes/adminRoutes'));

app.use('/', require('./routes/smsRoutes'));

// Root Redirection
app.get('/', (req, res) => {
  res.redirect('/dashboard');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Admin Panel Path: http://localhost:${PORT}${adminPath}`);
});
