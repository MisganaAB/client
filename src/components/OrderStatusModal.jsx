import { useContext, useEffect, useRef, useState } from "react";
import { OrderSocketContext } from "../context/OrderSocketContext";
import "./OrderStatusModal.css";

export default function OrderStatusModal() {
  const {
    activeOrder,
    setActiveOrder,
    isStatusModalOpen,
    closeStatusModal,
    dismissReadyOrder,
    cancelCustomerOrder,
    tableOrders,
    activeTableOrders,
  } = useContext(OrderSocketContext);

  const dialogRef = useRef(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState(null);
  const [readyCountdown, setReadyCountdown] = useState(15);

  const status = (activeOrder?.status || "PENDING").toUpperCase();

  // Auto-dismiss countdown when status is READY
  useEffect(() => {
    if (status !== "READY" || !isStatusModalOpen || !activeOrder?.id) {
      setReadyCountdown(15);
      return;
    }

    const timer = setInterval(() => {
      setReadyCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          dismissReadyOrder(activeOrder.id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [status, isStatusModalOpen, activeOrder?.id, dismissReadyOrder]);

  // Sync native <dialog> with React state
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isStatusModalOpen && activeOrder) {
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          // If already open or showModal fails in unsupported test runner
        }
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
    }
  }, [isStatusModalOpen, activeOrder]);

  if (!activeOrder) return null;

  const orderItems = activeOrder.items || activeOrder.order_items || [];
  const tableNum =
    activeOrder.tableNumber ??
    activeOrder.restaurant_tables?.table_number ??
    activeOrder.table_number ??
    "1";

  // Step definitions
  const steps = [
    { key: "PENDING", label: "Received", icon: "⏳" },
    { key: "PREPARING", label: "In Kitchen", icon: "👨‍🍳" },
    { key: "READY", label: "Ready", icon: "🔔" },
    { key: "COMPLETED", label: "Completed", icon: "✅" },
  ];

  const getStepIndex = (s) => {
    switch (s) {
      case "PENDING":
        return 0;
      case "PREPARING":
        return 1;
      case "READY":
        return 2;
      case "COMPLETED":
        return 3;
      default:
        return -1;
    }
  };

  const currentStepIdx = getStepIndex(status);

  // Unified close: when READY, closing marks the order acknowledged/dismissed
  const handleClose = () => {
    if (status === "READY") {
      dismissReadyOrder(activeOrder.id);
    } else {
      closeStatusModal();
    }
  };

  // Handle light-dismiss on backdrop click
  const handleDialogClick = (e) => {
    if (e.target === dialogRef.current) {
      handleClose();
    }
  };

  // Handle native ESC key cancel
  const handleCancelEvent = (e) => {
    e.preventDefault();
    handleClose();
  };

  // Handle order cancellation
  const handleCancelOrder = async () => {
    if (!window.confirm("Are you sure you want to cancel this order?")) {
      return;
    }

    try {
      setIsCancelling(true);
      setCancelError(null);
      await cancelCustomerOrder(activeOrder.id);
    } catch (err) {
      setCancelError(
        err.message || "Failed to cancel order. Please ask our staff.",
      );
    } finally {
      setIsCancelling(false);
    }
  };

  const handleStartNewOrder = () => {
    // If there is another active meal in the kitchen or ready, switch to it!
    const otherActive = (tableOrders || []).find(
      (o) =>
        o.id !== activeOrder?.id &&
        ["PENDING", "PREPARING", "READY"].includes(
          (o.status || "").toUpperCase(),
        ),
    );
    if (otherActive) {
      setActiveOrder(otherActive);
      try {
        localStorage.setItem("activeOrder", JSON.stringify(otherActive));
      } catch {}
    } else {
      setActiveOrder(null);
      try {
        localStorage.removeItem("activeOrder");
        localStorage.removeItem("tableOrders");
      } catch {}
      closeStatusModal();
    }
  };

  const otherActiveOrder = (tableOrders || []).find(
    (o) =>
      o.id !== activeOrder?.id &&
      ["PENDING", "PREPARING", "READY"].includes(
        (o.status || "").toUpperCase(),
      ),
  );

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      className="order-status-dialog"
      onClick={handleDialogClick}
      onCancel={handleCancelEvent}
    >
      <div className="order-status-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="status-modal-header">
          <div className="status-header-text">
            <h3>Order Status</h3>
            <div className="status-badges">
              <span className="table-badge">Table #{tableNum}</span>
              <span className="order-badge">#{activeOrder.id}</span>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={handleClose}
            aria-label="Close status dialog"
          >
            &times;
          </button>
        </div>

        {/* Active table orders switcher (if multiple meals are active) */}
        {activeTableOrders && activeTableOrders.length > 1 && (
          <div className="status-order-tabs">
            <span className="order-tabs-label">Your Active Orders:</span>
            <div className="order-tabs-list">
              {activeTableOrders.map((ord) => {
                const isSelected = ord.id === activeOrder.id;
                const ordSt = (ord.status || "").toUpperCase();
                return (
                  <button
                    key={ord.id}
                    type="button"
                    className={`order-tab-chip ${isSelected ? "selected" : ""}`}
                    onClick={() => setActiveOrder(ord)}
                  >
                    <span className="chip-id">#{ord.id}</span>
                    <span className="chip-badge">
                      {ordSt === "PREPARING" && "👨‍🍳 Kitchen"}
                      {ordSt === "PENDING" && "⏳ Pending"}
                      {ordSt === "READY" && "🔔 Ready"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Status Tracker */}
        {status === "CANCELLED" ? (
          <div className="status-cancelled-banner">
            <span className="cancelled-icon">❌</span>
            <div>
              <strong>Order Cancelled</strong>
              <p>This order has been cancelled.</p>
            </div>
          </div>
        ) : (
          <div className="status-stepper">
            {steps.map((st, idx) => {
              const isPast = idx < currentStepIdx;
              const isCurrent = idx === currentStepIdx;
              return (
                <div
                  key={st.key}
                  className={`stepper-step ${isPast ? "completed" : ""} ${
                    isCurrent ? "active" : ""
                  }`}
                >
                  <div className="step-circle">
                    {isPast ? "✓" : st.icon}
                  </div>
                  <span className="step-label">{st.label}</span>
                  {idx < steps.length - 1 && (
                    <div
                      className={`step-line ${
                        idx < currentStepIdx ? "filled" : ""
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Live Status Message Card */}
        <div className={`status-msg-card ${status.toLowerCase()}`}>
          {status === "PENDING" && (
            <>
              <div className="msg-title">⏳ Waiting for the kitchen</div>
              <p className="msg-body">
                Your order is currently queued. You can add more items from the menu
                or cancel before the kitchen starts cooking!
              </p>
            </>
          )}
          {status === "PREPARING" && (
            <>
              <div className="msg-title">👨‍🍳 In the Kitchen</div>
              <p className="msg-body">
                The chefs are now preparing your meal! Cancellation is closed
                since cooking is already underway.
              </p>
            </>
          )}
          {status === "READY" && (
            <>
              <div className="msg-title">🔔 Ready for Pickup!</div>
              <p className="msg-body">
                Your food is freshly prepared and ready to pick up!
              </p>
              <div className="ready-timer-hint">
                Closing automatically in {readyCountdown}s
              </div>
            </>
          )}
          {status === "COMPLETED" && (
            <>
              <div className="msg-title">✅ Order Completed</div>
              <p className="msg-body">Thank you for dining with us!</p>
            </>
          )}
          {status === "CANCELLED" && (
            <>
              <div className="msg-title">Order Cancelled</div>
              <p className="msg-body">
                You can start a new order anytime from the menu.
              </p>
            </>
          )}
        </div>

        {cancelError && <div className="cancel-error">{cancelError}</div>}

        {/* Order Items Breakdown */}
        <div className="modal-items-section">
          <h4>Items Ordered ({orderItems.length})</h4>
          <div className="modal-items-list">
            {orderItems.map((item, idx) => {
              const name =
                item.menuItem?.name || item.name || item.menu_items?.name || "Item";
              const price =
                Number(item.menuItem?.price || item.price || 0);
              const qty = item.quantity || 1;
              return (
                <div key={idx} className="modal-item-row">
                  <div className="item-name-qty">
                    <span className="item-qty">{qty}x</span>
                    <span className="item-name">{name}</span>
                  </div>
                  <div className="item-price">
                    {(price * qty).toFixed(2)} br
                  </div>
                </div>
              );
            })}
          </div>

          <div className="modal-total-row">
            <span>Total Amount:</span>
            <strong>
              {Number(activeOrder.total_price || activeOrder.totalPrice || 0).toFixed(2)} br
            </strong>
          </div>

          {activeOrder.customer_note && (
            <div className="modal-note-box">
              <span className="note-label">Note:</span> {activeOrder.customer_note}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="modal-actions">
          {status === "PENDING" && (
            <button
              type="button"
              className="action-btn cancel-btn"
              onClick={handleCancelOrder}
              disabled={isCancelling}
            >
              {isCancelling ? "Cancelling..." : "Cancel Order"}
            </button>
          )}

          {status === "PREPARING" && (
            <div className="cant-cancel-hint">
              🔒 In kitchen — cannot cancel
            </div>
          )}

          {status === "READY" ? (
            <button
              type="button"
              className="action-btn ready-btn"
              onClick={() => dismissReadyOrder(activeOrder.id)}
            >
              ✓ Got It / Pick Up
            </button>
          ) : status === "CANCELLED" ? (
            <button
              type="button"
              className="action-btn primary-btn"
              onClick={handleStartNewOrder}
            >
              {otherActiveOrder
                ? `View Order #${otherActiveOrder.id} (${(otherActiveOrder.status || "").toUpperCase() === "PREPARING" ? "In Kitchen" : otherActiveOrder.status})`
                : "Start New Order"}
            </button>
          ) : (
            <button
              type="button"
              className="action-btn primary-btn"
              onClick={handleClose}
            >
              {status === "PENDING" ? "+ Add More Items" : "Close"}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}