import MenuList from "../components/MenuList";

export default function Menu() {
    return (
        <div className="menu">
            <section className="categories">
                <button className="category">Dessert</button>
                <button className="category">Main Dish</button>
                <button className="category">drinks</button>
                <button className="category">Starters</button>
            </section>
            <MenuList />
        </div>
    )
}