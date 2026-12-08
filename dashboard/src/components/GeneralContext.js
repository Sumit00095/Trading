import React, { useCallback, useEffect, useState } from "react";
import api from "../api";
import { watchlist as initialWatchlist } from "../data/data";
import BuyActionWindow from "./BuyActionWindow";
import StockChartModal from "./StockChartModal";

const GeneralContext = React.createContext({
  openBuyWindow: (_uid, _mode, _price) => {},
  closeBuyWindow: () => {},
  openChartModal: (_stock) => {},
  closeChartModal: () => {},
  watchlist: [],
  indices: { nifty: { price: 24185.4, change: 142.3, pct: "+0.59%" }, sensex: { price: 79842.15, change: 468.2, pct: "+0.59%" } },
  isLiveMarket: true,
  toggleLiveMarket: () => {},
  holdings: [],
  positions: [],
  orders: [],
  funds: { availableMargin: 100000, usedMargin: 0, openingBalance: 100000, payin: 100000 },
  user: null,
  refreshPortfolio: async () => {},
  addWatchlistStock: (_symbol) => {},
  removeWatchlistStock: (_symbol) => {},
  showToast: (_msg, _type) => {},
});

const EXTRA_STOCKS = {
  ZOMATO: 264.5,
  TATASTEEL: 152.3,
  BAJFINANCE: 7120.0,
  ICICIBANK: 1285.4,
  ADANIENT: 2490.75,
  SUNPHARMA: 1812.6,
  BHARTIARTL: 541.15,
  HDFCBANK: 1522.35,
  SBIN: 430.2,
  ITC: 207.9,
  TATAPOWER: 124.15,
};

