// import { useContext } from "react";

export default function AdminFoodItem({ id, name, img, desc, price }) {
  return (
    <div id={id} className="card">
      <img src={img} className="card-img-top" alt={name} />

      <div className="card-body">
        <div className="name-price">
          <h5 className="card-title">{name}</h5>
          <h5 className="price">{price} birr</h5>
        </div>

        <p className="card-text">{desc}</p>
      </div>
      <div className="card-actions">
        <div className="edit-del">
          <button className="action edit">edit</button>{" "}
          <button className="action delete">delete</button>
        </div>
        <button class="hider">hide</button>
      </div>
    </div>
  );
}
