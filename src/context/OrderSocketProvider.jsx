import { useState, useEffect, useCallback, useContext, useMemo } from "react";
import { OrderSocketContext } from "./OrderSocketContext";
import { socketService } from "../services/socket";
import { api } from "../services/api";
import { AuthContext } from "./AuthContext";

export default function OrderSocketProvider({ children }) {
  const { user } = useContext(AuthContext);

  // Connection state
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [socketError, setSocketError] = useState(null);

  // Orders state
  const [orders, setOrders] = useState([]);
  const [tableOrders, setTableOrders] = useState(() => {
    try {
      const saved = localStorage.getItem("tableOrders");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [orderStatusUpdates, setOrderStatusUpdates] = useState({});

  // Dismissed ready orders (when customer has acknowledged that food is ready)
  const [dismissedReadyOrderIds, setDismissedReadyOrderIds] = useState(() => {
    try {
      const saved = localStorage.getItem("dismissedReadyOrderIds");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Active customer order & status modal
  const [activeOrder, setActiveOrder] = useState(() => {
    try {
      const saved = localStorage.getItem("activeOrder");
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      const dismissed = JSON.parse(
        localStorage.getItem("dismissedReadyOrderIds") || "[]",
      );
      if (
        (parsed.status || "").toUpperCase() === "READY" &&
        dismissed.map(String).includes(String(parsed.id))
      ) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  const openStatusModal = useCallback(() => setIsStatusModalOpen(true), []);
  const closeStatusModal = useCallback(() => setIsStatusModalOpen(false), []);

  // Dismiss a ready order: hides the modal & floating view status pill,
  // and falls back to any remaining cooking/pending order for this table
  const dismissReadyOrder = useCallback(
    (orderId) => {
      const targetId = orderId || activeOrder?.id;
      if (!targetId) {
        setIsStatusModalOpen(false);
        return;
      }

      const targetIdStr = String(targetId);

      setDismissedReadyOrderIds((prev) => {
        const next = Array.from(new Set([...prev.map(String), targetIdStr]));
        try {
          localStorage.setItem("dismissedReadyOrderIds", JSON.stringify(next));
        } catch {}
        return next;
      });

      setIsStatusModalOpen(false);

      // Check if there is another order for this table that is still active and not dismissed
      const otherActive = (tableOrders || []).find((o) => {
        if (String(o.id) === targetIdStr) return false;
        const st = (o.status || "").toUpperCase();
        if (["PENDING", "PREPARING"].includes(st)) return true;
        if (st === "READY") {
          const dismissed = JSON.parse(
            localStorage.getItem("dismissedReadyOrderIds") || "[]",
          );
          return !dismissed.map(String).includes(String(o.id));
        }
        return false;
      });

      if (otherActive) {
        setActiveOrder(otherActive);
        try {
          localStorage.setItem("activeOrder", JSON.stringify(otherActive));
        } catch {}
      } else {
        setActiveOrder(null);
        try {
          localStorage.removeItem("activeOrder");
        } catch {}
      }
    },
    [activeOrder, tableOrders],
  );

  // Active orders (pending, preparing, ready not dismissed) for this table
  const activeTableOrders = useMemo(() => {
    return tableOrders.filter((o) => {
      const st = (o.status || "").toUpperCase();
      if (["PENDING", "PREPARING"].includes(st)) return true;
      if (st === "READY") {
        return !dismissedReadyOrderIds.map(String).includes(String(o.id));
      }
      return false;
    });
  }, [tableOrders, dismissedReadyOrderIds]);

  // Categorized orders derived directly from orders
  const pendingOrders = useMemo(
    () => orders.filter((o) => (o.status || "").toUpperCase() === "PENDING"),
    [orders],
  );
  const preparingOrders = useMemo(
    () => orders.filter((o) => (o.status || "").toUpperCase() === "PREPARING"),
    [orders],
  );
  const readyOrders = useMemo(
    () => orders.filter((o) => (o.status || "").toUpperCase() === "READY"),
    [orders],
  );

  // Get table number from localStorage (set by parent during checkout)
  const getTableNumber = useCallback(() => {
    return localStorage.getItem("tableNumber") || "1";
  }, []);

  const normalizeOrder = useCallback((order) => {
    if (!order) return order;
    const items = order.items || order.order_items || [];
    const normalizedItems = items.map((item) => ({
      ...item,
      quantity: item.quantity,
      menuItem: item.menuItem || item.menu_items || {
        name: item.name || item.menu_item_name || "Item",
        price: item.price,
      },
    }));

    return {
      ...order,
      id: order.id,
      tableNumber:
        order.tableNumber ??
        order.restaurant_tables?.table_number ??
        order.table_number,
      createdAt: order.createdAt || order.created_at || new Date().toISOString(),
      items: normalizedItems,
      order_items: normalizedItems,
      status: (order.status || "pending").toUpperCase(),
      total_price: order.total_price || order.totalPrice,
    };
  }, []);

  // Sync real-time socket connection state
  useEffect(() => {
    const unsubscribe = socketService.onConnectionChange((connected) => {
      setIsConnected(connected);
      if (connected) {
        setIsConnecting(false);
        setSocketError(null);
        if (["kitchen", "admin", "waiter"].includes(user?.role)) {
          socketService.joinKitchen();
        }
      }
    });

    return () => {
      unsubscribe?.();
    };
  }, [user?.role]);

  // Load existing orders for kitchen/cashier/admin staff
  useEffect(() => {
    const isStaff = ["kitchen", "admin", "waiter", "cashier"].includes(
      user?.role,
    );
    if (!isStaff) return;

    let cancelled = false;
    async function loadInitialOrders() {
      try {
        const response = await api.getOrders();
        if (cancelled) return;
        const rawOrders = response.data || [];
        const normalized = rawOrders.map(normalizeOrder);
        setOrders(normalized);
      } catch (err) {
        console.error("Failed to load initial orders:", err);
      }
    }

    loadInitialOrders();
    return () => {
      cancelled = true;
    };
  }, [user?.role, normalizeOrder]);

  // Ensure staff joins kitchen room when logged in and socket is connected
  useEffect(() => {
    const isStaff = ["kitchen", "admin", "waiter", "cashier"].includes(
      user?.role,
    );
    if (isStaff && socketService.getStatus().isConnected) {
      socketService.joinKitchen();
    }
  }, [user?.role, isConnected]);

  // Fetch active orders (pending, preparing, ready) for this table
  const fetchActiveTableOrders = useCallback(
    async (tableNum, token) => {
      try {
        const num = tableNum || getTableNumber();
        const rawToken =
          token ||
          (typeof window !== "undefined"
            ? localStorage.getItem("tableToken")
            : null);
        const res = await api.getActiveOrdersForTable({
          tableNumber: num,
          tableToken: rawToken,
        });
        const activeList = (res.data || []).map(normalizeOrder);

        setTableOrders((prev) => {
          const mergedMap = new Map();
          activeList.forEach((o) => mergedMap.set(o.id, o));
          prev.forEach((o) => {
            if (!mergedMap.has(o.id)) mergedMap.set(o.id, o);
          });
          const list = Array.from(mergedMap.values());
          try {
            localStorage.setItem("tableOrders", JSON.stringify(list));
          } catch {}
          return list;
        });

        setActiveOrder((current) => {
          let dismissed = [];
          try {
            dismissed = JSON.parse(
              localStorage.getItem("dismissedReadyOrderIds") || "[]",
            );
          } catch {}

          const isDismissed = (ord) =>
            (ord?.status || "").toUpperCase() === "READY" &&
            dismissed.map(String).includes(String(ord?.id));

          const currentStatus = (current?.status || "").toUpperCase();
          const isCurrentActive =
            current &&
            !isDismissed(current) &&
            ["PENDING", "PREPARING", "READY"].includes(currentStatus);

          if (isCurrentActive) {
            const live = activeList.find((o) => o.id === current.id);
            if (live) return live;
            return current;
          }

          const undismissedActive = activeList.filter((o) => !isDismissed(o));
          if (undismissedActive.length > 0) {
            try {
              localStorage.setItem(
                "activeOrder",
                JSON.stringify(undismissedActive[0]),
              );
            } catch {}
            return undismissedActive[0];
          }

          try {
            localStorage.removeItem("activeOrder");
          } catch {}
          return null;
        });
      } catch (err) {
        console.warn("Could not fetch active table orders:", err.message);
      }
    },
    [getTableNumber, normalizeOrder],
  );

  // Initialize socket connection
  useEffect(() => {
    let cancelled = false;

    async function initializeSocket() {
      const tableMatch = window.location.pathname.match(
        /^\/table\/([^/]+)\/?$/,
      );
      let tableNumber = getTableNumber();
      let activeTableToken = null;
      if (tableMatch) {
        const decodedToken = decodeURIComponent(tableMatch[1]);
        activeTableToken = decodedToken;
        localStorage.setItem("tableToken", decodedToken);
        try {
          const response = await api.getTableByToken(decodedToken);
          tableNumber = response.data.table_number;
          localStorage.setItem("tableNumber", tableNumber);
        } catch (error) {
          if (!cancelled) {
            setSocketError(
              error.message === "Invalid or inactive table QR code"
                ? "This table QR code is invalid or inactive"
                : `Unable to verify this table QR code: ${error.message}`,
            );
          }
        }
      }
      if (cancelled) return;

      const token = localStorage.getItem("access_token");
      const isStaff = ["kitchen", "admin", "waiter", "cashier"].includes(
        user?.role,
      );

      try {
        if (!socketService.getStatus().isConnected) {
          setIsConnecting(true);
        } else {
          setIsConnected(true);
          setIsConnecting(false);
        }
        socketService.connect(tableNumber, token, { joinTable: !isStaff });

        if (!isStaff && tableNumber) {
          fetchActiveTableOrders(tableNumber, activeTableToken || localStorage.getItem("tableToken"));
        }
      } catch (error) {
        console.error("Failed to initialize socket:", error);
        setSocketError("Failed to connect to server");
        setIsConnecting(false);
      }
    }

    initializeSocket();
    return () => {
      cancelled = true;
    };
  }, [user?.role, getTableNumber, fetchActiveTableOrders]);

  // Handle new orders
  useEffect(() => {
    const handleNewOrder = (rawOrderData) => {
      console.log("📦 New order received:", rawOrderData);
      const orderData = normalizeOrder(rawOrderData);

      setOrders((prev) => {
        const exists = prev.find((o) => o.id === orderData.id);
        return exists
          ? prev.map((o) => (o.id === orderData.id ? { ...o, ...orderData } : o))
          : [orderData, ...prev];
      });

      setActiveOrder((prev) => {
        if (prev && String(prev.id) === String(orderData.id)) {
          const merged = { ...prev, ...orderData };
          try {
            localStorage.setItem("activeOrder", JSON.stringify(merged));
          } catch {}
          return merged;
        }
        return prev;
      });
    };

    return socketService.onNewOrder(handleNewOrder);
  }, [normalizeOrder]);

  // Handle order updates (e.g. items merged into pending order)
  useEffect(() => {
    const handleOrderUpdated = (rawOrderData) => {
      console.log("📝 Order updated:", rawOrderData);
      const orderData = normalizeOrder(rawOrderData);

      setOrders((prev) =>
        prev.map((o) => (o.id === orderData.id ? { ...o, ...orderData } : o)),
      );

      setTableOrders((prev) =>
        prev.map((o) => (o.id === orderData.id ? { ...o, ...orderData } : o)),
      );

      setActiveOrder((prev) => {
        if (prev && String(prev.id) === String(orderData.id)) {
          const merged = { ...prev, ...orderData };
          try {
            localStorage.setItem("activeOrder", JSON.stringify(merged));
          } catch {}
          return merged;
        }
        return prev;
      });
    };

    return socketService.onOrderUpdated(handleOrderUpdated);
  }, [normalizeOrder]);

  // Handle order status updates
  useEffect(() => {
    const handleStatusUpdate = (update) => {
      const { orderId } = update;
      const status = update.status?.toUpperCase();
      console.log(`📝 Order #${orderId} status: ${status}`);

      setOrderStatusUpdates((prev) => ({
        ...prev,
        [orderId]: status,
      }));

      // Update order in orders list
      setOrders((prev) => {
        const exists = prev.find((o) => o.id === orderId);
        if (exists) {
          return prev.map((order) =>
            order.id === orderId ? { ...order, status } : order,
          );
        }
        return [{ id: orderId, status }, ...prev];
      });

      setTableOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status } : order,
        ),
      );

      setActiveOrder((prev) => {
        if (prev && String(prev.id) === String(orderId)) {
          const updated = { ...prev, status };
          try {
            localStorage.setItem("activeOrder", JSON.stringify(updated));
          } catch {}
          if (status === "READY") {
            setIsStatusModalOpen(true);
          }
          return updated;
        }
        return prev;
      });
    };

    return socketService.onOrderStatusUpdate(handleStatusUpdate);
  }, []);

  // Handle payment received
  useEffect(() => {
    const handlePaymentReceived = (data) => {
      const { orderId } = data;
      console.log(`✅ Payment received for order #${orderId}`);

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, status: "COMPLETED", payment_status: "paid" }
            : order,
        ),
      );

      setTableOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, status: "COMPLETED", payment_status: "paid" }
            : order,
        ),
      );

      setActiveOrder((prev) => {
        if (prev && String(prev.id) === String(orderId)) {
          const updated = { ...prev, status: "COMPLETED", payment_status: "paid" };
          try {
            localStorage.setItem("activeOrder", JSON.stringify(updated));
          } catch {}
          return updated;
        }
        return prev;
      });
    };

    return socketService.onPaymentReceived(handlePaymentReceived);
  }, []);

  // Listen to table connection confirmation
  useEffect(() => {
    const handleTableConnected = (data) => {
      console.log("✓ Table connected to socket:", data);
      setSocketError(null);
    };

    return socketService.onTableConnected(handleTableConnected);
  }, []);

  // Listen to order confirmation from backend
  useEffect(() => {
    const handleOrderConfirmed = (data) => {
      console.log("✅ Order confirmed by server:", data);
      const { orderId, tableNumber, status } = data;

      // Add to orders
      setOrders((prev) => {
        const exists = prev.find((o) => o.id === orderId);
        if (exists) return prev;
        return [
          ...prev,
          {
            id: orderId,
            status: (status || "PENDING").toUpperCase(),
            tableNumber,
          },
        ];
      });
    };

    return socketService.onOrderConfirmed(handleOrderConfirmed);
  }, []);

  // Listen to order ready notification
  useEffect(() => {
    const handleOrderReady = (data) => {
      const { orderId } = data;
      console.log(`🎉 Order #${orderId} is READY for pickup!`, data);

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "READY" } : o)),
      );
      setTableOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "READY" } : o)),
      );
      setActiveOrder((prev) => {
        if (prev && String(prev.id) === String(orderId)) {
          const updated = { ...prev, status: "READY" };
          try {
            localStorage.setItem("activeOrder", JSON.stringify(updated));
          } catch {}
          setIsStatusModalOpen(true);
          return updated;
        }
        return prev;
      });
    };

    return socketService.onOrderReady(handleOrderReady);
  }, []);

  // Listen to payment confirmation
  useEffect(() => {
    const handlePaymentConfirmed = (data) => {
      const { orderId } = data;
      console.log(`💳 Payment confirmed for order #${orderId}`, data);

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, status: "COMPLETED", payment_status: "paid" }
            : order,
        ),
      );
      setTableOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, status: "COMPLETED", payment_status: "paid" }
            : order,
        ),
      );
      setActiveOrder((prev) => {
        if (prev && String(prev.id) === String(orderId)) {
          const updated = { ...prev, status: "COMPLETED", payment_status: "paid" };
          try {
            localStorage.setItem("activeOrder", JSON.stringify(updated));
          } catch {}
          return updated;
        }
        return prev;
      });
    };

    return socketService.onPaymentConfirmed(handlePaymentConfirmed);
  }, []);

  // Listen to order completed
  useEffect(() => {
    const handleOrderCompleted = (data) => {
      const { orderId } = data;
      console.log(`✅ Order #${orderId} completed!`, data);

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, status: "COMPLETED", payment_status: "paid" }
            : order,
        ),
      );
      setTableOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, status: "COMPLETED", payment_status: "paid" }
            : order,
        ),
      );
      setActiveOrder((prev) => {
        if (prev && String(prev.id) === String(orderId)) {
          const updated = { ...prev, status: "COMPLETED", payment_status: "paid" };
          try {
            localStorage.setItem("activeOrder", JSON.stringify(updated));
          } catch {}
          return updated;
        }
        return prev;
      });
    };

    return socketService.onOrderCompleted(handleOrderCompleted);
  }, []);

  // Submit order to server and emit via socket
  const submitOrder = useCallback(
    async (itemsObject, tableNumber, customerNote = "") => {
      try {
        setSocketError(null);

        // Prepare order payload
        const items = Object.entries(itemsObject).map(
          ([menuItemId, quantity]) => ({
            menuItemId,
            quantity: parseInt(quantity, 10),
          }),
        );

        const parsedTableNumber = parseInt(tableNumber, 10) || 1;
        const rawToken = localStorage.getItem("tableToken");

        const orderBody = {
          table_number: parsedTableNumber,
          items: items.map(({ menuItemId, quantity }) => ({
            menu_item_id: String(menuItemId),
            quantity,
          })),
        };

        if (rawToken && rawToken.trim()) {
          orderBody.table_token = rawToken.trim();
        }

        if (customerNote && customerNote.trim()) {
          orderBody.customer_note = customerNote.trim();
        }

        // Keep writes on the validated REST API; Socket.IO distributes updates.
        const response = await api.createOrder(orderBody);
        const newOrder = normalizeOrder(response.data);
        setOrders((prev) => {
          const exists = prev.find((o) => o.id === newOrder.id);
          return exists
            ? prev.map((o) => (o.id === newOrder.id ? { ...o, ...newOrder } : o))
            : [newOrder, ...prev];
        });

        setTableOrders((prev) => {
          const exists = prev.find((o) => o.id === newOrder.id);
          const next = exists
            ? prev.map((o) => (o.id === newOrder.id ? { ...o, ...newOrder } : o))
            : [newOrder, ...prev];
          try {
            localStorage.setItem("tableOrders", JSON.stringify(next));
          } catch {}
          return next;
        });

        // Set active order for table client
        setActiveOrder(newOrder);
        try {
          localStorage.setItem("activeOrder", JSON.stringify(newOrder));
        } catch {}
        if (newOrder?.id) {
          setDismissedReadyOrderIds((prev) => {
            const next = prev.filter((id) => String(id) !== String(newOrder.id));
            try {
              localStorage.setItem("dismissedReadyOrderIds", JSON.stringify(next));
            } catch {}
            return next;
          });
        }
        setIsStatusModalOpen(true);

        return newOrder;
      } catch (error) {
        const errorMsg = error.message || "Failed to submit order";
        console.error("Order submission error:", error);
        setSocketError(errorMsg);
        throw error;
      }
    },
    [normalizeOrder],
  );

  // Cancel order (customer can cancel before kitchen begins)
  const cancelCustomerOrder = useCallback(
    async (orderId) => {
      const targetId = orderId || activeOrder?.id;
      if (!targetId) return null;

      try {
        setSocketError(null);
        const response = await api.cancelOrder(targetId);
        const cancelled = normalizeOrder(
          response.data || { id: targetId, status: "CANCELLED" },
        );

        setOrders((prev) =>
          prev.map((o) =>
            o.id === targetId ? { ...o, status: "CANCELLED" } : o,
          ),
        );

        let remainingActiveOrder = null;

        setTableOrders((prev) => {
          const updated = prev.map((o) =>
            o.id === targetId ? { ...o, status: "CANCELLED" } : o,
          );
          try {
            localStorage.setItem("tableOrders", JSON.stringify(updated));
          } catch {}

          // Check if there is another order for this table that is still active!
          // (such as Order 1 which is in the kitchen PREPARING or READY or PENDING)
          remainingActiveOrder = updated.find(
            (o) =>
              o.id !== targetId &&
              ["PENDING", "PREPARING", "READY"].includes(
                (o.status || "").toUpperCase(),
              ),
          );

          return updated;
        });

        // If another food is in the kitchen / pending, seamlessly persist and display it!
        if (remainingActiveOrder) {
          setActiveOrder(remainingActiveOrder);
          try {
            localStorage.setItem(
              "activeOrder",
              JSON.stringify(remainingActiveOrder),
            );
          } catch {}
          setIsStatusModalOpen(true);
        } else {
          setActiveOrder(cancelled);
          try {
            localStorage.setItem("activeOrder", JSON.stringify(cancelled));
          } catch {}
        }

        return cancelled;
      } catch (error) {
        const errorMsg = error.message || "Failed to cancel order";
        console.error("Cancel order error:", error);
        setSocketError(errorMsg);
        throw error;
      }
    },
    [activeOrder, normalizeOrder],
  );

  // Update order status (admin/kitchen only)
  const updateOrderStatus = useCallback(async (orderId, newStatus) => {
    try {
      setSocketError(null);

      await api.updateOrderStatus(orderId, newStatus.toLowerCase());
      console.log(`✅ Order #${orderId} status updated to ${newStatus}`);

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus.toUpperCase() } : order,
        ),
      );

      setTableOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus.toUpperCase() } : order,
        ),
      );

      return true;
    } catch (error) {
      const errorMsg = error.message || "Failed to update order status";
      console.error("Status update error:", error);
      setSocketError(errorMsg);
      throw error;
    }
  }, []);

  // Mark order as ready
  const markOrderReady = useCallback(
    async (orderId) => {
      return updateOrderStatus(orderId, "READY");
    },
    [updateOrderStatus],
  );

  // Accept payment (cashier only)
  const acceptPayment = useCallback(async (orderId, amount, method = "cash") => {
    try {
      setSocketError(null);

      await api.createPayment({
        order_id: orderId,
        amount: Number(amount),
        method,
      });
      console.log(`✅ Payment accepted for order #${orderId}`);

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, status: "COMPLETED", payment_status: "paid" }
            : order,
        ),
      );

      return true;
    } catch (error) {
      const errorMsg = error.message || "Failed to process payment";
      console.error("Payment error:", error);
      setSocketError(errorMsg);
      throw error;
    }
  }, []);

  // Generic emit function
  const emit = useCallback((event, data, callback) => {
    socketService.emit(event, data, callback);
  }, []);

  const value = {
    // Connection state
    isConnected,
    isConnecting,
    socketError,

    // Orders state
    orders,
    tableOrders,
    activeTableOrders,
    orderStatusUpdates,

    // Active customer order & modal controls
    activeOrder,
    setActiveOrder,
    isStatusModalOpen,
    setIsStatusModalOpen,
    openStatusModal,
    closeStatusModal,
    dismissedReadyOrderIds,
    dismissReadyOrder,

    // Categorized orders
    pendingOrders,
    preparingOrders,
    readyOrders,

    // Methods
    submitOrder,
    fetchActiveTableOrders,
    cancelCustomerOrder,
    updateOrderStatus,
    markOrderReady,
    acceptPayment,
    emit,
  };

  return (
    <OrderSocketContext.Provider value={value}>
      {children}
    </OrderSocketContext.Provider>
  );
}
