import { useState, useEffect } from "react";
import { useOrderSocket } from "../hooks/useOrderSocket";
import Header from "./Header";
import AmountStepper from "./AmountStepper";
import "./Kitchen.css";

export default function Kitchen() {
  const {
    pendingOrders,
    preparingOrders,
    readyOrders,
    orders,
    updateOrderStatus,
    isConnected,
    socketError,
  } = useOrderSocket();

  const [loadingOrderId, setLoadingOrderId] = useState(null);
  const [statusError, setStatusError] = useState(null);

  // Get full order details from orders list
  const getOrderDetails = (orderId) => {
    return (
      orders.find((o) => o.id === orderId) ||
      pendingOrders.find((o) => o.id === orderId) ||
      preparingOrders.find((o) => o.id === orderId) ||
      readyOrders.find((o) => o.id === orderId)
    );
  };

  // Handle status update to PREPARING
  const handleStartPreparing = async (orderId) => {
    try {
      setLoadingOrderId(orderId);
      setStatusError(null);
      await updateOrderStatus(orderId, "PREPARING");
    } catch (error) {
      console.error("Failed to update order status:", error);
      setStatusError("Failed to update order status");
    } finally {
      setLoadingOrderId(null);
    }
  };

  // Handle status update to READY
  const handleMarkReady = async (orderId) => {
    try {
      setLoadingOrderId(orderId);
      setStatusError(null);
      await updateOrderStatus(orderId, "READY");
    } catch (error) {
      console.error("Failed to mark order as ready:", error);
      setStatusError("Failed to mark order as ready");
    } finally {
      setLoadingOrderId(null);
    }
  };

  // Handle kitchen cancellation
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm(`Are you sure you want to cancel Order #${orderId}?`)) {
      return;
    }

    try {
      setLoadingOrderId(orderId);
      setStatusError(null);
      await updateOrderStatus(orderId, "CANCELLED");
    } catch (error) {
      console.error("Failed to cancel order:", error);
      setStatusError(error.message || "Failed to cancel order");
    } finally {
      setLoadingOrderId(null);
    }
  };

  const renderOrderItem = (order) => {
    const orderDetails = getOrderDetails(order.id) || order;

    if (!orderDetails) {
      return null;
    }

    return (
      <div key={order.id} className="ordered">
        <div className="order-info">
          <div className="order-num">
            <p>order</p>
            <h4>#{order.id}</h4>
          </div>
          <div className="table-num">
            Table #{orderDetails.tableNumber || "?"}
          </div>
          <div className="order-time">
            {new Date(orderDetails.createdAt).toLocaleTimeString()}
          </div>
        </div>

        <div className="order-list">
          {(orderDetails.items || orderDetails.order_items || []).map((item, idx) => (
            <div key={idx} className="order-item">
              <div className="item-name">
                {item.menuItem?.name || item.name || "Item"} x{item.quantity}
              </div>
              <div className="order-amount">
                <span className="item-price">
                  {item.menuItem?.price || item.price || 0} br
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="sender-container">
          {order.status === "PENDING" && (
            <button
              className="sender preparing-btn"
              onClick={() => handleStartPreparing(order.id)}
              disabled={loadingOrderId === order.id}
            >
              {loadingOrderId === order.id ? "Updating..." : "Start Preparing"}
            </button>
          )}
          {order.status === "PREPARING" && (
            <button
              className="sender ready-btn"
              onClick={() => handleMarkReady(order.id)}
              disabled={loadingOrderId === order.id}
            >
              {loadingOrderId === order.id ? "Updating..." : "Mark Ready"}
            </button>
          )}
          {order.status === "READY" && (
            <span className="ready-badge">✅ Ready for Pickup</span>
          )}

          {/* Kitchen Cancel Order Button */}
          {order.status !== "COMPLETED" && order.status !== "CANCELLED" && (
            <button
              className="sender cancel-btn-kitchen"
              onClick={() => handleCancelOrder(order.id)}
              disabled={loadingOrderId === order.id}
              title="Cancel this order"
            >
              {loadingOrderId === order.id ? "Cancelling..." : "Cancel"}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="dash">
      <Header pageName={"kitchen"} />

      {/* Connection and Error Status */}
      {!isConnected && (
        <div className="connection-warning">
          ⚠️ Not connected to server. Real-time updates may not work.
        </div>
      )}

      {statusError && <div className="status-error">{statusError}</div>}

      <div className="activities">
        {/* Orders Pending Section */}
        <div className="active-display orders">
          <header>
            Pending Orders
            {pendingOrders.length > 0 && (
              <span className="order-count pending-count">
                {pendingOrders.length}
              </span>
            )}
          </header>
          <section className="active-orders">
            {pendingOrders.length === 0 ? (
              <div className="empty-orders">
                <p>No pending orders</p>
              </div>
            ) : (
              pendingOrders.map((order) => renderOrderItem(order))
            )}
          </section>
        </div>

        {/* Kitchen In Progress Section */}
        <div className="active-display kitchen">
          <header>
            Being Prepared
            {preparingOrders.length > 0 && (
              <span className="order-count preparing-count">
                {preparingOrders.length}
              </span>
            )}
          </header>
          <section className="active-kitchen">
            {preparingOrders.length === 0 ? (
              <div className="empty-orders">
                <p>No orders being prepared</p>
              </div>
            ) : (
              preparingOrders.map((order) => renderOrderItem(order))
            )}
          </section>
        </div>

        {/* Ready Orders Section */}
        <div className="active-display ready">
          <header>
            Ready for Pickup
            {readyOrders.length > 0 && (
              <span className="order-count ready-count">
                {readyOrders.length}
              </span>
            )}
          </header>
          <section className="active-ready">
            {readyOrders.length === 0 ? (
              <div className="empty-orders">
                <p>No ready orders</p>
              </div>
            ) : (
              readyOrders.map((order) => renderOrderItem(order))
            )}
          </section>
        </div>
      </div>

      {/* Stats Footer */}
      <div className="kitchen-stats">
        <div className="stat-item">
          <span className="stat-label">Total Pending:</span>
          <span className="stat-value">{pendingOrders.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Being Prepared:</span>
          <span className="stat-value">{preparingOrders.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Ready for Pickup:</span>
          <span className="stat-value">{readyOrders.length}</span>
        </div>
        <div
          className={`stat-item connection-status ${isConnected ? "connected" : "disconnected"}`}
        >
          <span className="status-indicator"></span>
          <span className="stat-label">
            {isConnected ? "Connected" : "Disconnected"}
          </span>
        </div>
      </div>
    </div>
  );
}
