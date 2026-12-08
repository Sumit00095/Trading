import {
  collection,
  getDocs,
  addDoc,
  doc,
  getDoc,
  setDoc,
  query,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

export const LANDING_URL =
  process.env.REACT_APP_LANDING_URL || "http://localhost:3001";

function getCurrentUid() {
  try {
    const raw = localStorage.getItem("user");
    if (raw) {
      const parsed = JSON.parse(raw);
      return parsed.uid || parsed._id || "demo-user";
    }
  } catch (_e) {
    // ignore
  }
  return "demo-user";
}

const DEFAULT_FUNDS = {
  availableMargin: 100000,
  usedMargin: 0,
  openingBalance: 100000,
};

const api = {
  async get(path) {
    const clean = path.replace(/^\/+/, "");
    const uid = getCurrentUid();

    if (clean === "allHoldings") {
      const snap = await getDocs(collection(db, "holdings"));
      return { data: snap.docs.map((d) => ({ id: d.id, ...d.data() })) };
    }

    if (clean === "allPositions") {
      const snap = await getDocs(collection(db, "positions"));
      return { data: snap.docs.map((d) => ({ id: d.id, ...d.data() })) };
    }

    if (clean === "allOrders") {
      const q = query(collection(db, "orders"), where("uid", "==", uid));
      const snap = await getDocs(q);
      return { data: snap.docs.map((d) => ({ id: d.id, ...d.data() })) };
    }

    if (clean === "funds") {
      const ref = doc(db, "funds", uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, DEFAULT_FUNDS);
        return { data: DEFAULT_FUNDS };
      }
      return { data: snap.data() };
    }

    return { data: [] };
  },

  async post(path, body = {}) {
    const clean = path.replace(/^\/+/, "");
    const uid = getCurrentUid();

    if (clean === "demo-login") {
      return {
        data: {
          token: "demo-token",
          user: {
            uid: "demo-user",
            email: "demo@trading.local",
            name: "Demo Trader",
          },
        },
      };
    }

    if (clean === "newOrder") {
      const orderData = {
        ...body,
        uid,
        createdAt: new Date().toISOString(),
      };
      const docRef = await addDoc(collection(db, "orders"), orderData);
      return { data: { id: docRef.id, ...orderData } };
    }

    if (clean === "funds/add" || clean === "funds/withdraw") {
      const ref = doc(db, "funds", uid);
      const snap = await getDoc(ref);
      const current = snap.exists() ? snap.data() : { ...DEFAULT_FUNDS };
      const amount = Number(body.amount || 0);
      const delta = clean === "funds/add" ? amount : -amount;
      const updated = {
        ...current,
        availableMargin: Math.max(0, (current.availableMargin || 0) + delta),
      };
      await setDoc(ref, updated);
      return { data: updated };
    }

    return { data: {} };
  },
};

export default api;
