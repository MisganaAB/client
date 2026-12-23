import cart_svg from "../../public/cart.svg";
import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import { Link } from "react-router-dom";
import ThemSwitch from "./ThemeSwitch";

export default function Navbar() {
  const { cart, totalPrice } = useContext(CartContext);

  const itemCount = Object.values(cart).reduce(
    (sum, qty) => sum + Number(qty || 0),
    0,
  );

  return (
    <nav>
      <div className="logo">OFSits</div>
      <div className="cart-mode-container">
        <ThemSwitch />
        <a href="../pages/cart.jsx"></a>
        {Object.entries(cart).length === 0 ? (
          ""
        ) : (
          <Link to="/cart" className="cart-tag">
            <img src={cart_svg} alt="cart" />
            <h5 className="cart-tag-price">{totalPrice} br</h5>
            <p>{itemCount}</p>
          </Link>
        )}
      </div>
    </nav>
  );
}
