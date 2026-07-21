import cart_svg from "../../public/cart.svg";
import lightmode from "../../public/lightmode.svg";
import dark from "../../public/dark.svg";
import { useContext, useState } from "react";
import { CartContext } from "../context/CartContext";
import { ThemeContext } from "../context/ThemeContext";
import { Link } from "react-router-dom";

export default function Navbar() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [mode, setMode] = useState(theme);
  const { cart } = useContext(CartContext);
  return (
    <nav>
      <div className="logo">OFSits</div>
      <div className="cart-mode-container">
        {/* <button className="mode" onClick={() => setMode(!mode)}> */}
        <div className="form-check form-switch">
          <input
            className="form-check-input"
            type="checkbox"
            role="switch"
            id="switchCheckChecked"
            checked={mode === "dark" ? true : false}
            onChange={() => {
              setMode(() => (mode === "light" ? "dark" : "light"));
              toggleTheme();
            }}
          />
          <label className="form-check-label" htmlFor="switchCheckChecked">
            <img
              src={mode === "dark" ? lightmode : dark}
              alt={mode === "light" ? "light" : "dark"}
            />
          </label>
        </div>{" "}
        {/* </button> */}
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
