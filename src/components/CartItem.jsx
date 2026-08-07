import AmountStepper from "./AmountStepper";

export default function CartItem({ id, name, min, max, price, img }) {
  return (
    <div className="cart-item">
      <div className="item-info">
        <img className="cart-img" src={img} alt="ham" />
        <div className="quant-cart">
          <div className="cart-desc">
            <h5>{name}</h5>
            <h6 className="price">{price} br</h6>
          </div>
          <div className="cart-quantity">
            <AmountStepper id={id} min={min} max={max} />
          </div>
        </div>
      </div>
    </div>
  );
}