export const GeneralContextProvider = (props) => {
  const [isBuyWindowOpen, setIsBuyWindowOpen] = useState(false);
  const [selectedStockUID, setSelectedStockUID] = useState("");
  const [orderMode, setOrderMode] = useState("BUY");
  const [selectedStockPrice, setSelectedStockPrice] = useState(0);
  const [chartStock, setChartStock] = useState(null);

  const [watchlist, setWatchlist] = useState(initialWatchlist);
  const [isLiveMarket, setIsLiveMarket] = useState(true);
  const [indices, setIndices] = useState({
    nifty: { price: 24185.4, change: 142.3, pct: "+0.59%", isDown: false },
    sensex: { price: 79842.15, change: 468.2, pct: "+0.59%", isDown: false },
  });

  const [holdings, setHoldings] = useState([]);
  const [positions, setPositions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [funds, setFunds] = useState({
    availableMargin: 100000,
    usedMargin: 0,
    openingBalance: 100000,
    payin: 100000,
  });
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem("user");
      return raw ? JSON.parse(raw) : null;
    } catch (_e) {
      return null;
    }
  });
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const refreshPortfolio = useCallback(async () => {
    try {
      const [hRes, pRes, oRes, fRes] = await Promise.all([
        api.get("/allHoldings"),
        api.get("/allPositions"),
        api.get("/allOrders"),
        api.get("/funds"),
      ]);
      setHoldings(hRes.data || []);
      setPositions(pRes.data || []);
      setOrders(oRes.data || []);
      if (fRes.data?.funds) setFunds(fRes.data.funds);

      if (localStorage.getItem("token")) {
        api
          .get("/me")
          .then((meRes) => {
            if (meRes.data?.user) {
              setUser(meRes.data.user);
              localStorage.setItem("user", JSON.stringify(meRes.data.user));
            }
          })
          .catch(() => {});
      }
    } catch (err) {
      console.error("Failed to fetch portfolio:", err);
    }
  }, []);

  useEffect(() => {
    refreshPortfolio();
  }, [refreshPortfolio]);

  // Live simulated market tick every 2.5s
  useEffect(() => {
    if (!isLiveMarket) return undefined;
    const interval = setInterval(() => {
      setWatchlist((prev) =>
        prev.map((stock) => {
          const drift = (Math.random() - 0.49) * 0.008;
          const nextPrice = Math.max(1, Number((stock.price * (1 + drift)).toFixed(2)));
          const basePct = parseFloat(String(stock.percent).replace("%", "")) || 0;
          const nextPct = Number((basePct + drift * 100).toFixed(2));
          return {
            ...stock,
            price: nextPrice,
            percent: `${nextPct >= 0 ? "+" : ""}${nextPct}%`,
            isDown: nextPct < 0,
          };
        })
      );

      setIndices((prev) => {
        const tick = (item) => {
          const drift = (Math.random() - 0.49) * 0.0025;
          const nextPrice = Number((item.price * (1 + drift)).toFixed(2));
          const nextChange = Number((item.change + item.price * drift).toFixed(2));
          const pctVal = Number(((nextChange / (nextPrice - nextChange)) * 100).toFixed(2));
          return {
            price: nextPrice,
            change: nextChange,
            pct: `${pctVal >= 0 ? "+" : ""}${pctVal}%`,
            isDown: pctVal < 0,
          };
        };
        return { nifty: tick(prev.nifty), sensex: tick(prev.sensex) };
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [isLiveMarket]);

  const getLivePrice = useCallback(
    (uid, fallback = 100) => {
      const w = watchlist.find((s) => s.name === uid);
      if (w) return w.price;
      const h = holdings.find((s) => s.name === uid);
      if (h) return h.price;
      const p = positions.find((s) => s.name === uid);
      if (p) return p.price;
      return fallback;
    },
    [watchlist, holdings, positions]
  );

  const handleOpenBuyWindow = (uid, mode = "BUY", price) => {
    setSelectedStockUID(uid);
    setOrderMode(mode);
    setSelectedStockPrice(price ?? getLivePrice(uid, 100));
    setIsBuyWindowOpen(true);
  };

  const handleCloseBuyWindow = () => {
    setIsBuyWindowOpen(false);
    setSelectedStockUID("");
  };

  const addWatchlistStock = (rawSymbol) => {
    const symbol = String(rawSymbol || "").trim().toUpperCase();
    if (!symbol) return;
    if (watchlist.some((s) => s.name === symbol)) {
      showToast(`${symbol} is already in your watchlist`, "info");
      return;
    }
    const basePrice =
      EXTRA_STOCKS[symbol] || Number((150 + Math.random() * 1800).toFixed(2));
    const pct = Number(((Math.random() - 0.45) * 3).toFixed(2));
    setWatchlist((prev) => [
      {
        name: symbol,
        price: basePrice,
        percent: `${pct >= 0 ? "+" : ""}${pct}%`,
        isDown: pct < 0,
      },
      ...prev,
    ]);
    showToast(`Added ${symbol} to watchlist`, "success");
  };

  const removeWatchlistStock = (symbol) => {
    setWatchlist((prev) => prev.filter((s) => s.name !== symbol));
    showToast(`Removed ${symbol} from watchlist`, "info");
  };

  return (
    <GeneralContext.Provider
      value={{
        openBuyWindow: handleOpenBuyWindow,
        closeBuyWindow: handleCloseBuyWindow,
        openChartModal: (stock) => setChartStock(stock),
        closeChartModal: () => setChartStock(null),
        watchlist,
        indices,
        isLiveMarket,
        toggleLiveMarket: () => setIsLiveMarket((v) => !v),
        holdings,
        positions,
        orders,
        funds,
        user,
        refreshPortfolio,
        addWatchlistStock,
        removeWatchlistStock,
        showToast,
        getLivePrice,
      }}
    >
      {props.children}
      {isBuyWindowOpen && (
        <BuyActionWindow
          uid={selectedStockUID}
          initialMode={orderMode}
          initialPrice={selectedStockPrice}
        />
      )}
      {chartStock && (
        <StockChartModal
          stock={chartStock}
          onClose={() => setChartStock(null)}
          onTrade={(mode) => {
            setChartStock(null);
            handleOpenBuyWindow(chartStock.name, mode, chartStock.price);
          }}
        />
      )}
      {toast && (
        <div className={`toast-banner toast-${toast.type}`}>
          <span>{toast.message}</span>
        </div>
      )}
    </GeneralContext.Provider>
  );
};

export default GeneralContext;
