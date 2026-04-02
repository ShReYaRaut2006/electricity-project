console.log("🔥 THIS SERVER FILE IS RUNNING");

const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
  res.send("✅ Server is working");
});

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root@123",
  database: "electricity_db",
});

db.connect((err) => {
  if (err) {
    console.error("❌ DB Connection Failed:", err);
    return;
  }
  console.log("✅ MySQL Connected Successfully!");
});

// GET all consumers
app.get("/consumers", (req, res) => {
  db.query("SELECT * FROM Consumer", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// ADD consumer
app.post("/consumers", (req, res) => {
  const { Name, Address, MeterNo, Type, Phone } = req.body;
  db.query(
    "INSERT INTO Consumer (Name, Address, MeterNo, Type, Phone) VALUES (?,?,?,?,?)",
    [Name, Address, MeterNo, Type, Phone],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ConsumerID: result.insertId, message: "Consumer added!" });
    },
  );
});

// DELETE consumer
app.delete("/consumers/:id", (req, res) => {
  db.query(
    "DELETE FROM Consumer WHERE ConsumerID=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Consumer deleted!" });
    },
  );
});

// GET all bills
app.get("/bills", (req, res) => {
  db.query(
    `SELECT b.*, c.Name as ConsumerName, c.Type as ConsumerType
     FROM Bill b JOIN Consumer c ON b.ConsumerID = c.ConsumerID`,
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    },
  );
});

// ADD bill
app.post("/bills", (req, res) => {
  const { ConsumerID, Month, UnitsConsumed, Amount } = req.body;
  db.query(
    "INSERT INTO Bill (ConsumerID, Month, UnitsConsumed, Amount, Status) VALUES (?,?,?,?,'Unpaid')",
    [ConsumerID, Month, UnitsConsumed, Amount],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ BillID: result.insertId, message: "Bill generated!" });
    },
  );
});

// DELETE bill
app.delete("/bills/:id", (req, res) => {
  db.query("DELETE FROM Bill WHERE BillID=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Bill deleted!" });
  });
});

// GET all payments
app.get("/payments", (req, res) => {
  db.query(
    `SELECT p.*, c.Name as ConsumerName
     FROM Payment p JOIN Consumer c ON p.ConsumerID = c.ConsumerID`,
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    },
  );
});

// PAY a bill
app.post("/payments", (req, res) => {
  const { BillID, ConsumerID, Amount, Mode } = req.body;
  const today = new Date().toISOString().slice(0, 10);
  db.query(
    "INSERT INTO Payment (BillID, ConsumerID, Amount, PayDate, Mode) VALUES (?,?,?,?,?)",
    [BillID, ConsumerID, Amount, today, Mode],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      db.query(
        "UPDATE Bill SET Status='Paid', PaidDate=? WHERE BillID=?",
        [today, BillID],
        (err2) => {
          if (err2) return res.status(500).json({ error: err2.message });
          res.json({
            PaymentID: result.insertId,
            message: "Payment successful!",
          });
        },
      );
    },
  );
});

app.listen(5000, () => {
  console.log("🚀 Backend running at http://localhost:5000");
});
