import { useContext } from "react";
import { MenuContext } from "../context/MenuContext";

export default function Categories() {
  const { category, errorCate, loadingCate, activeId, setActiveId } =
    useContext(MenuContext);

  if (loadingCate) return <div>Loading categories...</div>;
  if (errorCate) return <div>Error: {errorCate}</div>;
  return (
    <section className="categories">
      {category.map((cate) => (
        <button
          onClick={() => setActiveId(cate.id)}
          key={cate.id}
          className={cate.id === activeId ? "category active-cate" : "category"}
        >
          {cate.name}
        </button>
      ))}
    </section>
  );
}
