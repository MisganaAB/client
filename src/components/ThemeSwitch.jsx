import { useState, useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import lightmode from "../../public/lightmode.svg";
import dark from "../../public/dark.svg";
export default function ThemSwitch() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [mode, setMode] = useState(theme);

  return (
    <div className="form-check form-switch">
      {/* <input
        className="form-check-input"
        type="checkbox"
        role="switch"
        id="switchCheckChecked"
        checked={mode === "dark" ? true : false}
        onChange={() => {
        }}
        /> */}
      <label
        onClick={() => {
          setMode(() => (mode === "light" ? "dark" : "light"));
          toggleTheme();
        }}
        className="form-check-label"
        htmlFor="switchCheckChecked"
      >
        <img
          src={mode === "dark" ? lightmode : dark}
          alt={mode === "light" ? "light" : "dark"}
        />
      </label>
    </div>
  );
}
