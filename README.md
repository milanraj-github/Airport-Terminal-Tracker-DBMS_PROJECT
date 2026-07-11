# Mangalore Airport Terminal Tracker

A web-based database management system (DBMS) application to track flights, terminals, gates, and live airline alerts for Mangalore International Airport. Built using Node.js, Express, MySQL, and styled with vanilla CSS.

## Features
- **User Authentication**: Secure signup and login system with password hashing (bcrypt) and session storage.
- **Flight Search**: Live tracking of terminal, gate, and status information for flight numbers.
- **Interactive Terminal Map**: Easy reference guides for Terminal 1 (Domestic) and Terminal 2 (International) layouts.
- **Live Alerts**: Up-to-date schedule adjustments and airline announcements.
- **User Profile**: Access account details securely from a unified dashboard.

## Tech Stack
- **Backend**: Node.js, Express, Express-Session, mysql2, bcrypt, dotenv
- **Frontend**: HTML5, CSS3, JavaScript (ES6)
- **Database**: MySQL

## Setup Instructions

### 1. Database Setup
Ensure MySQL is running, then run `schema.sql` on your MySQL server to initialize the database and load seed flight data:
```bash
mysql -u your_username -p < schema.sql
```

### 2. Environment Configuration
Create a `.env` file in the root directory (based on `.env.example`) and fill in your database credentials:
```env
PORT=3000
SESSION_SECRET=your_session_secret
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=airport
```

### 3. Run the Project
Install dependencies and start the server:
```bash
npm install
npm start
```
Open [http://localhost:3000](http://localhost:3000) in your browser.
