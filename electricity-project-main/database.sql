-- Create Database
CREATE DATABASE IF NOT EXISTS electricity_db;
USE electricity_db;

-- =========================
-- Consumer Table
-- =========================
CREATE TABLE IF NOT EXISTS consumer (
   ConsumerID INT NOT NULL AUTO_INCREMENT,
   Name VARCHAR(100) DEFAULT NULL,
   Address TEXT,
   MeterNo VARCHAR(50) DEFAULT NULL,
   Type VARCHAR(50) DEFAULT NULL,
   Phone VARCHAR(15) DEFAULT NULL,
   PRIMARY KEY (ConsumerID)
);

-- =========================
-- Bill Table
-- =========================
CREATE TABLE IF NOT EXISTS bill (
   BillID INT NOT NULL AUTO_INCREMENT,
   ConsumerID INT DEFAULT NULL,
   Month VARCHAR(20) DEFAULT NULL,
   UnitsConsumed INT DEFAULT NULL,
   Amount DECIMAL(10,2) DEFAULT NULL,
   Status VARCHAR(20) DEFAULT NULL,
   PaidDate DATE DEFAULT NULL,
   PRIMARY KEY (BillID),
   FOREIGN KEY (ConsumerID) REFERENCES consumer(ConsumerID)
);

-- =========================
-- Payment Table
-- =========================
CREATE TABLE IF NOT EXISTS payment (
   PaymentID INT NOT NULL AUTO_INCREMENT,
   BillID INT DEFAULT NULL,
   ConsumerID INT DEFAULT NULL,
   Amount DECIMAL(10,2) DEFAULT NULL,
   PayDate DATE DEFAULT NULL,
   Mode VARCHAR(50) DEFAULT NULL,
   PRIMARY KEY (PaymentID),
   FOREIGN KEY (BillID) REFERENCES bill(BillID),
   FOREIGN KEY (ConsumerID) REFERENCES consumer(ConsumerID)
);