import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import AmountStepper from "./AmountStepper";

export default function FoodItem({ id, name }) {
  const { cart, handleIncrement } = useContext(CartContext);

  const quantity = cart[id] || 0;

  return (
    <div className="card" style={{ width: "18rem", minWidth: "18rem" }}>
      <img
        src="https://images.pexels.com/photos/7696496/pexels-photo-7696496.jpeg?auto=compress&cs=tinysrgb&h=350"
        className="card-img-top"
        alt={name}
      />

      <div className="card-body">
        <div className="name-price">
          <h5 className="card-title">{name}</h5>
          <h5 className="price">$50.01</h5>
        </div>

        <p className="card-text">
          Some quick example text to build on the card title and make up the
          bulk of the card’s content.
        </p>

        {quantity > 0 ? (
          <div className="itemCount">
            <AmountStepper id={id} />
          </div>
        ) : (
          <button className="add-item" onClick={() => handleIncrement(id)}>
            + Add to Order
          </button>
        )}
      </div>
    </div>
  );
}
