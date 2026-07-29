import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import CartItem from "./CartItem";

export default function CartList() {
  const { cart } = useContext(CartContext);
  const food = ["fool", "burger", "tibs"];
  return (
    <div className="cart-List">
      <div className="menu-list">
        {Object.keys(cart).length !== 0 &&
          food.map((e, i) => {
            if (cart && cart[i] !== undefined) {
              console.log("this line");
              return <CartItem key={i} id={i} name={e} />;
            }
            console.log("after");
            return;
          })}
      </div>
    </div>
  );
}
