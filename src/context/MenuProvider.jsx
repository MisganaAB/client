import { MenuContext } from "./MenuContext";
import { useState, useEffect } from "react";
import { api } from "../services/api";

export default function MenuProvider({ children }) {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
    const [category, setCategory] = useState([]);
    const [errorCate, setErrorCate] = useState(null);
    const [loadingCate, setLoadingCate] = useState(true);
    const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    async function fetchMenu() {
      try {
        const response = await api.getMenu(true);
        setMenuItems(response.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    async function fetchCategories() {
          try {
            const response = await api.getCategories();
            setCategory(response.data);
    
            // Automatically set the first item as active once data loads
            if (response.data && response.data.length > 0) {
              setActiveId(response.data[0].id);
            }
          } catch (err) {
            // Access err.message safely so React doesn't crash trying to render an object
            setErrorCate(err.message || "Something went wrong");
          } finally {
            setLoadingCate(false);
          }}
          fetchCategories();
    fetchMenu();
  }, []); // empty array = run once on mount
  return (
    <MenuContext.Provider value={{ menuItems, error, loading, category, errorCate, loadingCate, activeId, setActiveId }}>
      {children}
    </MenuContext.Provider>
  );
}
