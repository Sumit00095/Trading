import React, { useMemo, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

const RANGE_POINTS = {
  "1D": ["09:15", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "15:30"],
  "1W": ["Mon", "Tue", "Wed", "Thu", "Fri"],
  "1M": ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
  "1Y": ["Q1", "Q2", "Q3", "Q4"],
};

const StockChartModal = ({ stock, onClose, onTrade }) => {
  const [range, setRange] = useState("1D");

  const { labels, series, high, low, open } = useMemo(() => {
    const pts = RANGE_POINTS[range];
    const seed = stock.name
      .split("")
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const scale = range === "1D" ? 0.015 : range === "1W" ? 0.04 : range === "1M" ? 0.09 : 0.22;

    const vals = pts.map((_, idx) => {
      if (idx === pts.length - 1) return stock.price;
      const wave = Math.sin(seed + idx * 1.3 + range.length) * scale;
      return Number((stock.price * (1 - scale * 0.3 + wave)).toFixed(2));
    });

    return {
      labels: pts,
      series: vals,
      high: Math.max(...vals),
      low: Math.min(...vals),
      open: vals[0],
    };
  }, [stock.name, stock.price, range]);

  const isUp = !stock.isDown;
  const chartData = {
    labels,
    datasets: [
      {
        label: `${stock.name} (₹)`,
        data: series,
        borderColor: isUp ? "#26a69a" : "#ef5350",
        backgroundColor: isUp ? "rgba(38, 166, 154, 0.12)" : "rgba(239, 83, 80, 0.12)",
        fill: true,
        tension: 0.35,
        pointRadius: 3,
      },
    ],
  };

  return (
    <div className="order-modal-backdrop" onClick={onClose}>
      <div className="chart-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="chart-modal-header">
          <div>
            <h3>{stock.name}</h3>
            <p className={isUp ? "up" : "down"}>
              ₹{stock.price.toFixed(2)} ({stock.percent})
            </p>
          </div>
          <div className="range-pills">
            {Object.keys(RANGE_POINTS).map((r) => (
              <button
                key={r}
                type="button"
                className={range === r ? "active" : ""}
                onClick={() => setRange(r)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="chart-ohlc">
          <div><span>Open</span><strong>₹{open.toFixed(2)}</strong></div>
          <div><span>High</span><strong>₹{high.toFixed(2)}</strong></div>
          <div><span>Low</span><strong>₹{low.toFixed(2)}</strong></div>
          <div><span>LTP</span><strong>₹{stock.price.toFixed(2)}</strong></div>
        </div>

        <div style={{ height: 240 }}>
          <Line
            data={chartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
            }}
          />
        </div>

        <div className="chart-modal-footer">
          <button type="button" className="btn btn-blue" onClick={() => onTrade("BUY")}>
            Buy {stock.name}
          </button>
          <button type="button" className="btn btn-orange" onClick={() => onTrade("SELL")}>
            Sell {stock.name}
          </button>
          <button type="button" className="btn btn-grey" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default StockChartModal;
