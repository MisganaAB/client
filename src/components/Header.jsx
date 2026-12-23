import ThemSwitch from "./ThemeSwitch";
import ham from "../assets/hamburger.svg";
import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";

export default function Header({ pageName }) {
  const { showNav, setShowNav } = useContext(ThemeContext);

  function handleName() {
    if (pageName === "dashboard") return <h3>System Administration</h3>;
    if (pageName === "kitchen") return <h3>Kitchen View</h3>;
    if (pageName === "cashier") return <h3>Cashier's View</h3>;
  }
  return (
    <header>
      <div className="ham-name">
        <img
          onClick={() => setShowNav(!showNav)}
          src={ham}
          alt="ham"
          className="ham"
        />
        {handleName()}
      </div>
      <ThemSwitch />
    </header>
  );
}
