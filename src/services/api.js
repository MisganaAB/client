const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const API_PREFIX = "/api/v1";

// API service with token management
class ApiService {
  constructor() {
    this.baseURL = API_URL;
    this.token = localStorage.getItem("access_token");
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem("access_token", token);
    } else {
      localStorage.removeItem("access_token");
    }
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${API_PREFIX}${endpoint}`;
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        // Token expired - clear and redirect to login
        this.setToken(null);
        window.location.href = "/login";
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

  updateOrderStatus(id, status) {
    return this.request(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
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
    return this.request("/tables");
  }
}

export const api = new ApiService();
