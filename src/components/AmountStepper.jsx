import { useContext } from "react";
import { CartContext } from "../context/CartContext";

export default function AmountStepper({ id, min = 1, max = 10 }) {
  const {
    cart,
    handleIncrement,
    handleDecrement,
    handleInputChange,
  } = useContext(CartContext);

  return (
    <div className="flex items-center inline-flex border border-gray-300 rounded-lg overflow-hidden bg-white shadow-sm h-10">
      <button
        type="button"
        onClick={() => handleDecrement(id)}
        disabled={cart[id] <= min}
        className="px-3 py-2 text-gray-600 hover:bg-gray-100 active:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
      >
        &minus;
      </button>

      <input
        type="number"
        value={cart[id] || ""}
        onChange={(e) => handleInputChange(e, id)}
        min={min}
        max={max}
        className="w-12 text-center border-none bg-transparent text-gray-800 font-medium focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />

      <button
        type="button"
        onClick={() => handleIncrement(id)}
        disabled={(cart[id] || 0) >= max}
        className="px-3 py-2 text-gray-600 hover:bg-gray-100 active:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
      >
        +
      </button>
    </div>
  );
}