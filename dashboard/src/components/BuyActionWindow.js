import React, { useContext, useEffect, useState } from "react";
import api from "../api";
import GeneralContext from "./GeneralContext";
import "./BuyActionWindow.css";

const BuyActionWindow = ({ uid, initialMode = "BUY", initialPrice = 0 }) => {
  const {
    closeBuyWindow,
    refreshPortfolio,
    funds,
    getLivePrice,
    showToast,
  } = useContext(GeneralContext);

  const livePrice = getLivePrice(uid, initialPrice || 100);
  const [mode, setMode] = useState(initialMode);
  const [product, setProduct] = useState("CNC");
  const [orderType, setOrderType] = useState("MARKET");
  const [stockQuantity, setStockQuantity] = useState(1);
  const [stockPrice, setStockPrice] = useState(livePrice);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (orderType === "MARKET") {
      setStockPrice(livePrice);
    }
  }, [livePrice, orderType]);

  const effectivePrice = orderType === "MARKET" ? livePrice : Number(stockPrice || 0);
  const qtyNum = Math.max(0, Number(stockQuantity || 0));
  const marginRequired = Number((qtyNum * effectivePrice).toFixed(2));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      setErrorMsg("Quantity must be at least 1.");
      return;
    }
    if (!Number.isFinite(effectivePrice) || effectivePrice <= 0) {
      setErrorMsg("Price must be greater than 0.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post("/newOrder", {
        name: uid,
        qty: qtyNum,
        price: effectivePrice,
        marketPrice: livePrice,
        mode,
        product,
        orderType,
      });

      await refreshPortfolio();
      showToast(res.data?.message || `${mode} order placed for ${uid}`, "success");
      closeBuyWindow();
    } catch (err) {
      const msg = err.response?.data?.message || "Order placement failed.";
      setErrorMsg(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="order-modal-backdrop" onClick={closeBuyWindow}>
      <div
        className={`container order-window ${mode === "SELL" ? "sell-theme" : "buy-theme"}`}
        id="buy-window"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="header">
          <div className="header-top">
            <h3>
              {mode} {uid} <span>NSE • LTP ₹{Number(livePrice).toFixed(2)}</span>
            </h3>
            <div className="mode-switch">
              <button
                type="button"
                className={mode === "BUY" ? "active" : ""}
                onClick={() => setMode("BUY")}
              >
                BUY
              </button>
              <button
                type="button"
                className={mode === "SELL" ? "active" : ""}
                onClick={() => setMode("SELL")}
              >
                SELL
              </button>
            </div>
          </div>

          <div className="market-options">
            <label>
              <input
                type="radio"
                name="product"
                checked={product === "CNC"}
                onChange={() => setProduct("CNC")}
              />
              Longterm (CNC)
            </label>
            <label style={{ marginLeft: 16 }}>
              <input
                type="radio"
                name="product"
                checked={product === "MIS"}
                onChange={() => setProduct("MIS")}
              />
              Intraday (MIS)
            </label>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="regular-order">
            <div className="order-validity" style={{ marginBottom: 12 }}>
              <label>
                <input
                  type="radio"
                  name="orderType"
                  checked={orderType === "MARKET"}
                  onChange={() => {
                    setOrderType("MARKET");
                    setStockPrice(livePrice);
                  }}
                />
                Market
              </label>
              <label>
                <input
                  type="radio"
                  name="orderType"
                  checked={orderType === "LIMIT"}
                  onChange={() => setOrderType("LIMIT")}
                />
                Limit
              </label>
            </div>

            <div className="inputs">
              <fieldset>
                <legend>Qty.</legend>
                <input
                  type="number"
                  name="qty"
                  id="qty"
                  min="1"
                  step="1"
                  onChange={(e) => setStockQuantity(e.target.value)}
                  value={stockQuantity}
                />
              </fieldset>
              <fieldset>
                <legend>{orderType === "MARKET" ? "Market Price" : "Limit Price"}</legend>
                <input
                  type="number"
                  name="price"
                  id="price"
                  step="0.05"
                  min="0.05"
                  disabled={orderType === "MARKET"}
                  onChange={(e) => setStockPrice(e.target.value)}
                  value={effectivePrice}
                />
              </fieldset>
            </div>

            {errorMsg && <p className="order-error">{errorMsg}</p>}
          </div>

          <div className="buttons">
            <div className="margin-info">
              <span>
                {mode === "BUY" ? "Margin req." : "Est. value"}{" "}
                <strong>₹{marginRequired.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
              </span>
              <small style={{ display: "block", color: "#777", fontSize: "0.72rem" }}>
                Avail. ₹{Number(funds?.availableMargin || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </small>
            </div>
            <div>
              <button
                type="submit"
                className={`btn ${mode === "BUY" ? "btn-blue" : "btn-orange"}`}
                disabled={submitting}
                style={{ border: "none", cursor: "pointer" }}
              >
                {submitting ? "Placing..." : mode === "BUY" ? "Buy" : "Sell"}
              </button>
              <button
                type="button"
                className="btn btn-grey"
                onClick={closeBuyWindow}
                style={{ border: "none", cursor: "pointer" }}
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BuyActionWindow;
