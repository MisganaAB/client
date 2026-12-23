import { useState, useEffect } from "react";
import { ThemeContext } from "./ThemeContext";
export default function ThemeProvider({ children }) {
  // 1. Initial State: Check localStorage first; fall back to 'light' if empty
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("app-theme");
    return savedTheme ? savedTheme : "light";
  });
  const [showNav, setShowNav] = useState(false);

  // 2. Side Effect: Whenever theme changes, update DOM and localStorage
  useEffect(() => {
    // Apply class to the body tag
    document.body.className = theme;

    // Save to browser memory
    localStorage.setItem("app-theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, showNav, setShowNav }}>
      {children}
    </ThemeContext.Provider>
  );
}
