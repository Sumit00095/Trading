require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const { optionalAuth } = require("./middleware/auth");
const store = require("./services/store");

const PORT = process.env.PORT || 3000;
const uri = process.env.MONGO_URL;

const app = express();

app.use(cors());
app.use(express.json());
app.use("/", authRoutes);

function resolveUserId(req) {
  return req.user?.id || "default";
}

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    dbMode: store.isMongoReady() ? "mongodb" : "local-json",
    port: PORT,
  });
});

app.get("/addHoldings", optionalAuth, async (req, res) => {
  try {
    await store.ensurePortfolioSeeded(resolveUserId(req));
    res.send("Done!");
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/addPositions", optionalAuth, async (req, res) => {
  try {
    await store.ensurePortfolioSeeded(resolveUserId(req));
    res.send("Done!");
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/allHoldings", optionalAuth, async (req, res) => {
  try {
    const allHoldings = await store.getHoldings(resolveUserId(req));
    res.json(allHoldings);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/allPositions", optionalAuth, async (req, res) => {
  try {
    const allPositions = await store.getPositions(resolveUserId(req));
    res.json(allPositions);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/allOrders", optionalAuth, async (req, res) => {
  try {
    const allOrders = await store.getOrders(resolveUserId(req));
    res.json(allOrders);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/funds", optionalAuth, async (req, res) => {
  try {
    const funds = await store.getFunds(resolveUserId(req));
    res.json({ success: true, funds });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/funds/add", optionalAuth, async (req, res) => {
  try {
    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ success: false, message: "Enter a valid positive amount." });
    }
    const funds = await store.updateFunds(resolveUserId(req), (f) => ({
      ...f,
      availableMargin: Number((f.availableMargin + amount).toFixed(2)),
      payin: Number((f.payin + amount).toFixed(2)),
    }));
    res.json({ success: true, message: `₹${amount.toFixed(2)} added successfully`, funds });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/funds/withdraw", optionalAuth, async (req, res) => {
  try {
    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ success: false, message: "Enter a valid positive amount." });
    }
    const userId = resolveUserId(req);
    const current = await store.getFunds(userId);
    if (amount > current.availableMargin) {
      return res.status(400).json({
        success: false,
        message: `Insufficient withdrawable cash (Available: ₹${current.availableMargin.toFixed(2)})`,
      });
    }
    const funds = await store.updateFunds(userId, (f) => ({
      ...f,
      availableMargin: Number((f.availableMargin - amount).toFixed(2)),
    }));
    res.json({ success: true, message: `₹${amount.toFixed(2)} withdrawn successfully`, funds });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/newOrder", optionalAuth, async (req, res) => {
  try {
    const result = await store.createOrder(resolveUserId(req), req.body);
    res.status(201).json({
      success: true,
      message:
        result.order.status === "OPEN"
          ? `Limit ${result.order.mode} order placed for ${result.order.name}`
          : `${result.order.mode} order executed for ${result.order.name}`,
      ...result,
    });
  } catch (err) {
    res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || "Failed to place order",
    });
  }
});

app.post("/orders/:id/cancel", optionalAuth, async (req, res) => {
  try {
    const order = await store.cancelOrder(resolveUserId(req), req.params.id);
    const funds = await store.getFunds(resolveUserId(req));
    res.json({ success: true, message: "Order cancelled", order, funds });
  } catch (err) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

app.post("/orders/:id/execute", optionalAuth, async (req, res) => {
  try {
    const order = await store.executeOpenOrder(resolveUserId(req), req.params.id);
    const funds = await store.getFunds(resolveUserId(req));
    res.json({ success: true, message: "Limit order executed", order, funds });
  } catch (err) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

app.post("/positions/squareoff", optionalAuth, async (req, res) => {
  try {
    const result = await store.squareOffPosition(resolveUserId(req), req.body.positionId);
    res.json({ success: true, message: "Position squared off", ...result });
  } catch (err) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

app.get("/support/tickets", async (_req, res) => {
  try {
    const tickets = await store.getSupportTickets();
    res.json({ success: true, tickets });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/support/tickets", async (req, res) => {
  try {
    const { topic, subject, email, description } = req.body;
    if (!subject || !email) {
      return res.status(400).json({
        success: false,
        message: "Subject and email are required",
      });
    }
    const ticket = await store.createSupportTicket({
      topic,
      subject,
      email,
      description,
    });
    res.status(201).json({ success: true, ticket });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

async function startServer() {
  if (uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      console.log("MongoDB connected!");
    } catch (err) {
      console.warn(
        "MongoDB unavailable (" +
          err.message +
          "). Running with persistent local JSON store (Backened/data/local-db.json)."
      );
    }
  } else {
    console.log("No MONGO_URL set. Using persistent local JSON store.");
  }

  await store.ensureDemoUser();

  app.listen(PORT, () => {
    console.log(`Backend API running on http://localhost:${PORT}`);
  });
}

startServer();
