import { useState, useEffect } from "react";
import { useOrderSocket } from "../hooks/useOrderSocket";
import "./OrderNotifications.css";

/**
 * Real-time notification component for socket events
 * Shows connection status and order updates
 * Minimal UI that doesn't interfere with existing design
 */
export default function OrderNotifications() {
  const { isConnected, isConnecting, socketError, orderStatusUpdates } =
    useOrderSocket();
  const [notifications, setNotifications] = useState([]);
  const [connectionMessage, setConnectionMessage] = useState("");

  // Handle connection status
  useEffect(() => {
    if (isConnected) {
      setConnectionMessage("");
    } else if (isConnecting) {
      setConnectionMessage("Connecting...");
    } else if (socketError) {
      setConnectionMessage(`Connection error: ${socketError}`);
    } else {
      setConnectionMessage("");
    }
  }, [isConnecting, isConnected, socketError]);

  // Show notifications for order updates
  useEffect(() => {
    const notificationsList = Object.entries(orderStatusUpdates).map(
      ([orderId, status]) => ({
        id: `${orderId}-${Date.now()}`,
        orderId,
        status,
        timestamp: new Date(),
      }),
    );

    if (notificationsList.length > 0) {
      setNotifications((prev) => [...prev, ...notificationsList]);

      // Auto-remove notifications after 4 seconds
      const timer = setTimeout(() => {
        setNotifications((prev) =>
          prev.filter((notif) => Date.now() - notif.timestamp < 4000),
        );
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [orderStatusUpdates]);

  return (
    <>
      {/* Connection Status Bar */}
      {connectionMessage && (
        <div
          className={`connection-status ${isConnecting ? "connecting" : "error"}`}
        >
          <span className="status-dot"></span>
          {connectionMessage}
        </div>
      )}

      {/* Notifications Container */}
      <div className="notifications-container">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={`notification notification-${notif.status.toLowerCase()}`}
          >
            <span className="notification-emoji">
              {notif.status === "READY" && "✅"}
              {notif.status === "PREPARING" && "👨‍🍳"}
              {notif.status === "PENDING" && "📝"}
              {notif.status === "COMPLETED" && "🎉"}
            </span>
            <span className="notification-text">
              Order #{notif.orderId} is {notif.status.toLowerCase()}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
