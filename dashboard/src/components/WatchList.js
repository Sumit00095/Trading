import React, { useContext, useState } from "react";
import { Tooltip, Grow } from "@mui/material";
import {
  AddOutlined,
  BarChartOutlined,
  DeleteOutlineOutlined,
  KeyboardArrowDown,
  KeyboardArrowUp,
} from "@mui/icons-material";

import GeneralContext from "./GeneralContext";
import { DoughnutChart } from "./DoughnoutChart";

const WatchList = () => {
  const { watchlist, addWatchlistStock } = useContext(GeneralContext);
  const [searchQuery, setSearchQuery] = useState("");
  const [newSymbol, setNewSymbol] = useState("");
  const [showAddBox, setShowAddBox] = useState(false);

  const filteredWatchlist = watchlist.filter((stock) =>
    stock.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const labels = filteredWatchlist.map((subArray) => subArray.name);
  const data = {
    labels,
    datasets: [
      {
        label: "Price",
        data: filteredWatchlist.map((stock) => stock.price),
        backgroundColor: [
          "rgba(255, 99, 132, 0.5)",
          "rgba(54, 162, 235, 0.5)",
          "rgba(255, 206, 86, 0.5)",
          "rgba(75, 192, 192, 0.5)",
          "rgba(153, 102, 255, 0.5)",
          "rgba(255, 159, 64, 0.5)",
        ],
        borderColor: [
          "rgba(255, 99, 132, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
          "rgba(255, 159, 64, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newSymbol.trim()) return;
    addWatchlistStock(newSymbol);
    setNewSymbol("");
    setShowAddBox(false);
  };

  return (
    <div className="watchlist-container">
      <div className="search-container">
        <input
          type="text"
          name="search"
          id="search"
          placeholder="Search eg: infy, tcs, reliance..."
          className="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <span className="counts">{watchlist.length} / 50</span>
        <button
          type="button"
          className="add-stock-toggle"
          title="Add stock to watchlist"
          onClick={() => setShowAddBox((v) => !v)}
        >
          <AddOutlined fontSize="small" />
        </button>
      </div>

      {showAddBox && (
        <form className="add-stock-bar" onSubmit={handleAddSubmit}>
          <input
            type="text"
            placeholder="Symbol e.g. ZOMATO, TATASTEEL"
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
          />
          <button type="submit">Add</button>
        </form>
      )}

      <ul className="list">
        {filteredWatchlist.length === 0 ? (
          <li className="empty-watchlist">No matching stocks found</li>
        ) : (
          filteredWatchlist.map((stock) => (
            <WatchListItem stock={stock} key={stock.name} />
          ))
        )}
      </ul>

      {filteredWatchlist.length > 0 && <DoughnutChart data={data} />}
    </div>
  );
};

export default WatchList;

const WatchListItem = ({ stock }) => {
  const [showWatchlistActions, setShowWatchlistActions] = useState(false);

  return (
    <li
      onMouseEnter={() => setShowWatchlistActions(true)}
      onMouseLeave={() => setShowWatchlistActions(false)}
    >
      <div className="item">
        <p className={stock.isDown ? "down" : "up"}>{stock.name}</p>
        <div className="itemInfo">
          <span className="percent">{stock.percent}</span>
          {stock.isDown ? (
            <KeyboardArrowDown className="down" />
          ) : (
            <KeyboardArrowUp className="up" />
          )}
          <span className="price">{stock.price.toFixed(2)}</span>
        </div>
      </div>
      {showWatchlistActions && <WatchListActions stock={stock} />}
    </li>
  );
};

const WatchListActions = ({ stock }) => {
  const generalContext = useContext(GeneralContext);

  return (
    <span className="actions">
      <span>
        <Tooltip title="Buy (B)" placement="top" arrow TransitionComponent={Grow}>
          <button
            type="button"
            className="buy"
            onClick={() => generalContext.openBuyWindow(stock.name, "BUY", stock.price)}
          >
            Buy
          </button>
        </Tooltip>
        <Tooltip title="Sell (S)" placement="top" arrow TransitionComponent={Grow}>
          <button
            type="button"
            className="sell"
            onClick={() => generalContext.openBuyWindow(stock.name, "SELL", stock.price)}
          >
            Sell
          </button>
        </Tooltip>
        <Tooltip title="Analytics & Chart" placement="top" arrow TransitionComponent={Grow}>
          <button
            type="button"
            className="action"
            onClick={() => generalContext.openChartModal(stock)}
          >
            <BarChartOutlined className="icon" />
          </button>
        </Tooltip>
        <Tooltip title="Remove" placement="top" arrow TransitionComponent={Grow}>
          <button
            type="button"
            className="action"
            onClick={() => generalContext.removeWatchlistStock(stock.name)}
          >
            <DeleteOutlineOutlined className="icon" />
          </button>
        </Tooltip>
      </span>
    </span>
  );
};
