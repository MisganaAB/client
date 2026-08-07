import CartList from "../components/CartList";
import back from "../assets/back.svg";
import { Link } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import { useContext } from "react";
import EmptyMessage from "../components/EmptyMessage";

export default function Cart() {
  const { totalPrice } = useContext(CartContext);

  return (
    <>
      <div className="total">
        <div className="back">
          <Link to="/" className="back-btn">
            <img src={back} className="back-icon" />
          </Link>
          <h3>Your Order</h3>
        </div>
          {/* <h3 className="price">{totalPrice} birr</h3> */}
      </div>
      {totalPrice ? (
        <CartList />
      ) : (
        <EmptyMessage message={"Your cart is empty"} linkTo={""} />
      )}
    </>
  );
}
