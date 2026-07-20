import { useContext } from "react";
import { CartContext } from "../context/CartContext";

export default function AmountStepper({ id, min = 1, max = 10 }) {
  const { cart, handleIncrement, handleDecrement, handleInputChange } =
    useContext(CartContext);

  return (
    <div className="quantity-container">
      <button
        type="button"
        onClick={() => handleDecrement(id)}
        disabled={!cart[id]}
        className="decre-btn"
      >
        &minus;
      </button>

      <input
        type="number"
        value={cart[id] || ""}
        onChange={(e) => handleInputChange(e, id)}
        min={min}
        max={max}
        readOnly
        className="amt-input"
      />

      <button
        type="button"
        onClick={() => handleIncrement(id)}
        disabled={(cart[id] || 0) >= max}
        className="incre-btn"
      >
        +
      </button>
    </div>
  );
}
