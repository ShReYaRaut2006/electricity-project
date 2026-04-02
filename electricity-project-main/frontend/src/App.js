import { useState, useEffect } from "react";

const API = "http://localhost:5000";

function calcAmount(units, type) {
  if (type === "Commercial") return Math.round(units * 12);
  if (units <= 100) return Math.round(units * 3.5);
  if (units <= 300) return Math.round(350 + (units - 100) * 7);
  return Math.round(350 + 1400 + (units - 300) * 9);
}

const S = {
  bg: "#060b14",
  card: "#0f1923",
  border: "#1a2840",
  accent: "#00b8d9",
  gold: "#f0a500",
  green: "#00c48c",
  red: "#ff4d6d",
  text: "#dde6f0",
  muted: "#4a6080",
};

const inputStyle = {
  background: "#080e1a",
  border: `1px solid ${S.border}`,
  borderRadius: 8,
  color: S.text,
  padding: "9px 13px",
  fontSize: 13,
  outline: "none",
  width: "100%",
  boxSizing: "border-box",
};

function Badge({ label, color }) {
  return (
    <span
      style={{
        background: color + "20",
        color,
        border: `1px solid ${color}50`,
        borderRadius: 5,
        padding: "2px 9px",
        fontSize: 11,
        fontWeight: 700,
      }}
    >
      {label}
    </span>
  );
}

