import { CartContext } from "./CartContext";
import { useState } from "react";

export default function CartProvider({ children }) {
  const [cart, setCart] = useState({});

  function handleIncrement(id) {
    setCart((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }));
  }

  function handleDecrement(id) {
    setCart((prev) => {
      const current = prev[id] || 0;

      if (current <= 1) {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      }

      return {
        ...prev,
        [id]: current - 1,
      };
    });
  }

  function handleInputChange(e, id) {
    const value = parseInt(e.target.value, 10);

    setCart((prev) => {
      if (isNaN(value)) {
        return {
          ...prev,
          [id]: "",
        };
      }

      return {
        ...prev,
        [id]: Math.max(1, Math.min(10, value)),
      };
    });
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        handleIncrement,
        handleDecrement,
        handleInputChange,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}