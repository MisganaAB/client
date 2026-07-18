import cart from "../../public/cart.svg";
import lightmode from "../../public/lightmode.svg";
import dark from "../../public/dark.svg";
import { useState } from "react";

export default function Navbar() {
  const [mode, setMode] = useState(false);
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
        <button className="cart">
          <img src={cart} alt="cart" />
          <p>2</p>
        </button>
      </div>
    </nav>
  );
}
