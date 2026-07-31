import { useContext } from "react";
import MenuList from "../components/MenuList";
import Navbar from "../components/Navbar";
import { MenuContext } from "../context/MenuContext";

export default function Menu() {
  const { category, errorCate, loadingCate, activeId, setActiveId } =
    useContext(MenuContext);

  if (loadingCate) return <div>Loading menu...</div>;
  if (errorCate) return <div>Error: {errorCate}</div>;

  return (
    <>
      <Navbar />
      <div className="menu">
        <section className="categories">
          {category.map((cate) => (
            <button
              onClick={() => setActiveId(cate.id)}
              key={cate.id}
              className={
                cate.id === activeId ? "category active-cate" : "category"
              }
            >
              {cate.name}
            </button>
          ))}
        </section>
        {/* Pass the activeId to MenuList to filter the items */}
        <MenuList activeCategoryId={activeId} />
      </div>
    </>
  );
}
