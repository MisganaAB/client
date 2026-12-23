const getApiBaseUrl = () => {
  if (
    typeof window !== "undefined" &&
    window.location.hostname &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    return `${window.location.protocol}//${window.location.hostname}:3000`;
  }
  return import.meta.env.VITE_API_URL || "http://localhost:3000";
};

const API_PREFIX = "/api/v1";

// API service with token management
class ApiService {
  constructor() {
    this.token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  }

  getBaseUrl() {
    return getApiBaseUrl();
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem("access_token", token);
    } else {
      localStorage.removeItem("access_token");
    }
  }

  async request(endpoint, options = {}, { redirectOnUnauthorized = true } = {}) {
    const url = `${this.getBaseUrl()}${API_PREFIX}${endpoint}`;
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    const activeToken = this.token || (typeof window !== "undefined" ? localStorage.getItem("access_token") : null);
    if (activeToken) {
      headers["Authorization"] = `Bearer ${activeToken}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401 && redirectOnUnauthorized) {
        this.setToken(null);
        if (typeof window !== "undefined") window.location.href = "/login";
      }
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  }

  // Auth endpoints
  login(email, password) {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  logout() {
    return this.request("/auth/logout", {
      method: "POST",
    });
  }

  getMe() {
    return this.request("/auth/me");
  }

  // Menu endpoints
  getMenu(available = false) {
    const query = available ? "?available=true" : "";
    return this.request(`/menu${query}`);
  }
  getMenuForTable(token) {
    return this.request(`/tables/${encodeURIComponent(token)}/menu`);
  }
  getCategories() {
    return this.request(`/categories`);
  }

  getMenuItem(id) {
    return this.request(`/menu/${id}`);
  }

  // Order endpoints
  createOrder(orderData) {
    return this.request("/orders", {
      method: "POST",
      body: JSON.stringify(orderData),
    });
  }

  getOrders(status) {
    const query = status ? `?status=${status}` : "";
    return this.request(`/orders${query}`);
  }

  getActiveOrdersForTable({ tableNumber, tableToken } = {}) {
    const params = new URLSearchParams();
    if (tableNumber) params.append("tableNumber", tableNumber);
    if (tableToken) params.append("tableToken", tableToken);
    return this.request(
      `/orders/active?${params.toString()}`,
      {},
      { redirectOnUnauthorized: false },
    );
  }

  updateOrderStatus(id, status) {
    return this.request(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  cancelOrder(id) {
    return this.request(
      `/orders/${id}/cancel`,
      {
        method: "PATCH",
      },
      { redirectOnUnauthorized: false },
    );
  }

  // Payment endpoints
  createPayment(paymentData) {
    return this.request("/payments", {
      method: "POST",
      body: JSON.stringify(paymentData),
    });
  }

  // Table endpoints
  getTableByToken(token) {
    return this.request(`/tables/${token}`);
  }

  getTables() {
    return this.request("/tables", {}, { redirectOnUnauthorized: false });
  }

  getAvailableTables() {
    return this.request("/tables/available", {}, { redirectOnUnauthorized: false });
  }

  createTable(tableNumber) {
    return this.request("/tables", {
      method: "POST",
      body: JSON.stringify({ table_number: tableNumber }),
    }, { redirectOnUnauthorized: false });
  }

  setTableActive(id, active) {
    return this.request(`/tables/${id}/active`, {
      method: "PATCH",
      body: JSON.stringify({ active }),
    }, { redirectOnUnauthorized: false });
  }
}

export const api = new ApiService();
