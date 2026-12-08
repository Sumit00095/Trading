import React, { useContext } from "react";
import GeneralContext from "./GeneralContext";
import Menu from "./Menu";

const TopBar = () => {
  const { indices, isLiveMarket, toggleLiveMarket } = useContext(GeneralContext);

  return (
    <div className="topbar-container">
      <div className="indices-container">
        <div className="nifty">
          <p className="index">NIFTY 50</p>
          <p className={`index-points ${indices.nifty.isDown ? "down" : "up"}`}>
            {indices.nifty.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </p>
          <p className={`percent ${indices.nifty.isDown ? "down" : "up"}`}>
            {indices.nifty.pct}
          </p>
        </div>
        <div className="sensex">
          <p className="index">SENSEX</p>
          <p className={`index-points ${indices.sensex.isDown ? "down" : "up"}`}>
            {indices.sensex.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </p>
          <p className={`percent ${indices.sensex.isDown ? "down" : "up"}`}>
            {indices.sensex.pct}
          </p>
        </div>
        <button
          type="button"
          className={`live-pill ${isLiveMarket ? "live-on" : "live-off"}`}
          onClick={toggleLiveMarket}
          title="Toggle live simulated market feed"
        >
          <span className="live-dot" />
          {isLiveMarket ? "LIVE" : "PAUSED"}
        </button>
      </div>

      <Menu />
    </div>
  );
};

export default TopBar;
