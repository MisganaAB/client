import { useState } from "react";
import { useOrderSocket } from "../hooks/useOrderSocket";
import Header from "./Header";
import "./Cashier.css";

export default function Cashier() {
  const { readyOrders, orders, acceptPayment, isConnected, socketError } =
    useOrderSocket();

  const [loadingOrderId, setLoadingOrderId] = useState(null);
  const [paymentError, setPaymentError] = useState(null);
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("cash");
  const [paymentHistory, setPaymentHistory] = useState([]);

  // Get full order details
  const getOrderDetails = (orderId) => {
    return orders.find((o) => o.id === orderId) || readyOrders.find((o) => o.id === orderId);
  };

  // Calculate order total
  const calculateOrderTotal = (orderDetails) => {
    if (!orderDetails) return 0;
    if (orderDetails.total_price !== undefined && orderDetails.total_price !== null) {
      return Number(orderDetails.total_price);
    }
    const items = orderDetails.items || orderDetails.order_items || [];
    return items.reduce((sum, item) => {
      const price = item.menuItem?.price || item.menu_items?.price || item.price || 0;
      return sum + Number(price) * (Number(item.quantity) || 1);
    }, 0);
  };

  // Handle payment acceptance
  const handleAcceptPayment = async (orderId) => {
    try {
      setLoadingOrderId(orderId);
      setPaymentError(null);
      setPaymentSuccess(null);

      const orderDetails = getOrderDetails(orderId);
      if (!orderDetails) {
        throw new Error("Order not found");
      }

      const amount = calculateOrderTotal(orderDetails);

      // Process payment
      await acceptPayment(orderId, amount, selectedPaymentMethod);

      // Add to payment history
      setPaymentHistory((prev) => [
        {
          id: orderId,
          amount,
          method: selectedPaymentMethod,
          timestamp: new Date(),
          tableNumber: orderDetails.tableNumber,
        },
        ...prev,
      ]);

      setPaymentSuccess(
        `Payment of ${amount} birr accepted for Order #${orderId}`,
      );

      // Clear success message after 3 seconds
      setTimeout(() => {
        setPaymentSuccess(null);
      }, 3000);
    } catch (error) {
      console.error("Payment error:", error);
      setPaymentError(error.message || "Failed to process payment");
    } finally {
      setLoadingOrderId(null);
    }
  };

  return (
    <div className="dash">
      <Header pageName={"cashier"} />

      {/* Connection and Error Status */}
      {!isConnected && (
        <div className="connection-warning">
          ⚠️ Not connected to server. Payments may not be processed.
        </div>
      )}

      {socketError && <div className="payment-error">Error: {socketError}</div>}

      {paymentError && <div className="payment-error">{paymentError}</div>}

      {paymentSuccess && (
        <div className="payment-success">{paymentSuccess}</div>
      )}

      <div className="cashier-container">
        {/* Main Payment Section */}
        <div className="payment-section">
          <div className="section-header">
            <h2>Pending Payments</h2>
            <span className="order-count">{readyOrders.length}</span>
          </div>

          {readyOrders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💳</div>
              <p>No ready orders awaiting payment</p>
            </div>
          ) : (
            <div className="orders-grid">
              {readyOrders.map((order) => {
                const orderDetails = getOrderDetails(order.id) || order;
                if (!orderDetails) return null;

                const totalAmount = calculateOrderTotal(orderDetails);

                return (
                  <div key={order.id} className="payment-card">
                    {/* Order Header */}
                    <div className="payment-header">
                      <div className="order-badge">
                        <span className="badge-title">Order</span>
                        <span className="badge-number">#{order.id}</span>
                      </div>
                      <div className="table-info">
                        <span className="table-label">Table</span>
                        <span className="table-number">
                          {orderDetails.tableNumber}
                        </span>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="order-details">
                      <div className="items-list">
                        {(orderDetails.items || orderDetails.order_items || []).map((item, idx) => (
                          <div key={idx} className="item-row">
                            <span className="item-info">
                              {item.menuItem?.name || item.name || "Item"} x{item.quantity}
                            </span>
                            <span className="item-subtotal">
                              {(item.menuItem?.price || item.price || 0) * item.quantity} br
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Total */}
                      <div className="total-row">
                        <span className="total-label">Total Amount</span>
                        <span className="total-amount">{totalAmount} birr</span>
                      </div>
                    </div>

                    {/* Payment Method Selection */}
                    <div className="payment-method">
                      <label className="method-label">Payment Method:</label>
                      <select
                        value={selectedPaymentMethod}
                        onChange={(e) =>
                          setSelectedPaymentMethod(e.target.value)
                        }
                        className="method-select"
                        disabled={loadingOrderId === order.id}
                      >
                        <option value="cash">💰 Cash</option>
                        <option value="card">💳 Card</option>
                        <option value="mobile">📱 Mobile Payment</option>
                      </select>
                    </div>

                    {/* Action Button */}
                    <button
                      className="accept-payment-btn"
                      onClick={() => handleAcceptPayment(order.id)}
                      disabled={loadingOrderId === order.id}
                    >
                      {loadingOrderId === order.id ? (
                        <>
                          <span className="spinner"></span> Processing...
                        </>
                      ) : (
                        <>✓ Accept Payment ({totalAmount} br)</>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Payment History Sidebar */}
        <div className="history-section">
          <div className="section-header">
            <h2>Payment History</h2>
            <span className="history-count">{paymentHistory.length}</span>
          </div>

          {paymentHistory.length === 0 ? (
            <div className="empty-history">
              <p>No payments recorded yet</p>
            </div>
          ) : (
            <div className="history-list">
              {paymentHistory.map((payment) => (
                <div key={payment.id} className="history-item">
                  <div className="history-header">
                    <span className="order-id">Order #{payment.id}</span>
                    <span className="payment-badge">
                      {payment.method === "cash" && "💰"}
                      {payment.method === "card" && "💳"}
                      {payment.method === "mobile" && "📱"}
                    </span>
                  </div>
                  <div className="history-details">
                    <span className="table-ref">
                      Table {payment.tableNumber}
                    </span>
                    <span className="time">
                      {payment.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="amount-row">
                    <span className="amount-label">Amount:</span>
                    <span className="amount-value">{payment.amount} br</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Stats Footer */}
      <div className="cashier-stats">
        <div className="stat-item">
          <span className="stat-label">Awaiting Payment:</span>
          <span className="stat-value">{readyOrders.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Payments Today:</span>
          <span className="stat-value">{paymentHistory.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Total Revenue:</span>
          <span className="stat-value">
            {paymentHistory.reduce((sum, p) => sum + p.amount, 0)} br
          </span>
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
