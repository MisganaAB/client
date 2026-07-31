import AmountStepper from "./AmountStepper";

export default function CartItem({ id, name, min, max,price }) {
  return (
    <div className="cart-item">
      <div className="item-info">
        <img
          className="cart-img"
          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSGQ0hqXlm60A5zPupoyw_vp-JPWsysWNDBLS3-2hZX3A&s=10"
          alt="ham"
        />
        <div className="cart-desc">
          <h5>{name}</h5>
          <h6>{price} birr</h6>
        </div>
      </div>

      <div className="cart-quantity">
        <AmountStepper id={id} min={min} max={max} />
      </div>
    </div>
  );
}
