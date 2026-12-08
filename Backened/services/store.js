const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const { UserModel } = require("../model/UserModel");
const { HoldingsModel } = require("../model/HoldingsModel");
const { PositionsModel } = require("../model/PositionsModel");
const { OrdersModel } = require("../model/OrdersModel");

const DATA_DIR = path.join(__dirname, "..", "data");
const LOCAL_DB_PATH = path.join(DATA_DIR, "local-db.json");

const INITIAL_HOLDINGS = [
  { name: "BHARTIARTL", qty: 2, avg: 538.05, price: 541.15, net: "+0.58%", day: "+2.99%", isLoss: false },
  { name: "HDFCBANK", qty: 2, avg: 1383.4, price: 1522.35, net: "+10.04%", day: "+0.11%", isLoss: false },
  { name: "HINDUNILVR", qty: 1, avg: 2335.85, price: 2417.4, net: "+3.49%", day: "+0.21%", isLoss: false },
  { name: "INFY", qty: 1, avg: 1350.5, price: 1555.45, net: "+15.18%", day: "-1.60%", isLoss: true },
  { name: "ITC", qty: 5, avg: 202.0, price: 207.9, net: "+2.92%", day: "+0.80%", isLoss: false },
  { name: "KPITTECH", qty: 5, avg: 250.3, price: 266.45, net: "+6.45%", day: "+3.54%", isLoss: false },
  { name: "M&M", qty: 2, avg: 809.9, price: 779.8, net: "-3.72%", day: "-0.01%", isLoss: true },
  { name: "RELIANCE", qty: 1, avg: 2193.7, price: 2112.4, net: "-3.71%", day: "+1.44%", isLoss: false },
  { name: "SBIN", qty: 4, avg: 324.35, price: 430.2, net: "+32.63%", day: "-0.34%", isLoss: true },
  { name: "SGBMAY29", qty: 2, avg: 4727.0, price: 4719.0, net: "-0.17%", day: "+0.15%", isLoss: false },
  { name: "TATAPOWER", qty: 5, avg: 104.2, price: 124.15, net: "+19.15%", day: "-0.24%", isLoss: true },
  { name: "TCS", qty: 1, avg: 3041.7, price: 3194.8, net: "+5.03%", day: "-0.25%", isLoss: true },
  { name: "WIPRO", qty: 4, avg: 489.3, price: 577.75, net: "+18.08%", day: "+0.32%", isLoss: false },
];

const INITIAL_POSITIONS = [
  { product: "CNC", name: "EVEREADY", qty: 2, avg: 316.27, price: 312.35, net: "+0.58%", day: "-1.24%", isLoss: true },
  { product: "CNC", name: "JUBLFOOD", qty: 1, avg: 3124.75, price: 3082.65, net: "+10.04%", day: "-1.35%", isLoss: true },
];

const DEFAULT_FUNDS = {
  availableMargin: 100000,
  usedMargin: 0,
  openingBalance: 100000,
  payin: 100000,
};

function isMongoReady() {
  return mongoose.connection.readyState === 1;
}

function genId() {
  return crypto.randomBytes(12).toString("hex");
}

function loadLocalDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const initial = {
      users: [],
      holdings: [],
      positions: [],
      orders: [],
      tickets: [],
      defaultFunds: { ...DEFAULT_FUNDS },
    };
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  const parsed = JSON.parse(fs.readFileSync(LOCAL_DB_PATH, "utf8"));
  return {
    users: parsed.users || [],
    holdings: parsed.holdings || [],
    positions: parsed.positions || [],
    orders: parsed.orders || [],
    tickets: parsed.tickets || [],
    defaultFunds: parsed.defaultFunds || { ...DEFAULT_FUNDS },
  };
}

function saveLocalDb(db) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(db, null, 2));
}

function formatPct(avg, price) {
  if (!avg) return "+0.00%";
  const pct = ((price - avg) / avg) * 100;
  return `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`;
}