function Button({ children, onClick, color = S.accent, small }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: color + "18",
        color,
        border: `1px solid ${color}55`,
        borderRadius: 8,
        padding: small ? "5px 13px" : "9px 20px",
        fontSize: small ? 12 : 13,
        fontWeight: 700,
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  options,
  placeholder,
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label
        style={{
          fontSize: 11,
          color: S.muted,
          fontWeight: 700,
          textTransform: "uppercase",
        }}
      >
        {label}
      </label>
      {options ? (
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={inputStyle}
        >
          {options.map((o) => (
            <option
              key={typeof o === "object" ? o.value : o}
              value={typeof o === "object" ? o.value : o}
            >
              {typeof o === "object" ? o.label : o}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={inputStyle}
        />
      )}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("consumers");
  const [consumers, setConsumers] = useState([]);
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    const [c, b, p] = await Promise.all([
      fetch(`${API}/consumers`).then((r) => r.json()),
      fetch(`${API}/bills`).then((r) => r.json()),
      fetch(`${API}/payments`).then((r) => r.json()),
    ]);
    setConsumers(c);
    setBills(b);
    setPayments(p);
  };

  const unpaid = bills.filter((b) => b.Status === "Unpaid").length;
  const revenue = payments.reduce((s, p) => s + Number(p.Amount), 0);

  return (
    <div
      style={{
        fontFamily: "'Segoe UI',sans-serif",
        background: S.bg,
        minHeight: "100vh",
        color: S.text,
      }}
    >
      {/* Header */}
      <div
        style={{
          background: S.card,
          borderBottom: `1px solid ${S.border}`,
          padding: "14px 28px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <div
            style={{
              fontSize: 10,
              color: S.accent,
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            DBMS Mini Project
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 22,
              fontWeight: 800,
              background: `linear-gradient(90deg,${S.accent},${S.gold})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            ⚡ Electricity Bill Management System
          </h1>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {[
            ["Consumers", consumers.length, S.accent],
            ["Bills", bills.length, S.gold],
            ["Unpaid", unpaid, S.red],
            [`₹${revenue.toLocaleString()}`, "Revenue", S.green],
          ].map(([v, l, c]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: c }}>{v}</div>
              <div
                style={{
                  fontSize: 10,
                  color: S.muted,
                  textTransform: "uppercase",
                }}
              >
                {l}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div
        style={{
          background: S.card,
          borderBottom: `1px solid ${S.border}`,
          padding: "0 28px",
          display: "flex",
        }}
      >
        {["consumers", "bills", "payments"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              background: "transparent",
              border: "none",
              borderBottom: `2px solid ${tab === t ? S.accent : "transparent"}`,
              color: tab === t ? S.accent : S.muted,
              padding: "12px 20px",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              textTransform: "capitalize",
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: 28 }}>
        {tab === "consumers" && (
          <ConsumersTab consumers={consumers} reload={loadAll} />
        )}
        {tab === "bills" && (
          <BillsTab bills={bills} consumers={consumers} reload={loadAll} />
        )}
        {tab === "payments" && (
          <PaymentsTab payments={payments} bills={bills} reload={loadAll} />
        )}
      </div>
    </div>
  );
}

function ConsumersTab({ consumers, reload }) {
  const blank = {
    Name: "",
    Address: "",
    MeterNo: "",
    Type: "Residential",
    Phone: "",
  };
  const [form, setForm] = useState(blank);
  const [show, setShow] = useState(false);
  const s = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const add = async () => {
    if (!form.Name || !form.MeterNo)
      return alert("Name and Meter No required!");
    await fetch(`${API}/consumers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm(blank);
    setShow(false);
    reload();
  };

  const del = async (id) => {
    if (!window.confirm("Delete this consumer?")) return;
    await fetch(`${API}/consumers/${id}`, { method: "DELETE" });
    reload();
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <div>
          <h2 style={{ margin: 0 }}>Consumer Registry</h2>
          <p style={{ margin: "4px 0 0", color: S.muted, fontSize: 13 }}>
            {consumers.length} records in MySQL
          </p>
        </div>
        <Button onClick={() => setShow((x) => !x)} color={S.green}>
          + Add Consumer
        </Button>
      </div>

      {show && (
        <div
          style={{
            background: S.card,
            border: `1px solid ${S.border}`,
            borderRadius: 12,
            padding: 20,
            marginBottom: 20,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 14,
            }}
          >
            <Field
              label="Name"
              value={form.Name}
              onChange={s("Name")}
              placeholder="Full Name"
            />
            <Field
              label="Address"
              value={form.Address}
              onChange={s("Address")}
              placeholder="Address"
            />
            <Field
              label="Meter No"
              value={form.MeterNo}
              onChange={s("MeterNo")}
              placeholder="AH004"
            />
            <Field
              label="Type"
              value={form.Type}
              onChange={s("Type")}
              options={["Residential", "Commercial"]}
            />
            <Field
              label="Phone"
              value={form.Phone}
              onChange={s("Phone")}
              placeholder="9876543210"
            />
            <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
              <Button onClick={add} color={S.green}>
                💾 Save to MySQL
              </Button>
              <Button onClick={() => setShow(false)} color={S.red}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      <div
        style={{
          background: S.card,
          border: `1px solid ${S.border}`,
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        <table
          style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
        >
          <thead>
            <tr style={{ borderBottom: `1px solid ${S.border}` }}>
              {[
                "ID",
                "Name",
                "Meter No",
                "Address",
                "Type",
                "Phone",
                "Action",
              ].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "10px 14px",
                    textAlign: "left",
                    color: S.muted,
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: "uppercase",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {consumers.map((c, i) => (
              <tr
                key={c.ConsumerID}
                style={{
                  borderBottom: `1px solid ${S.border}30`,
                  background: i % 2 ? "#0d1525" : "transparent",
                }}
              >
                <td style={{ padding: "11px 14px", color: S.muted }}>
                  {c.ConsumerID}
                </td>
                <td style={{ padding: "11px 14px", fontWeight: 700 }}>
                  {c.Name}
                </td>
                <td
                  style={{
                    padding: "11px 14px",
                    color: S.accent,
                    fontFamily: "monospace",
                  }}
                >
                  {c.MeterNo}
                </td>
                <td style={{ padding: "11px 14px", color: S.muted }}>
                  {c.Address}
                </td>
                <td style={{ padding: "11px 14px" }}>
                  <Badge
                    label={c.Type}
                    color={c.Type === "Commercial" ? S.gold : S.green}
                  />
                </td>
                <td style={{ padding: "11px 14px", color: S.muted }}>
                  {c.Phone}
                </td>
                <td style={{ padding: "11px 14px" }}>
                  <Button small onClick={() => del(c.ConsumerID)} color={S.red}>
                    DELETE
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BillsTab({ bills, consumers, reload }) {
  const [form, setForm] = useState({
    ConsumerID: "",
    Month: "Mar 2025",
    UnitsConsumed: "",
  });
  const [show, setShow] = useState(false);
  const s = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const months = [
    "Jan 2025",
    "Feb 2025",
    "Mar 2025",
    "Apr 2025",
    "May 2025",
    "Jun 2025",
  ];

  const preview = () => {
    if (!form.ConsumerID || !form.UnitsConsumed) return null;
    const con = consumers.find((c) => c.ConsumerID === +form.ConsumerID);
    return con ? calcAmount(+form.UnitsConsumed, con.Type) : null;
  };

  const gen = async () => {
    if (!form.ConsumerID || !form.UnitsConsumed)
      return alert("Fill all fields!");
    const con = consumers.find((c) => c.ConsumerID === +form.ConsumerID);
    const Amount = calcAmount(+form.UnitsConsumed, con.Type);
    await fetch(`${API}/bills`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        ConsumerID: +form.ConsumerID,
        UnitsConsumed: +form.UnitsConsumed,
        Amount,
      }),
    });
    setForm({ ConsumerID: "", Month: "Mar 2025", UnitsConsumed: "" });
    setShow(false);
    reload();
  };

  const del = async (id) => {
    if (!window.confirm("Delete this bill?")) return;
    await fetch(`${API}/bills/${id}`, { method: "DELETE" });
    reload();
  };

  const amt = preview();

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <div>
          <h2 style={{ margin: 0 }}>Bill Management</h2>
          <p style={{ margin: "4px 0 0", color: S.muted, fontSize: 13 }}>
            {bills.length} bills ·{" "}
            <span style={{ color: S.red }}>
              {bills.filter((b) => b.Status === "Unpaid").length} unpaid
            </span>
          </p>
        </div>
        <Button onClick={() => setShow((x) => !x)} color={S.gold}>
          + Generate Bill
        </Button>
      </div>

      {show && (
        <div
          style={{
            background: S.card,
            border: `1px solid ${S.border}`,
            borderRadius: 12,
            padding: 20,
            marginBottom: 20,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 14,
              alignItems: "end",
            }}
          >
            <Field
              label="Consumer"
              value={form.ConsumerID}
              onChange={s("ConsumerID")}
              options={[
                { value: "", label: "-- Select --" },
                ...consumers.map((c) => ({
                  value: c.ConsumerID,
                  label: `${c.Name} (${c.MeterNo})`,
                })),
              ]}
            />
            <Field
              label="Month"
              value={form.Month}
              onChange={s("Month")}
              options={months}
            />
            <Field
              label="Units Consumed"
              value={form.UnitsConsumed}
              onChange={s("UnitsConsumed")}
              type="number"
              placeholder="0"
            />
          </div>
          <div
            style={{
              marginTop: 14,
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            {amt !== null && (
              <span style={{ color: S.gold, fontWeight: 700 }}>
                Calculated: ₹{amt.toLocaleString()}
              </span>
            )}
            <Button onClick={gen} color={S.green}>
              💾 Save to MySQL
            </Button>
            <Button onClick={() => setShow(false)} color={S.red}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div
        style={{
          background: S.card,
          border: `1px solid ${S.border}`,
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        <table
          style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
        >
          <thead>
            <tr style={{ borderBottom: `1px solid ${S.border}` }}>
              {[
                "ID",
                "Consumer",
                "Month",
                "Units",
                "Amount",
                "Status",
                "Action",
              ].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "10px 14px",
                    textAlign: "left",
                    color: S.muted,
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: "uppercase",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bills.map((b, i) => (
              <tr
                key={b.BillID}
                style={{
                  borderBottom: `1px solid ${S.border}30`,
                  background: i % 2 ? "#0d1525" : "transparent",
                }}
              >
                <td style={{ padding: "11px 14px", color: S.muted }}>
                  #{b.BillID}
                </td>
                <td style={{ padding: "11px 14px", fontWeight: 700 }}>
                  {b.ConsumerName}
                </td>
                <td style={{ padding: "11px 14px", color: S.muted }}>
                  {b.Month}
                </td>
                <td style={{ padding: "11px 14px" }}>{b.UnitsConsumed} kWh</td>
                <td
                  style={{
                    padding: "11px 14px",
                    fontWeight: 700,
                    color: S.gold,
                  }}
                >
                  ₹{Number(b.Amount).toLocaleString()}
                </td>
                <td style={{ padding: "11px 14px" }}>
                  <Badge
                    label={b.Status}
                    color={b.Status === "Paid" ? S.green : S.red}
                  />
                </td>
                <td style={{ padding: "11px 14px" }}>
                  <Button small onClick={() => del(b.BillID)} color={S.red}>
                    DELETE
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PaymentsTab({ payments, bills, reload }) {
  const [selBill, setSelBill] = useState("");
  const [mode, setMode] = useState("Online");
  const unpaidBills = bills.filter((b) => b.Status === "Unpaid");
  const revenue = payments.reduce((s, p) => s + Number(p.Amount), 0);

  const pay = async () => {
    if (!selBill) return alert("Select a bill!");
    const bill = bills.find((b) => b.BillID === +selBill);
    await fetch(`${API}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        BillID: bill.BillID,
        ConsumerID: bill.ConsumerID,
        Amount: bill.Amount,
        Mode: mode,
      }),
    });
    setSelBill("");
    reload();
  };

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ margin: 0 }}>Payment Processing</h2>
        <p style={{ margin: "4px 0 0", color: S.muted, fontSize: 13 }}>
          Total Revenue:{" "}
          <span style={{ color: S.green, fontWeight: 800 }}>
            ₹{revenue.toLocaleString()}
          </span>
        </p>
      </div>

      <div
        style={{
          background: S.card,
          border: `1px solid ${S.border}`,
          borderRadius: 12,
          padding: 20,
          marginBottom: 20,
        }}
      >
        <div style={{ fontWeight: 700, color: S.gold, marginBottom: 14 }}>
          💳 Record New Payment
        </div>
        {unpaidBills.length === 0 ? (
          <div style={{ color: S.green }}>✅ All bills are cleared!</div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr auto",
              gap: 14,
              alignItems: "end",
            }}
          >
            <Field
              label="Select Unpaid Bill"
              value={selBill}
              onChange={setSelBill}
              options={[
                { value: "", label: "-- Choose Bill --" },
                ...unpaidBills.map((b) => ({
                  value: b.BillID,
                  label: `#${b.BillID} | ${b.ConsumerName} | ${b.Month} | ₹${b.Amount}`,
                })),
              ]}
            />
            <Field
              label="Payment Mode"
              value={mode}
              onChange={setMode}
              options={["Online", "Cash", "UPI", "Card"]}
            />
            <Button onClick={pay} color={S.green}>
              ✓ PAY & SAVE
            </Button>
          </div>
        )}
      </div>

      <div
        style={{
          background: S.card,
          border: `1px solid ${S.border}`,
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        <table
          style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
        >
          <thead>
            <tr style={{ borderBottom: `1px solid ${S.border}` }}>
              {["#", "Consumer", "Bill ID", "Amount", "Date", "Mode"].map(
                (h) => (
                  <th
                    key={h}
                    style={{
                      padding: "10px 14px",
                      textAlign: "left",
                      color: S.muted,
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: "uppercase",
                    }}
                  >
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {[...payments].reverse().map((p, i) => (
              <tr
                key={p.PaymentID}
                style={{
                  borderBottom: `1px solid ${S.border}30`,
                  background: i % 2 ? "#0d1525" : "transparent",
                }}
              >
                <td style={{ padding: "11px 14px", color: S.muted }}>
                  {p.PaymentID}
                </td>
                <td style={{ padding: "11px 14px", fontWeight: 700 }}>
                  {p.ConsumerName}
                </td>
                <td style={{ padding: "11px 14px", color: S.muted }}>
                  #{p.BillID}
                </td>
                <td
                  style={{
                    padding: "11px 14px",
                    fontWeight: 700,
                    color: S.green,
                  }}
                >
                  ₹{Number(p.Amount).toLocaleString()}
                </td>
                <td style={{ padding: "11px 14px", color: S.muted }}>
                  {p.PayDate}
                </td>
                <td style={{ padding: "11px 14px" }}>
                  <Badge label={p.Mode} color={S.accent} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
