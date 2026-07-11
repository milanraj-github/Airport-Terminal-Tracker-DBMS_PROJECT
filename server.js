require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const session = require('express-session');
const bcrypt = require('bcrypt');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'your_secret_key',
  resave: false,
  saveUninitialized: true
}));

// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// MySQL connection config
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'airport'
});

db.connect(err => {
  if (err) {
    console.error('\n==================================================');
    console.error('MySQL connection error:', err.message);
    console.error('The server will run, but database features will be offline.');
    console.error('Please make sure MySQL is running and your database config in .env is correct.');
    console.error('==================================================\n');
  } else {
    console.log('Connected to MySQL database.');
  }
});

// ========== Root redirect ==========
app.get('/', (req, res) => {
  res.redirect('/splash.html');
});

// ========== Flight info API ==========
app.get('/flight/:number', (req, res) => {
  const flightNumber = req.params.number;
  const query = 'SELECT * FROM flights WHERE flight_number = ?';

  db.query(query, [flightNumber], (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database query failed" });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "Flight not found" });
    }

    res.json(results[0]);
  });
});

// ========== Signup ==========
app.post('/signup', (req, res) => {
  const { name, email, username, password } = req.body;
  if (!name || !email || !username || !password) {
    return res.status(400).send('All fields are required.');
  }

  // Check if username exists
  db.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
    if (err) {
      console.error('Signup error:', err);
      return res.status(500).send('Server error');
    }

    if (results.length > 0) {
      return res.status(409).send('Username already exists. Please choose another.');
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      db.query(
        'INSERT INTO users (name, email, username, password) VALUES (?, ?, ?, ?)',
        [name, email, username, hashedPassword],
        (err, result) => {
          if (err) {
            console.error('Error inserting user:', err);
            return res.status(500).send('Server error');
          }
          res.redirect('/login.html');
        }
      );
    } catch (hashErr) {
      console.error('Hashing error:', hashErr);
      res.status(500).send('Server error');
    }
  });
});

// ========== Login ==========
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).send('Username and password required.');
  }

  db.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
    if (err) {
      console.error('Login error:', err);
      return res.status(500).send('Server error');
    }

    if (results.length === 0) {
      return res.status(401).send('Invalid username or password.');
    }

    const user = results[0];
    try {
      const isMatch = await bcrypt.compare(password, user.password);
      if (isMatch) {
        req.session.user = {
          id: user.id,
          username: user.username,
          name: user.name,
        };
        res.redirect('/home.html');
      } else {
        res.status(401).send('Invalid username or password.');
      }
    } catch (compareErr) {
      console.error('Compare error:', compareErr);
      res.status(500).send('Server error');
    }
  });
});

// ========== Auth middleware ==========
function authMiddleware(req, res, next) {
  if (req.session.user) {
    next();
  } else {
    res.redirect('/login.html');
  }
}

// ========== Protected pages routing ==========
app.get('/home.html', authMiddleware, (req, res) => {
  res.sendFile(path.join(__dirname, 'protected', 'home.html'));
});

app.get('/search.html', authMiddleware, (req, res) => {
  res.sendFile(path.join(__dirname, 'protected', 'search.html'));
});

app.get('/map.html', authMiddleware, (req, res) => {
  res.sendFile(path.join(__dirname, 'protected', 'map.html'));
});

app.get('/alerts.html', authMiddleware, (req, res) => {
  res.sendFile(path.join(__dirname, 'protected', 'alerts.html'));
});

app.get('/help.html', authMiddleware, (req, res) => {
  res.sendFile(path.join(__dirname, 'protected', 'help.html'));
});

// ========== Logout ==========
app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login.html');
  });
});

// ========== Profile API ==========
app.get('/profile', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = req.session.user.id;

  db.query('SELECT name, email FROM users WHERE id = ?', [userId], (err, results) => {
    if (err) {
      console.error('Profile query error:', err);
      return res.status(500).json({ error: 'Server error' });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(results[0]);
  });
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