async function ensurePortfolioSeeded(userId = "default") {
  if (isMongoReady()) {
    const count = await HoldingsModel.countDocuments({ userId });
    if (count === 0) {
      await HoldingsModel.insertMany(
        INITIAL_HOLDINGS.map((h) => ({ ...h, userId }))
      );
    }
    const posCount = await PositionsModel.countDocuments({ userId });
    if (posCount === 0) {
      await PositionsModel.insertMany(
        INITIAL_POSITIONS.map((p) => ({ ...p, userId }))
      );
    }
    return;
  }

  const db = loadLocalDb();
  let changed = false;
  if (!db.holdings.some((h) => h.userId === userId)) {
    db.holdings.push(
      ...INITIAL_HOLDINGS.map((h) => ({ _id: genId(), ...h, userId }))
    );
    changed = true;
  }
  if (!db.positions.some((p) => p.userId === userId)) {
    db.positions.push(
      ...INITIAL_POSITIONS.map((p) => ({ _id: genId(), ...p, userId }))
    );
    changed = true;
  }
  if (changed) saveLocalDb(db);
}

async function ensureDemoUser() {
  const demoEmail = "demo@zerodha.local";
  let user = await findUserByEmail(demoEmail);
  if (!user) {
    const hashedPassword = await bcrypt.hash("demo1234", 10);
    user = await createUser({
      name: "Demo Trader",
      email: demoEmail,
      password: hashedPassword,
    });
  }
  const id = String(user._id);
  await ensurePortfolioSeeded(id);
  return user;
}

async function findUserByEmail(email) {
  const normalized = String(email).toLowerCase().trim();
  if (isMongoReady()) {
    return UserModel.findOne({ email: normalized });
  }
  const db = loadLocalDb();
  return db.users.find((u) => u.email === normalized) || null;
}

async function findUserById(id) {
  if (isMongoReady()) {
    return UserModel.findById(id);
  }
  const db = loadLocalDb();
  return db.users.find((u) => String(u._id) === String(id)) || null;
}

