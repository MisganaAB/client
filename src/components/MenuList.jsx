import FoodItem from "./FoodItem";

export default function MenuList() {
  const food = ["fool", "burger", "tibs"];
  return (
    <div className="menu-list">
      {food.map((e, i) => (
        <FoodItem key={i} id={i} name={e} />
      ))}
    </div>
  );
}
