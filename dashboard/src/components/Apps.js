import React, { useState } from "react";

const ECOSYSTEM_APPS = [
  {
    name: "Coin",
    tag: "Mutual Funds",
    desc: "Commission-free direct mutual funds delivered directly to your demat account.",
    status: "Active",
  },
  {
    name: "Console",
    tag: "Reports & Analytics",
    desc: "Tax P&L statements, tradebook, and portfolio heatmaps.",
    status: "Active",
  },
  {
    name: "Sensibull",
    tag: "Options Trading",
    desc: "Option chain analyzer, payoff builder, and Greeks insights.",
    status: "Connected",
  },
  {
    name: "Streak",
    tag: "Algo & Backtesting",
    desc: "Create, backtest, and deploy technical strategies without coding.",
    status: "Available",
  },
];

const Apps = () => {
  const [segment, setSegment] = useState("DELIVERY");
  const [buyPrice, setBuyPrice] = useState(1500);
  const [sellPrice, setSellPrice] = useState(1560);
  const [qty, setQty] = useState(10);

  const buyVal = Number(buyPrice) * Number(qty);
  const sellVal = Number(sellPrice) * Number(qty);
  const turnover = buyVal + sellVal;
  const brokerage =
    segment === "DELIVERY"
      ? 0
      : Math.min(20, buyVal * 0.0003) + Math.min(20, sellVal * 0.0003);
  const stt =
    segment === "DELIVERY" ? turnover * 0.001 : sellVal * 0.00025;
  const exchangeTxn = turnover * 0.0000325;
  const gst = (brokerage + exchangeTxn) * 0.18;
  const totalCharges = brokerage + stt + exchangeTxn + gst;
  const netPnl = sellVal - buyVal - totalCharges;

  return (
    <div className="apps-page">
      <h3 className="title">Apps &amp; Trading Calculators</h3>

      <div className="apps-grid">
        {ECOSYSTEM_APPS.map((app) => (
          <div className="app-card" key={app.name}>
            <div className="app-card-top">
              <strong>{app.name}</strong>
              <span className="status-pill status-executed">{app.status}</span>
            </div>
            <small>{app.tag}</small>
            <p>{app.desc}</p>
          </div>
        ))}
      </div>

      <div className="calculator-card">
        <h4>Brokerage &amp; Net P&amp;L Calculator</h4>
        <div className="calc-controls">
          <div className="mode-toggle-group">
            <button
              type="button"
              className={`filter-chip ${segment === "DELIVERY" ? "active" : ""}`}
              onClick={() => setSegment("DELIVERY")}
            >
              Equity Delivery (₹0 Brokerage)
            </button>
            <button
              type="button"
              className={`filter-chip ${segment === "INTRADAY" ? "active" : ""}`}
              onClick={() => setSegment("INTRADAY")}
            >
              Equity Intraday (Flat ₹20)
            </button>
          </div>
        </div>

        <div className="calc-inputs">
          <label>
            Buy Price (₹)
            <input
              type="number"
              value={buyPrice}
              onChange={(e) => setBuyPrice(e.target.value)}
            />
          </label>
          <label>
            Sell Price (₹)
            <input
              type="number"
              value={sellPrice}
              onChange={(e) => setSellPrice(e.target.value)}
            />
          </label>
          <label>
            Quantity
            <input
              type="number"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </label>
        </div>

        <div className="calc-results">
          <div><span>Turnover</span><strong>₹{turnover.toFixed(2)}</strong></div>
          <div><span>Brokerage</span><strong>₹{brokerage.toFixed(2)}</strong></div>
          <div><span>STT &amp; Taxes</span><strong>₹{(stt + exchangeTxn + gst).toFixed(2)}</strong></div>
          <div>
            <span>Net P&amp;L</span>
            <strong className={netPnl >= 0 ? "profit" : "loss"}>
              ₹{netPnl.toFixed(2)}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Apps;
