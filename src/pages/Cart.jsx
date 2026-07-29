import CartList from "../components/CartList";
import Navbar from "../components/Navbar";
import back from "../assets/back.svg";
import { Link } from "react-router-dom";

export default function Cart() {
  return (
    <>
      <Navbar />
      <div className="total">
        <div className="back">
          <Link to="/" className="back-btn">
            <img src={back} className="back-icon" />
          </Link>
          <h3>Your Order</h3>
        </div>
        <h3 className="price">340 birr</h3>
      </div>
      <CartList />
    </>
  );
}
