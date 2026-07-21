import FoodItem from "./FoodItem";
import { useContext } from "react";
import { CartContext } from "../context/CartContext";

export default function CartList() {
  const { cart } = useContext(CartContext);
  console.log(cart);
  const food = ["fool", "burger", "tibs"];
  return (
    <div className="cart-List">
      <div className="menu-list">
        {food.map((e, i) => {
          if (cart && cart[i] !== undefined) {
            console.log("this line");
            return <FoodItem key={i} id={i} name={e} />;
          }
          console.log("after");
          return;
        })}
      </div>
    </div>
  );
}
