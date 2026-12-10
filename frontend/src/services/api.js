const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

async function request(endpoint, options = {}) {
  const token = localStorage.getItem("stockflow-token");
  const headers = {
    Accept: "application/json",
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...options.headers,
  };

  if (token && !headers.Authorization && !headers.authorization) {
    headers.Authorization = "Bearer " + token;
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(API_URL + endpoint, {
      ...options,
      headers,
      signal: controller.signal,
    });
    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json") ? await response.json() : null;

    if (!response.ok) {
      throw new Error(data?.message || "Request failed with status " + response.status);
    }

    return data || { success: true };
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("The request timed out. Please try again.");
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export const api = {
  login: (data) => request("/auth/login", { method: "POST", body: JSON.stringify(data) }),
  register: (data) => request("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  getDashboardSummary: () => request("/dashboard/summary"),
  getProductCategories: () => request("/products/categories"),
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request("/products" + (query ? "?" + query : ""));
  },
  createProduct: (data) => request("/products", { method: "POST", body: JSON.stringify(data) }),
  updateProduct: (id, data) => request("/products/" + encodeURIComponent(id), { method: "PUT", body: JSON.stringify(data) }),
  deleteProduct: (id) => request("/products/" + encodeURIComponent(id), { method: "DELETE" }),
  getStockHistory: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request("/stock/history" + (query ? "?" + query : ""));
  },
  adjustStock: (data) => request("/stock/adjust", { method: "POST", body: JSON.stringify(data) }),
  getSuppliers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request("/suppliers" + (query ? "?" + query : ""));
  },
  createSupplier: (data) => request("/suppliers", { method: "POST", body: JSON.stringify(data) }),
  updateSupplier: (id, data) => request("/suppliers/" + encodeURIComponent(id), { method: "PUT", body: JSON.stringify(data) }),
  deleteSupplier: (id) => request("/suppliers/" + encodeURIComponent(id), { method: "DELETE" }),
  getPurchases: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request("/purchases" + (query ? "?" + query : ""));
  },
  createPurchase: (data) => request("/purchases", { method: "POST", body: JSON.stringify(data) }),
  updatePurchaseStatus: (id, status) => request("/purchases/" + encodeURIComponent(id) + "/status", { method: "PATCH", body: JSON.stringify({ status }) }),
  getSales: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request("/sales" + (query ? "?" + query : ""));
  },
  createSale: (data) => request("/sales", { method: "POST", body: JSON.stringify(data) }),
  updatePaymentStatus: (id, paymentStatus) => request("/sales/" + encodeURIComponent(id) + "/payment", { method: "PATCH", body: JSON.stringify({ paymentStatus }) }),
};
