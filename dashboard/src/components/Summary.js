import React, { useContext } from "react";
import { Link } from "react-router-dom";
import GeneralContext from "./GeneralContext";

const formatCompact = (num) => {
  const n = Number(num || 0);
  if (Math.abs(n) >= 100000) return `${(n / 100000).toFixed(2)}L`;
  if (Math.abs(n) >= 1000) return `${(n / 1000).toFixed(2)}k`;
  return n.toFixed(2);
};

const Summary = () => {
  const { user, funds, holdings, orders, positions, getLivePrice } =
    useContext(GeneralContext);

  const investment = holdings.reduce((sum, s) => sum + s.avg * s.qty, 0);
  const currentValue = holdings.reduce(
    (sum, s) => sum + getLivePrice(s.name, s.price) * s.qty,
    0
  );
  const pnl = currentValue - investment;
  const pnlPct = investment > 0 ? (pnl / investment) * 100 : 0;

  return (
    <>
      <div className="username">
        <h6>Hi, {user?.name || "Trader"}!</h6>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>Equity</p>
        </span>

        <div className="data">
          <div className="first">
            <h3>₹{formatCompact(funds.availableMargin)}</h3>
            <p>Margin available</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Margins used <span>₹{formatCompact(funds.usedMargin)}</span>
            </p>
            <p>
              Opening balance <span>₹{formatCompact(funds.openingBalance)}</span>
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>Holdings ({holdings.length})</p>
        </span>

        <div className="data">
          <div className="first">
            <h3 className={pnl >= 0 ? "profit" : "loss"}>
              ₹{formatCompact(pnl)}{" "}
              <small>
                {pnlPct >= 0 ? "+" : ""}
                {pnlPct.toFixed(2)}%
              </small>
            </h3>
            <p>P&amp;L</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Current Value <span>₹{formatCompact(currentValue)}</span>
            </p>
            <p>
              Investment <span>₹{formatCompact(investment)}</span>
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>

      <div className="summary-quick-cards">
        <Link to="/orders" className="summary-card">
          <strong>{orders.length}</strong>
          <span>Total Orders</span>
        </Link>
        <Link to="/positions" className="summary-card">
          <strong>{positions.length}</strong>
          <span>Open Positions</span>
        </Link>
        <Link to="/funds" className="summary-card">
          <strong>₹{Number(funds.availableMargin || 0).toLocaleString("en-IN")}</strong>
          <span>Available Cash</span>
        </Link>
        <Link to="/apps" className="summary-card">
          <strong>Tools</strong>
          <span>Brokerage Calculator</span>
        </Link>
      </div>
    </>
  );
};

export default Summary;
