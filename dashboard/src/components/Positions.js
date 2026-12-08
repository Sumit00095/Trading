import React, { useContext, useState } from "react";
import api from "../api";
import GeneralContext from "./GeneralContext";

const Positions = () => {
  const { positions, getLivePrice, refreshPortfolio, showToast } =
    useContext(GeneralContext);
  const [busyId, setBusyId] = useState(null);

  const handleSquareOff = async (pos) => {
    try {
      setBusyId(pos._id);
      const res = await api.post("/positions/squareoff", { positionId: pos._id });
      await refreshPortfolio();
      showToast(res.data?.message || `Squared off ${pos.name}`, "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to square off position", "error");
    } finally {
      setBusyId(null);
    }
  };

  const totalPnl = positions.reduce((sum, stock) => {
    const ltp = getLivePrice(stock.name, stock.price);
    return sum + (ltp - stock.avg) * stock.qty;
  }, 0);

  return (
    <>
      <h3 className="title">Positions ({positions.length})</h3>

      {positions.length === 0 ? (
        <div className="orders">
          <div className="no-orders">
            <p>No open intraday or F&amp;O positions</p>
          </div>
        </div>
      ) : (
        <>
          <div className="order-table">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Instrument</th>
                  <th>Qty.</th>
                  <th>Avg.</th>
                  <th>LTP</th>
                  <th>P&amp;L</th>
                  <th>Chg.</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((stock, index) => {
                  const ltp = getLivePrice(stock.name, stock.price);
                  const pnl = (ltp - stock.avg) * stock.qty;
                  const isProfit = pnl >= 0.0;
                  const profClass = isProfit ? "profit" : "loss";
                  const dayClass = stock.isLoss ? "loss" : "profit";

                  return (
                    <tr key={stock._id || index}>
                      <td>{stock.product}</td>
                      <td><strong>{stock.name}</strong></td>
                      <td>{stock.qty}</td>
                      <td>{Number(stock.avg).toFixed(2)}</td>
                      <td>{Number(ltp).toFixed(2)}</td>
                      <td className={profClass}>{pnl.toFixed(2)}</td>
                      <td className={dayClass}>{stock.day || "+0.00%"}</td>
                      <td>
                        <button
                          type="button"
                          className="mini-btn mini-sell"
                          disabled={busyId === stock._id}
                          onClick={() => handleSquareOff(stock)}
                        >
                          {busyId === stock._id ? "Exiting..." : "Exit"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="row">
            <div className="col">
              <h5 className={totalPnl >= 0 ? "profit" : "loss"}>
                ₹{totalPnl.toFixed(2)}
              </h5>
              <p>Total Open P&amp;L</p>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Positions;
