import { useContext } from "react";
import { MenuContext } from "../context/MenuContext";
import Categories from "./Categories";
import AdminFoodItem from "./AdminFoodItem";

export default function AdminMenuList() {
  const { menuItems, category, loading, error, activeId } = useContext(MenuContext);

  if (loading) return <div>Loading menu...</div>;
  if (error) return <div>Error: {error}</div>;

  const targetCategory = activeId || category?.[0]?.id;
  const menuFilter = targetCategory
    ? (menuItems || []).filter((item) => item.category_id === targetCategory)
    : (menuItems || []);

  return (
    <>
      <Categories />
      <div className="admin-menu-list">
        {menuFilter.map((item) => {
          return (
            <AdminFoodItem
              key={item.id}
              id={item.id}
              name={item.name}
              img={item.image_url}
              desc={item.description}
              price={item.price}
            />
          );
        })}
        <div className="plus-item">+</div>
      </div>
    </>
  );
}
