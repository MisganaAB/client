import { useContext } from "react";
import FoodItem from "./FoodItem";
import { MenuContext } from "../context/MenuContext";

export default function MenuList({ activeCategoryId }) {
  const { menuItems, category, loading, error } = useContext(MenuContext);

  if (loading) return <div>Loading menu...</div>;
  if (error) return <div>Error: {error}</div>;

  const targetCategory = activeCategoryId || category?.[0]?.id;
  const menuFilter = targetCategory
    ? (menuItems || []).filter((item) => item.category_id === targetCategory)
    : (menuItems || []);

  if (!menuFilter || menuFilter.length === 0) {
    return <div style={{ padding: "40px", textAlign: "center", color: "#666" }}>No menu items available for this category.</div>;
  }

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
    </div>
  );
}
