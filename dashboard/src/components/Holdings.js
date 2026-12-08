import React, { useContext } from "react";
import GeneralContext from "./GeneralContext";
import { VerticalGraph } from "./VerticalGraph";

const Holdings = () => {
  const { holdings, getLivePrice, openBuyWindow } = useContext(GeneralContext);

  const enrichedHoldings = holdings.map((stock) => {
    const ltp = getLivePrice(stock.name, stock.price);
    const invested = stock.avg * stock.qty;
    const curValue = ltp * stock.qty;
    const pnl = curValue - invested;
    const netPct = invested > 0 ? (pnl / invested) * 100 : 0;
    return {
      ...stock,
      ltp,
      invested,
      curValue,
      pnl,
      netLabel: `${netPct >= 0 ? "+" : ""}${netPct.toFixed(2)}%`,
    };
  });

  const totalInvestment = enrichedHoldings.reduce((sum, s) => sum + s.invested, 0);
  const currentValue = enrichedHoldings.reduce((sum, s) => sum + s.curValue, 0);
  const totalPnl = currentValue - totalInvestment;
  const totalPnlPct = totalInvestment > 0 ? (totalPnl / totalInvestment) * 100 : 0;

  const labels = enrichedHoldings.map((s) => s.name);
  const data = {
    labels,
    datasets: [
      {
        label: "Invested (₹)",
        data: enrichedHoldings.map((s) => Number(s.invested.toFixed(2))),
        backgroundColor: "rgba(65, 132, 243, 0.55)",
      },
      {
        label: "Current Value (₹)",
        data: enrichedHoldings.map((s) => Number(s.curValue.toFixed(2))),
        backgroundColor: "rgba(76, 175, 80, 0.6)",
      },
    ],
  };

  return (
    <>
      <h3 className="title">Holdings ({enrichedHoldings.length})</h3>

      <div className="order-table">
        <table>
          <thead>
            <tr>
              <th>Instrument</th>
              <th>Qty.</th>
              <th>Avg. cost</th>
              <th>LTP</th>
              <th>Cur. val</th>
              <th>P&amp;L</th>
              <th>Net chg.</th>
              <th>Day chg.</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {enrichedHoldings.map((stock, index) => {
              const isProfit = stock.pnl >= 0;
              const profClass = isProfit ? "profit" : "loss";
              const dayClass = stock.isLoss ? "loss" : "profit";

              return (
                <tr key={stock._id || index}>
                  <td><strong>{stock.name}</strong></td>
                  <td>{stock.qty}</td>
                  <td>{Number(stock.avg).toFixed(2)}</td>
                  <td>{Number(stock.ltp).toFixed(2)}</td>
                  <td>{stock.curValue.toFixed(2)}</td>
                  <td className={profClass}>{stock.pnl.toFixed(2)}</td>
                  <td className={profClass}>{stock.netLabel}</td>
                  <td className={dayClass}>{stock.day || "+0.00%"}</td>
                  <td className="row-actions">
                    <button
                      type="button"
                      className="mini-btn mini-buy"
                      onClick={() => openBuyWindow(stock.name, "BUY", stock.ltp)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="mini-btn mini-sell"
                      onClick={() => openBuyWindow(stock.name, "SELL", stock.ltp)}
                    >
                      Sell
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
          <h5>
            {totalInvestment.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h5>
          <p>Total investment</p>
        </div>
        <div className="col">
          <h5>
            {currentValue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h5>
          <p>Current value</p>
        </div>
        <div className="col">
          <h5 className={totalPnl >= 0 ? "profit" : "loss"}>
            {totalPnl.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (
            {totalPnlPct >= 0 ? "+" : ""}
            {totalPnlPct.toFixed(2)}%)
          </h5>
          <p>P&amp;L</p>
        </div>
      </div>

      {enrichedHoldings.length > 0 && <VerticalGraph data={data} />}
    </>
  );
};

export default Holdings;
