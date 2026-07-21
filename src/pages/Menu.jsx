import MenuList from "../components/MenuList";
import Navbar from "../components/Navbar";

export default function Menu() {
  return (
    <>
      <Navbar />
      <div className="menu">
        <section className="categories">
          <button className="category">Dessert</button>
          <button className="category">Main Dish</button>
          <button className="category">drinks</button>
          <button className="category">Starters</button>
        </section>
        <MenuList />
      </div>
    </>
  );
}
