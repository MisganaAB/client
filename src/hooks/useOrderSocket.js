import { useContext } from "react";
import { OrderSocketContext } from "../context/OrderSocketContext";

/**
 * Custom hook to access OrderSocket context throughout the app
 *
 * Usage:
 * const { submitOrder, orders, isConnected } = useOrderSocket();
 */
export function useOrderSocket() {
  const context = useContext(OrderSocketContext);

  if (!context) {
    throw new Error(
      "useOrderSocket must be used within an OrderSocketProvider. " +
        "Make sure OrderSocketProvider wraps your component tree.",
    );
  }

  return context;
}

export default useOrderSocket;
