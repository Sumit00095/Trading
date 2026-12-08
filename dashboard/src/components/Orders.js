import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import GeneralContext from "./GeneralContext";

const Orders = () => {
  const { orders, refreshPortfolio, showToast, openBuyWindow } =
    useContext(GeneralContext);
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState(null);

  const filtered = orders.filter((o) => {
    const matchesStatus = filter === "ALL" || o.status === filter;
    const matchesQuery = o.name.toLowerCase().includes(query.trim().toLowerCase());
    return matchesStatus && matchesQuery;
  });

  const handleAction = async (id, action) => {
    try {
      setBusyId(id);
      const res = await api.post(`/orders/${id}/${action}`);
      await refreshPortfolio();
      showToast(res.data?.message || `Order ${action}ed`, "success");
    } catch (err) {
      showToast(err.response?.data?.message || `Failed to ${action} order`, "error");
    } finally {
      setBusyId(null);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="orders">
        <div className="no-orders">
          <p>You haven't placed any orders today</p>
          <Link to="/" className="btn">
            Get started
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="orders-header">
        <h3 className="title">Orders ({orders.length})</h3>
        <div className="orders-controls">
          <input
            type="text"
            placeholder="Filter symbol..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="orders-search"
          />
          {["ALL", "EXECUTED", "OPEN", "CANCELLED"].map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-chip ${filter === status ? "active" : ""}`}
              onClick={() => setFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="order-table">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Type</th>
              <th>Instrument</th>
              <th>Product</th>
              <th>Qty.</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order._id}>
                <td>
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Now"}
                </td>
                <td>
                  <span
                    className={`mode-pill ${
                      order.mode === "BUY" ? "mode-buy" : "mode-sell"
                    }`}
                  >
                    {order.mode}
                  </span>
                </td>
                <td>
                  <strong>{order.name}</strong>
                </td>
                <td>
                  {order.product || "CNC"} • {order.orderType || "MARKET"}
                </td>
                <td>{order.qty}</td>
                <td>₹{Number(order.price).toFixed(2)}</td>
                <td>
                  <span
                    className={`status-pill status-${(order.status || "EXECUTED").toLowerCase()}`}
                  >
                    {order.status || "EXECUTED"}
                  </span>
                </td>
                <td className="row-actions">
                  {order.status === "OPEN" ? (
                    <>
                      <button
                        type="button"
                        className="mini-btn mini-buy"
                        disabled={busyId === order._id}
                        onClick={() => handleAction(order._id, "execute")}
                      >
                        Execute
                      </button>
                      <button
                        type="button"
                        className="mini-btn mini-sell"
                        disabled={busyId === order._id}
                        onClick={() => handleAction(order._id, "cancel")}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="mini-btn mini-neutral"
                      onClick={() => openBuyWindow(order.name, order.mode, order.price)}
                    >
                      Repeat
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default Orders;
