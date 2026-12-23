import { io } from "socket.io-client";

const getSocketBaseUrl = () => {
  if (
    typeof window !== "undefined" &&
    window.location.hostname &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    return `${window.location.protocol}//${window.location.hostname}:3000`;
  }
  return import.meta.env.VITE_SOCKET_URL || "http://localhost:3000";
};

class SocketService {
  constructor() {
    this.socket = null;
    this.tableNumber = null;
    this.joinTable = true;
    this.isConnected = false;
    this.isConnecting = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.eventListeners = new Map(); // eventName -> Set of callbacks
    this.connectionListeners = new Set(); // Set of callbacks
  }

  connect(tableNumber, token, { joinTable = true } = {}) {
    this.tableNumber = tableNumber;
    this.joinTable = joinTable;

    if (this.socket && (this.isConnecting || this.isConnected)) {
      if (this.isConnected) {
        this.connectionListeners.forEach((cb) => {
          try {
            cb(true);
          } catch {}
        });
      }
      return this.socket;
    }

    this.isConnecting = true;

    try {
      const socketURL = getSocketBaseUrl();

      this.socket = io(socketURL, {
        transports: ["websocket", "polling"],
        autoConnect: true,
        reconnection: true,
        reconnectionDelay: this.reconnectDelay,
        reconnectionAttempts: this.maxReconnectAttempts,
        auth: token ? { token } : {},
        query: {
          tableNumber: tableNumber,
        },
      });

      // Attach all listeners that were registered before socket creation
      this._attachAllListeners();

      // Connection events
      this.socket.on("connect", this._handleConnect.bind(this));
      this.socket.on("disconnect", this._handleDisconnect.bind(this));
      this.socket.on("connect_error", this._handleConnectionError.bind(this));
      this.socket.on(
        "reconnect_attempt",
        this._handleReconnectAttempt.bind(this),
      );
      this.socket.on("error", this._handleError.bind(this));

      return this.socket;
    } catch (error) {
      console.error("Failed to initialize socket connection:", error);
      this.isConnecting = false;
      throw error;
    }
  }

  _attachAllListeners() {
    if (!this.socket) return;
    for (const [event, callbacks] of this.eventListeners.entries()) {
      for (const callback of callbacks) {
        this.socket.off(event, callback);
        this.socket.on(event, callback);
      }
    }
  }

  _handleConnect() {
    console.log("✓ Socket connected:", this.socket.id);
    this.isConnected = true;
    this.isConnecting = false;
    this.reconnectAttempts = 0;

    // Ensure all registered listeners are bound to this socket instance
    this._attachAllListeners();

    // Rejoin table room on connect/reconnect if customer
    if (this.joinTable && this.tableNumber) {
      this.socket.emit("join-table", this.tableNumber);
    }

    this.connectionListeners.forEach((callback) => {
      try {
        callback(true);
      } catch (err) {
        console.error("Error in connection listener:", err);
      }
    });
  }

  _handleDisconnect(reason) {
    console.log("✗ Socket disconnected:", reason);
    this.isConnected = false;

    if (
      reason === "io server disconnect" ||
      reason === "io client disconnect"
    ) {
      this.isConnecting = false;
    }

    this.connectionListeners.forEach((callback) => {
      try {
        callback(false);
      } catch (err) {
        console.error("Error in disconnect listener:", err);
      }
    });
  }

  onConnectionChange(callback) {
    this.connectionListeners.add(callback);
    try {
      callback(this.isConnected);
    } catch (err) {
      console.error("Error calling onConnectionChange initially:", err);
    }
    return () => {
      this.connectionListeners.delete(callback);
    };
  }

  _handleConnectionError(error) {
    console.error("Connection error:", error);
  }

  _handleReconnectAttempt() {
    this.reconnectAttempts++;
    console.warn(
      `Reconnection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`,
    );
  }

  _handleError(error) {
    console.error("Socket error:", error);
  }

  disconnect() {
    if (this.socket) {
      this.isConnecting = false;
      this.isConnected = false;

      for (const [event, callbacks] of this.eventListeners.entries()) {
        for (const callback of callbacks) {
          this.socket.off(event, callback);
        }
      }

      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinKitchen() {
    if (!this.socket) {
      console.warn("Socket not connected. Call connect() first.");
      return;
    }

    this.socket.emit("join-kitchen", (acknowledged) => {
      if (acknowledged) {
        console.log("✓ Joined kitchen room");
      }
    });
  }

  // Generic on & off with queueing
  on(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event).add(callback);

    if (this.socket) {
      this.socket.on(event, callback);
    }

    return () => this.off(event, callback);
  }

  off(event, callback) {
    if (this.eventListeners.has(event)) {
      this.eventListeners.get(event).delete(callback);
    }
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  // Event listener helpers (all return unsubscribe function)
  onNewOrder(callback) {
    return this.on("new-order", callback);
  }

  onOrderUpdated(callback) {
    return this.on("order-updated", callback);
  }

  onOrderStatusUpdate(callback) {
    return this.on("order-status-updated", callback);
  }

  onMenuDataUpdated(callback) {
    return this.on("menu-data-updated", callback);
  }

  onPaymentReceived(callback) {
    return this.on("payment-received", callback);
  }

  onError(callback) {
    return this.on("error", callback);
  }

  onTableConnected(callback) {
    return this.on("table-connected", callback);
  }

  onOrderConfirmed(callback) {
    return this.on("order-confirmed", callback);
  }

  onOrderReady(callback) {
    return this.on("order-ready", callback);
  }

  onPaymentConfirmed(callback) {
    return this.on("payment-confirmed", callback);
  }

  onOrderCompleted(callback) {
    return this.on("order-completed", callback);
  }

  onKitchenConnected(callback) {
    return this.on("kitchen-connected", callback);
  }

  createOrder(orderData, callback) {
    this.emit("create-order", orderData, callback);
  }

  cancelOrder(orderId, callback) {
    this.emit("cancel-order", { orderId }, callback);
  }

  sendToKitchen(orderData, callback) {
    this.emit("send-to-kitchen", orderData, callback);
  }

  markReady(orderData, callback) {
    this.emit("mark-ready", orderData, callback);
  }

  paymentReceived(paymentData, callback) {
    this.emit("payment-received", paymentData, callback);
  }

  emit(event, data, callback) {
    if (!this.socket) {
      console.warn("Socket not connected");
      return;
    }

    if (callback) {
      this.socket.emit(event, data, callback);
    } else {
      this.socket.emit(event, data);
    }
  }

  getStatus() {
    return {
      isConnected: this.isConnected,
      isConnecting: this.isConnecting,
      tableNumber: this.tableNumber,
      socketId: this.socket?.id || null,
    };
  }
}

export const socketService = new SocketService();
