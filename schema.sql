-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS airport;
USE airport;

-- Create the users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);

-- Create the flights table
CREATE TABLE IF NOT EXISTS flights (
  id INT AUTO_INCREMENT PRIMARY KEY,
  flight_number VARCHAR(50) NOT NULL UNIQUE,
  airline_name VARCHAR(100) NOT NULL,
  terminal VARCHAR(50) NOT NULL,
  gate VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL
);

-- Insert dummy flight details
INSERT INTO flights (flight_number, airline_name, terminal, gate, status)
VALUES 
  ('IX384', 'IndiGo', 'Terminal 1', 'Gate A3', 'Delayed (30m)'),
  ('AI420', 'Air India', 'Terminal 2', 'Gate B1', 'On Time'),
  ('SG702', 'SpiceJet', 'Terminal 1', 'Gate A5', 'On Time'),
  ('6E215', 'IndiGo', 'Terminal 1', 'Gate A2', 'Delayed (15m)'),
  ('UK801', 'Vistara', 'Terminal 2', 'Gate B3', 'On Time'),
  ('G8246', 'GoFirst', 'Terminal 1', 'Gate A4', 'On Time')
ON DUPLICATE KEY UPDATE 
  airline_name = VALUES(airline_name),
  terminal = VALUES(terminal),
  gate = VALUES(gate),
  status = VALUES(status);
