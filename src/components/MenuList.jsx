import {  useContext } from "react";
import FoodItem from "./FoodItem";
import { MenuContext } from "../context/MenuContext";
import Login from "./Login";

export default function MenuList({ activeCategoryId }) {
  const {menuItems,loading, error } = useContext(MenuContext);

  if (loading) return <div>Loading menu...</div>;
  if (error) return <div>Error: {error}</div>;
  const menuFilter = menuItems && menuItems.filter(
    (item) => item.category_id === activeCategoryId,
  );

  return (
    <div className="menu-list">
      {menuFilter.map((item) => {
        return (
          <FoodItem
            key={item.id}
            id={item.id}
            name={item.name}
            img={item.image_url}
            desc={item.description}
            price={item.price}
          />
        );
      })}
      <Login />
    </div>
  );
}
