import cart_svg from "../../public/cart.svg";
import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import { Link } from "react-router-dom";
import ThemSwitch from "./ThemeSwitch";

export default function Navbar() {
  const { cart } = useContext(CartContext);
  return (
    <nav>
      <div className="logo">OFSits</div>
      <div className="cart-mode-container">
        {/* <button className="mode" onClick={() => setMode(!mode)}> */}
        <ThemSwitch /> {/* </button> */}
        <a href="../pages/cart.jsx"></a>
        {Object.entries(cart).length === 0 ? (
          ""
        ) : (
          <Link to="/cart" className="cart">
            <img src={cart_svg} alt="cart" />
            <h5>$23</h5>
            <p>{Object.entries(cart).length}</p>
          </Link>
        )}
      </div>
    </nav>
  );
}
