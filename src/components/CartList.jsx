import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import { MenuContext } from "../context/MenuContext";
import CartItem from "./CartItem";

export default function CartList() {
  const { cart } = useContext(CartContext);
  const { menuItems } = useContext(MenuContext);
  return (
    <div className="cart-List">
      <div className="menu-list">
        {Object.keys(cart).length !== 0 &&
          menuItems.map((e) => {
            if (e.id && `${e.id}` in cart) {
              return (
                <CartItem
                  key={e.id}
                  id={e.id}
                  name={e.name}
                  price={e.price}
                  img={e.image_url}
                />
              );
            }
          })}
      </div>
    </div>
  );
}