async function createUser({ name, email, password }) {
  const normalized = String(email).toLowerCase().trim();
  if (isMongoReady()) {
    const user = new UserModel({
      name: name.trim(),
      email: normalized,
      password,
      funds: { ...DEFAULT_FUNDS },
    });
    await user.save();
    await ensurePortfolioSeeded(String(user._id));
    return user;
  }

  const db = loadLocalDb();
  const user = {
    _id: genId(),
    name: name.trim(),
    email: normalized,
    password,
    funds: { ...DEFAULT_FUNDS },
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  saveLocalDb(db);
  await ensurePortfolioSeeded(String(user._id));
  return user;
}

async function getFunds(userId = "default") {
  if (userId === "default") {
    if (isMongoReady()) {
      return { ...DEFAULT_FUNDS };
    }
    return { ...loadLocalDb().defaultFunds };
  }
  const user = await findUserById(userId);
  if (!user || !user.funds) return { ...DEFAULT_FUNDS };
  return {
    availableMargin: Number(user.funds.availableMargin ?? DEFAULT_FUNDS.availableMargin),
    usedMargin: Number(user.funds.usedMargin ?? 0),
    openingBalance: Number(user.funds.openingBalance ?? DEFAULT_FUNDS.openingBalance),
    payin: Number(user.funds.payin ?? DEFAULT_FUNDS.payin),
  };
}

async function updateFunds(userId, updater) {
  if (userId === "default") {
    if (!isMongoReady()) {
      const db = loadLocalDb();
      db.defaultFunds = updater({ ...db.defaultFunds });
      saveLocalDb(db);
      return db.defaultFunds;
    }
    return updater({ ...DEFAULT_FUNDS });
  }

  if (isMongoReady()) {
    const user = await UserModel.findById(userId);
    if (!user) throw new Error("User not found");
    user.funds = updater(user.funds ? user.funds.toObject() : { ...DEFAULT_FUNDS });
    await user.save();
    return user.funds;
  }

  const db = loadLocalDb();
  const idx = db.users.findIndex((u) => String(u._id) === String(userId));
  if (idx === -1) throw new Error("User not found");
  db.users[idx].funds = updater(db.users[idx].funds || { ...DEFAULT_FUNDS });
  saveLocalDb(db);
  return db.users[idx].funds;
}

async function getHoldings(userId = "default") {
  await ensurePortfolioSeeded(userId);
  if (isMongoReady()) {
    return HoldingsModel.find({ userId }).lean();
  }
  return loadLocalDb().holdings.filter((h) => h.userId === userId);
}

async function getPositions(userId = "default") {
  await ensurePortfolioSeeded(userId);
  if (isMongoReady()) {
    return PositionsModel.find({ userId }).lean();
  }
  return loadLocalDb().positions.filter((p) => p.userId === userId);
}

async function getOrders(userId = "default") {
  if (isMongoReady()) {
    return OrdersModel.find({ userId }).sort({ createdAt: -1 }).lean();
  }
  return loadLocalDb()
    .orders.filter((o) => o.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function executeTradeEffects({ userId, name, qty, price, mode, product }) {
  const orderValue = Number((qty * price).toFixed(2));

  if (mode === "BUY") {
    const currentFunds = await getFunds(userId);
    if (currentFunds.availableMargin < orderValue) {
      const err = new Error(
        `Insufficient margin. Required ₹${orderValue.toFixed(2)}, Available ₹${currentFunds.availableMargin.toFixed(2)}`
      );
      err.statusCode = 400;
      throw err;
    }

    await updateFunds(userId, (f) => ({
      ...f,
      availableMargin: Number((f.availableMargin - orderValue).toFixed(2)),
      usedMargin: Number((f.usedMargin + orderValue).toFixed(2)),
    }));

    if (product === "CNC") {
      if (isMongoReady()) {
        const existing = await HoldingsModel.findOne({ userId, name });
        if (existing) {
          const totalQty = existing.qty + qty;
          const newAvg = Number(
            ((existing.avg * existing.qty + price * qty) / totalQty).toFixed(2)
          );
          existing.qty = totalQty;
          existing.avg = newAvg;
          existing.price = price;
          existing.net = formatPct(newAvg, price);
          existing.isLoss = price < newAvg;
          await existing.save();
        } else {
          await HoldingsModel.create({
            userId,
            name,
            qty,
            avg: price,
            price,
            net: "+0.00%",
            day: "+0.00%",
            isLoss: false,
          });
        }
      } else {
        const db = loadLocalDb();
        const existing = db.holdings.find((h) => h.userId === userId && h.name === name);
        if (existing) {
          const totalQty = existing.qty + qty;
          const newAvg = Number(
            ((existing.avg * existing.qty + price * qty) / totalQty).toFixed(2)
          );
          existing.qty = totalQty;
          existing.avg = newAvg;
          existing.price = price;
          existing.net = formatPct(newAvg, price);
          existing.isLoss = price < newAvg;
        } else {
          db.holdings.push({
            _id: genId(),
            userId,
            name,
            qty,
            avg: price,
            price,
            net: "+0.00%",
            day: "+0.00%",
            isLoss: false,
          });
        }
        saveLocalDb(db);
      }
    } else {
      // MIS -> Positions
      if (isMongoReady()) {
        const existing = await PositionsModel.findOne({ userId, name, product });
        if (existing) {
          const totalQty = existing.qty + qty;
          const newAvg = Number(
            ((existing.avg * existing.qty + price * qty) / totalQty).toFixed(2)
          );
          existing.qty = totalQty;
          existing.avg = newAvg;
          existing.price = price;
          existing.net = formatPct(newAvg, price);
          existing.isLoss = price < newAvg;
          await existing.save();
        } else {
          await PositionsModel.create({
            userId,
            product,
            name,
            qty,
            avg: price,
            price,
            net: "+0.00%",
            day: "+0.00%",
            isLoss: false,
          });
        }
      } else {
        const db = loadLocalDb();
        const existing = db.positions.find(
          (p) => p.userId === userId && p.name === name && p.product === product
        );
        if (existing) {
          const totalQty = existing.qty + qty;
          const newAvg = Number(
            ((existing.avg * existing.qty + price * qty) / totalQty).toFixed(2)
          );
          existing.qty = totalQty;
          existing.avg = newAvg;
          existing.price = price;
          existing.net = formatPct(newAvg, price);
          existing.isLoss = price < newAvg;
        } else {
          db.positions.push({
            _id: genId(),
            userId,
            product,
            name,
            qty,
            avg: price,
            price,
            net: "+0.00%",
            day: "+0.00%",
            isLoss: false,
          });
        }
        saveLocalDb(db);
      }
    }
  } else if (mode === "SELL") {
    if (product === "CNC") {
      if (isMongoReady()) {
        const existing = await HoldingsModel.findOne({ userId, name });
        if (!existing || existing.qty < qty) {
          const err = new Error(
            `Insufficient ${name} holdings to sell. Available: ${existing ? existing.qty : 0}`
          );
          err.statusCode = 400;
          throw err;
        }
        if (existing.qty === qty) {
          await HoldingsModel.deleteOne({ _id: existing._id });
        } else {
          existing.qty -= qty;
          existing.price = price;
          existing.net = formatPct(existing.avg, price);
          await existing.save();
        }
      } else {
        const db = loadLocalDb();
        const idx = db.holdings.findIndex((h) => h.userId === userId && h.name === name);
        if (idx === -1 || db.holdings[idx].qty < qty) {
          const err = new Error(
            `Insufficient ${name} holdings to sell. Available: ${idx !== -1 ? db.holdings[idx].qty : 0}`
          );
          err.statusCode = 400;
          throw err;
        }
        if (db.holdings[idx].qty === qty) {
          db.holdings.splice(idx, 1);
        } else {
          db.holdings[idx].qty -= qty;
          db.holdings[idx].price = price;
          db.holdings[idx].net = formatPct(db.holdings[idx].avg, price);
        }
        saveLocalDb(db);
      }
    } else {
      // MIS sell: close existing position or open short position
      if (isMongoReady()) {
        const existing = await PositionsModel.findOne({ userId, name, product });
        if (existing) {
          if (existing.qty <= qty) {
            await PositionsModel.deleteOne({ _id: existing._id });
          } else {
            existing.qty -= qty;
            existing.price = price;
            await existing.save();
          }
        } else {
          await PositionsModel.create({
            userId,
            product,
            name,
            qty: -qty,
            avg: price,
            price,
            net: "+0.00%",
            day: "+0.00%",
            isLoss: false,
          });
        }
      } else {
        const db = loadLocalDb();
        const idx = db.positions.findIndex(
          (p) => p.userId === userId && p.name === name && p.product === product
        );
        if (idx !== -1) {
          if (db.positions[idx].qty <= qty) {
            db.positions.splice(idx, 1);
          } else {
            db.positions[idx].qty -= qty;
            db.positions[idx].price = price;
          }
        } else {
          db.positions.push({
            _id: genId(),
            userId,
            product,
            name,
            qty: -qty,
            avg: price,
            price,
            net: "+0.00%",
            day: "+0.00%",
            isLoss: false,
          });
        }
        saveLocalDb(db);
      }
    }

    await updateFunds(userId, (f) => ({
      ...f,
      availableMargin: Number((f.availableMargin + orderValue).toFixed(2)),
      usedMargin: Math.max(0, Number((f.usedMargin - orderValue).toFixed(2))),
    }));
  }
}

async function createOrder(userId = "default", payload) {
  const name = String(payload.name || "").trim().toUpperCase();
  const qty = Number(payload.qty);
  const price = Number(payload.price);
  const mode = String(payload.mode || "BUY").toUpperCase();
  const product = String(payload.product || "CNC").toUpperCase();
  const orderType = String(payload.orderType || "MARKET").toUpperCase();
  const marketPrice = payload.marketPrice !== undefined ? Number(payload.marketPrice) : price;

  if (!name || !Number.isFinite(qty) || qty <= 0 || !Number.isFinite(price) || price <= 0) {
    const err = new Error("Valid instrument name, quantity (> 0), and price (> 0) are required.");
    err.statusCode = 400;
    throw err;
  }
  if (!["BUY", "SELL"].includes(mode)) {
    const err = new Error("Order mode must be BUY or SELL.");
    err.statusCode = 400;
    throw err;
  }

  let status = "EXECUTED";
  if (
    orderType === "LIMIT" &&
    ((mode === "BUY" && price < marketPrice) || (mode === "SELL" && price > marketPrice))
  ) {
    status = "OPEN";
  }

  if (status === "EXECUTED") {
    await executeTradeEffects({ userId, name, qty, price, mode, product });
  } else if (mode === "BUY") {
    const reserve = Number((qty * price).toFixed(2));
    const currentFunds = await getFunds(userId);
    if (currentFunds.availableMargin < reserve) {
      const err = new Error(
        `Insufficient margin for limit order. Required ₹${reserve.toFixed(2)}`
      );
      err.statusCode = 400;
      throw err;
    }
    await updateFunds(userId, (f) => ({
      ...f,
      availableMargin: Number((f.availableMargin - reserve).toFixed(2)),
      usedMargin: Number((f.usedMargin + reserve).toFixed(2)),
    }));
  }

  let order;
  if (isMongoReady()) {
    order = await OrdersModel.create({
      userId,
      name,
      qty,
      price,
      mode,
      product,
      orderType,
      status,
    });
  } else {
    const db = loadLocalDb();
    order = {
      _id: genId(),
      userId,
      name,
      qty,
      price,
      mode,
      product,
      orderType,
      status,
      createdAt: new Date().toISOString(),
    };
    db.orders.push(order);
    saveLocalDb(db);
  }

  const [funds, holdings, positions] = await Promise.all([
    getFunds(userId),
    getHoldings(userId),
    getPositions(userId),
  ]);

  return { order, funds, holdings, positions };
}

async function cancelOrder(userId = "default", orderId) {
  let order;
  if (isMongoReady()) {
    order = await OrdersModel.findOne({ _id: orderId, userId });
    if (!order) {
      const err = new Error("Order not found");
      err.statusCode = 404;
      throw err;
    }
    if (order.status !== "OPEN") {
      const err = new Error("Only OPEN orders can be cancelled");
      err.statusCode = 400;
      throw err;
    }
    order.status = "CANCELLED";
    await order.save();
  } else {
    const db = loadLocalDb();
    order = db.orders.find((o) => String(o._id) === String(orderId) && o.userId === userId);
    if (!order) {
      const err = new Error("Order not found");
      err.statusCode = 404;
      throw err;
    }
    if (order.status !== "OPEN") {
      const err = new Error("Only OPEN orders can be cancelled");
      err.statusCode = 400;
      throw err;
    }
    order.status = "CANCELLED";
    saveLocalDb(db);
  }

  if (order.mode === "BUY") {
    const refund = Number((order.qty * order.price).toFixed(2));
    await updateFunds(userId, (f) => ({
      ...f,
      availableMargin: Number((f.availableMargin + refund).toFixed(2)),
      usedMargin: Math.max(0, Number((f.usedMargin - refund).toFixed(2))),
    }));
  }

  return order;
}

async function executeOpenOrder(userId = "default", orderId) {
  let order;
  if (isMongoReady()) {
    order = await OrdersModel.findOne({ _id: orderId, userId });
    if (!order || order.status !== "OPEN") {
      const err = new Error("Open order not found");
      err.statusCode = 404;
      throw err;
    }
    // Refund reserved buy margin first so executeTradeEffects can validate & apply cleanly
    if (order.mode === "BUY") {
      const reserve = Number((order.qty * order.price).toFixed(2));
      await updateFunds(userId, (f) => ({
        ...f,
        availableMargin: Number((f.availableMargin + reserve).toFixed(2)),
        usedMargin: Math.max(0, Number((f.usedMargin - reserve).toFixed(2))),
      }));
    }
    await executeTradeEffects({
      userId,
      name: order.name,
      qty: order.qty,
      price: order.price,
      mode: order.mode,
      product: order.product,
    });
    order.status = "EXECUTED";
    await order.save();
    return order;
  }

  const db = loadLocalDb();
  order = db.orders.find((o) => String(o._id) === String(orderId) && o.userId === userId);
  if (!order || order.status !== "OPEN") {
    const err = new Error("Open order not found");
    err.statusCode = 404;
    throw err;
  }
  if (order.mode === "BUY") {
    const reserve = Number((order.qty * order.price).toFixed(2));
    await updateFunds(userId, (f) => ({
      ...f,
      availableMargin: Number((f.availableMargin + reserve).toFixed(2)),
      usedMargin: Math.max(0, Number((f.usedMargin - reserve).toFixed(2))),
    }));
  }
  await executeTradeEffects({
    userId,
    name: order.name,
    qty: order.qty,
    price: order.price,
    mode: order.mode,
    product: order.product,
  });
  const latestDb = loadLocalDb();
  const target = latestDb.orders.find((o) => String(o._id) === String(orderId));
  target.status = "EXECUTED";
  saveLocalDb(latestDb);
  return target;
}

async function squareOffPosition(userId = "default", positionId) {
  let pos;
  if (isMongoReady()) {
    pos = await PositionsModel.findOne({ _id: positionId, userId });
    if (!pos) {
      const err = new Error("Position not found");
      err.statusCode = 404;
      throw err;
    }
    const mode = pos.qty >= 0 ? "SELL" : "BUY";
    const absQty = Math.abs(pos.qty);
    await PositionsModel.deleteOne({ _id: pos._id });
    const value = Number((absQty * pos.price).toFixed(2));
    await updateFunds(userId, (f) => ({
      ...f,
      availableMargin: Number((f.availableMargin + value).toFixed(2)),
      usedMargin: Math.max(0, Number((f.usedMargin - value).toFixed(2))),
    }));
    await OrdersModel.create({
      userId,
      name: pos.name,
      qty: absQty,
      price: pos.price,
      mode,
      product: pos.product || "MIS",
      orderType: "MARKET",
      status: "EXECUTED",
    });
  } else {
    const db = loadLocalDb();
    const idx = db.positions.findIndex(
      (p) => String(p._id) === String(positionId) && p.userId === userId
    );
    if (idx === -1) {
      const err = new Error("Position not found");
      err.statusCode = 404;
      throw err;
    }
    pos = db.positions[idx];
    const mode = pos.qty >= 0 ? "SELL" : "BUY";
    const absQty = Math.abs(pos.qty);
    db.positions.splice(idx, 1);
    db.orders.push({
      _id: genId(),
      userId,
      name: pos.name,
      qty: absQty,
      price: pos.price,
      mode,
      product: pos.product || "MIS",
      orderType: "MARKET",
      status: "EXECUTED",
      createdAt: new Date().toISOString(),
    });
    saveLocalDb(db);
    const value = Number((absQty * pos.price).toFixed(2));
    await updateFunds(userId, (f) => ({
      ...f,
      availableMargin: Number((f.availableMargin + value).toFixed(2)),
      usedMargin: Math.max(0, Number((f.usedMargin - value).toFixed(2))),
    }));
  }
  return {
    positions: await getPositions(userId),
    funds: await getFunds(userId),
  };
}

async function getSupportTickets() {
  const db = loadLocalDb();
  return db.tickets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function createSupportTicket({ topic, subject, email, description }) {
  const db = loadLocalDb();
  const ticket = {
    id: `TKT-${Math.floor(100000 + Math.random() * 900000)}`,
    topic: topic || "General",
    subject: String(subject || "").trim(),
    email: String(email || "").trim(),
    description: String(description || "").trim(),
    status: "Open",
    createdAt: new Date().toISOString(),
  };
  db.tickets.push(ticket);
  saveLocalDb(db);
  return ticket;
}

module.exports = {
  isMongoReady,
  ensurePortfolioSeeded,
  ensureDemoUser,
  findUserByEmail,
  findUserById,
  createUser,
  getFunds,
  updateFunds,
  getHoldings,
  getPositions,
  getOrders,
  createOrder,
  cancelOrder,
  executeOpenOrder,
  squareOffPosition,
  getSupportTickets,
  createSupportTicket,
};
