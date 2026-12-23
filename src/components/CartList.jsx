import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import { MenuContext } from "../context/MenuContext";
import { useOrderSocket } from "../hooks/useOrderSocket";
import { api } from "../services/api";
import CartItem from "./CartItem";

export default function CartList() {
  const navigate = useNavigate();
  const { cart, totalPrice, clearCart } = useContext(CartContext);
  const { menuItems } = useContext(MenuContext);
  const { submitOrder, isConnected, socketError } = useOrderSocket();

  const [availableTables, setAvailableTables] = useState([]);
  const [tableNumber, setTableNumber] = useState(() => {
    return localStorage.getItem("tableNumber") || "1";
  });
  const [customerNote, setCustomerNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadTables() {
      try {
        const res = await api.getAvailableTables();
        const tables = res.data?.tables || res.data || [];
        if (!cancelled && Array.isArray(tables) && tables.length > 0) {
          setAvailableTables(tables);
          const savedTable = localStorage.getItem("tableNumber");
          if (!savedTable) {
            setTableNumber("1");
            localStorage.setItem("tableNumber", "1");
          }
        }
      } catch (err) {
        console.warn("Could not load available tables:", err.message);
      }
    }
    loadTables();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleConfirmOrder = async () => {
    try {
      setIsSubmitting(true);
      setSubmitError(null);

      // Submit the order
      const order = await submitOrder(cart, tableNumber, customerNote);

      console.log("Order submitted successfully:", order);
      setOrderSuccess(true);
      if (clearCart) {
        clearCart();
      }

      // Redirect immediately to the table home page where status modal is displayed
      const tableToken = localStorage.getItem("tableToken");
      navigate(tableToken ? `/table/${encodeURIComponent(tableToken)}` : "/");
    } catch (error) {
      console.error("Failed to submit order:", error);
      setSubmitError(
        error.message || "Failed to submit order. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="cart-list">
      <div className="menu-list">
        {Object.keys(cart).length !== 0 &&
          menuItems.map((e) => {
            if (e.id && `${e.id}` in cart) {
              return (
                <CartItem
                  key={e.id}
                  id={e.id}
                  name={e.name}
                  price={e.price}
                  img={e.image_url}
                />
              );
            }
          })}
      </div>

      {/* Checkout Section */}
      <div className="cart-checkout">
        {/* Table & Order Notes Fields */}
        <div className="cart-order-fields">
          <div className="cart-field-group table-number-group">
            <label htmlFor="table-number-select">Table</label>
            {availableTables.length > 0 ? (
              <select
                id="table-number-select"
                value={tableNumber}
                onChange={(e) => {
                  const val = e.target.value;
                  setTableNumber(val);
                  localStorage.setItem("tableNumber", val);
                }}
                className="cart-table-input"
              >
                {availableTables.map((t) => (
                  <option key={t.id || t.table_number} value={String(t.table_number)}>
                    Table {t.table_number}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="table-number-input"
                type="number"
                min="1"
                value={tableNumber}
                onChange={(e) => {
                  const val = e.target.value;
                  setTableNumber(val);
                  if (val) localStorage.setItem("tableNumber", val);
                }}
                required
                className="cart-table-input"
                placeholder="Table #"
              />
            )}
          </div>
          <div className="cart-field-group note-group">
            <label htmlFor="customer-note-input">Special Instructions (optional)</label>
            <input
              id="customer-note-input"
              type="text"
              placeholder="e.g. no onions, extra spicy"
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              className="cart-note-input"
            />
          </div>
        </div>

        {/* Socket Status Notice (Informational, does not block orders) */}
        {!isConnected && (
          <div className="socket-status-warning">
            ℹ️ Offline live updates. Your order will still be submitted via network.
          </div>
        )}

        {/* Error Messages */}
        {submitError && <div className="error-message">{submitError}</div>}
        {socketError && !submitError && <div className="error-message">{socketError}</div>}

        {/* Success Message */}
        {orderSuccess && (
          <div className="success-message">
            ✅ Order submitted successfully! Redirecting...
          </div>
        )}

        {/* Confirm Order Button */}
        <button
          className="confirm-order-btn"
          onClick={handleConfirmOrder}
          disabled={isSubmitting || Object.keys(cart).length === 0}
          title={
            Object.keys(cart).length === 0
              ? "Add items to cart first"
              : "Click to confirm your order"
          }
        >
          {isSubmitting ? (
            <>
              <span className="spinner"></span> Submitting Order...
            </>
          ) : (
            `Confirm Order - ${totalPrice} birr`
          )}
        </button>

        {/* Total Price Info */}
        <div className="order-info">
          <p className="info-text">
            {isSubmitting && "Processing your order..."}
            {orderSuccess && "Order submitted successfully!"}
            {!isSubmitting && !orderSuccess && `Ordering for Table ${tableNumber || 1}`}
          </p>
        </div>
      </div>
    </div>
  );
}
