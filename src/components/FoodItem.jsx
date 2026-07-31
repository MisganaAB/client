import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import AmountStepper from "./AmountStepper";

export default function FoodItem({ id, name, img, desc, price }) {
  const { cart, handleIncrement } = useContext(CartContext);

  const quantity = cart[id] || 0;

  return (
    <div className="card">
      <img src={img} className="card-img-top" alt={name} />

      <div className="card-body">
        <div className="name-price">
          <h5 className="card-title">{name}</h5>
          <h5 className="price">{price} birr</h5>
        </div>

        <p className="card-text">{desc}</p>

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
