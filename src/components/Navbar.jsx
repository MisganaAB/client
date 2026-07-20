import cart_svg from "../../public/cart.svg";
import lightmode from "../../public/lightmode.svg";
import dark from "../../public/dark.svg";
import { useContext, useState } from "react";
import { CartContext } from "../context/CartContext";

export default function Navbar() {
  const [mode, setMode] = useState(false);
  const { cart } = useContext(CartContext);
  return (
    <nav>
      <div className="logo">OFSits</div>
      <div className="cart-mode-container">
        <button className="mode" onClick={() => setMode(!mode)}>
          <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              id="switchCheckChecked"
            />
            <label className="form-check-label" htmlFor="switchCheckChecked">
              <img
                src={mode ? dark : lightmode}
                alt={mode ? "dark" : "light"}
              />
            </label>
          </div>{" "}
        </button>
        <a href="../pages/cart.jsx"></a>
        {Object.entries(cart).length === 0 ? (
          ""
        ) : (
          <button className="cart">
            <img src={cart_svg} alt="cart" />
            <p>{Object.entries(cart).length}</p>
          </button>
        )}
      </div>
    </nav>
  );
}
