import React, { useContext, useState } from "react";
import api from "../api";
import GeneralContext from "./GeneralContext";

const Funds = () => {
  const { funds, refreshPortfolio, showToast } = useContext(GeneralContext);
  const [modalMode, setModalMode] = useState(null); // "add" | "withdraw" | null
  const [amount, setAmount] = useState("5000");
  const [submitting, setSubmitting] = useState(false);

  const handleTransfer = async (e) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      showToast("Enter a valid positive amount", "error");
      return;
    }

    try {
      setSubmitting(true);
      const endpoint = modalMode === "add" ? "/funds/add" : "/funds/withdraw";
      const res = await api.post(endpoint, { amount: numeric });
      await refreshPortfolio();
      showToast(res.data?.message || "Funds updated", "success");
      setModalMode(null);
    } catch (err) {
      showToast(err.response?.data?.message || "Transfer failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const fmt = (val) =>
    Number(val || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <>
      <div className="funds">
        <p>Instant, zero-cost fund transfers with UPI</p>
        <button
          type="button"
          className="btn btn-green"
          style={{ border: "none", cursor: "pointer" }}
          onClick={() => {
            setAmount("5000");
            setModalMode("add");
          }}
        >
          Add funds
        </button>
        <button
          type="button"
          className="btn btn-blue"
          style={{ border: "none", cursor: "pointer" }}
          onClick={() => {
            setAmount("1000");
            setModalMode("withdraw");
          }}
        >
          Withdraw
        </button>
      </div>

      {modalMode && (
        <form className="funds-transfer-card" onSubmit={handleTransfer}>
          <h4>{modalMode === "add" ? "Add Funds via UPI" : "Withdraw to Bank"}</h4>
          <div className="funds-transfer-row">
            <input
              type="number"
              min="1"
              step="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount in ₹"
            />
            {[1000, 5000, 10000, 25000].map((preset) => (
              <button
                key={preset}
                type="button"
                className="filter-chip"
                onClick={() => setAmount(String(preset))}
              >
                +₹{preset.toLocaleString("en-IN")}
              </button>
            ))}
            <button
              type="submit"
              className={`btn ${modalMode === "add" ? "btn-green" : "btn-blue"}`}
              disabled={submitting}
              style={{ border: "none", cursor: "pointer" }}
            >
              {submitting ? "Processing..." : "Confirm"}
            </button>
            <button
              type="button"
              className="btn btn-grey"
              style={{ border: "none", cursor: "pointer" }}
              onClick={() => setModalMode(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="row">
        <div className="col">
          <span>
            <p>Equity</p>
          </span>

          <div className="table">
            <div className="data">
              <p>Available margin</p>
              <p className="imp colored">₹{fmt(funds.availableMargin)}</p>
            </div>
            <div className="data">
              <p>Used margin</p>
              <p className="imp">₹{fmt(funds.usedMargin)}</p>
            </div>
            <div className="data">
              <p>Available cash</p>
              <p className="imp">₹{fmt(funds.availableMargin)}</p>
            </div>
            <hr />
            <div className="data">
              <p>Opening Balance</p>
              <p>₹{fmt(funds.openingBalance)}</p>
            </div>
            <div className="data">
              <p>Payin</p>
              <p>₹{fmt(funds.payin)}</p>
            </div>
            <div className="data">
              <p>SPAN</p>
              <p>₹0.00</p>
            </div>
            <div className="data">
              <p>Delivery margin</p>
              <p>₹0.00</p>
            </div>
            <div className="data">
              <p>Exposure</p>
              <p>₹0.00</p>
            </div>
            <div className="data">
              <p>Options premium</p>
              <p>₹0.00</p>
            </div>
            <hr />
            <div className="data">
              <p>Collateral (Liquid funds)</p>
              <p>₹0.00</p>
            </div>
            <div className="data">
              <p>Collateral (Equity)</p>
              <p>₹0.00</p>
            </div>
            <div className="data">
              <p>Total Collateral</p>
              <p>₹0.00</p>
            </div>
          </div>
        </div>

        <div className="col">
          <div className="commodity">
            <p>Instant UPI deposits reflect immediately in your available equity margin.</p>
            <button
              type="button"
              className="btn btn-blue"
              style={{ border: "none", cursor: "pointer" }}
              onClick={() => {
                setAmount("10000");
                setModalMode("add");
              }}
            >
              Quick Deposit ₹10,000
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Funds;
