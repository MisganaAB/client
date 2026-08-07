import { createContext, useContext } from "react";

export const CartContext = createContext({
  cart: {},
  totalPrice: 0,
  findTotalCost: () => 0,
  handleIncrement: () => {},
  handleDecrement: () => {},
  handleInputChange: () => {},
});
export const useCart = () => useContext(CartContext);
