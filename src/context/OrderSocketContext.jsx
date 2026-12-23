import { createContext } from "react";

export const OrderSocketContext = createContext({
  // Connection status
  isConnected: false,
  isConnecting: false,
  socketError: null,

  // Orders state
  orders: [], // All orders for kitchen/admin
  tableOrders: [], // Orders for specific table
  activeTableOrders: [], // Active orders (pending/preparing/ready) for table
  orderStatusUpdates: {}, // orderId -> status mapping
  activeOrder: null, // Current active customer order
  setActiveOrder: () => {},
  isStatusModalOpen: false,
  setIsStatusModalOpen: () => {},
  openStatusModal: () => {},
  closeStatusModal: () => {},
  dismissedReadyOrderIds: [],
  dismissReadyOrder: () => {},

  // Real-time updates
  pendingOrders: [], // Orders waiting to be prepared
  preparingOrders: [], // Orders being prepared
  readyOrders: [], // Orders ready for pickup

  // Methods
  submitOrder: async () => {}, // (itemsObject, tableNumber, customerNote) -> Promise
  cancelCustomerOrder: async () => {}, // (orderId) -> Promise
  updateOrderStatus: async () => {}, // (orderId, newStatus) -> Promise
  markOrderReady: async () => {}, // (orderId) -> Promise
  acceptPayment: async () => {}, // (orderId) -> Promise

  // Socket utility
  emit: () => {}, // (event, data, callback) -> void
});
