import { useCallback, useContext, useMemo, useState } from "react";
import { CartContext } from "./CartContext";
import { MenuContext } from "./MenuContext";

export default function CartProvider({ children }) {
  const [cart, setCart] = useState({});
  const { menuItems = [] } = useContext(MenuContext);

  const findTotalCost = useCallback(() => {
    const total = Object.keys(cart).reduce((sum, cartItemId) => {
      const item = menuItems.find((m) => String(m.id) === String(cartItemId));
      if (!item) return sum;

      const quantity = Number(cart[cartItemId]) || 0;
      return sum + item.price * quantity * 1.15;
    }, 0);
    return Math.round((total + Number.EPSILON) * 100) / 100;
  }, [cart, menuItems]);

  const totalPrice = useMemo(() => findTotalCost(), [findTotalCost]);

  function clearCart() {
    setCart({});
  }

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
        clearCart,
        totalPrice,
        findTotalCost,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
