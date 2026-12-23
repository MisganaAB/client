import { MenuContext } from "./MenuContext";
import { useState, useEffect, useCallback } from "react";
import { api } from "../services/api";
import { socketService } from "../services/socket";

export default function MenuProvider({ children }) {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [category, setCategory] = useState([]);
  const [errorCate, setErrorCate] = useState(null);
  const [loadingCate, setLoadingCate] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const [tableInfo, setTableInfo] = useState(null);
  const [tableWarning, setTableWarning] = useState(null);

  const loadCategories = useCallback(async () => {
    try {
      const response = await api.getCategories();
      const cats = Array.isArray(response.data) ? response.data : [];
      setCategory(cats);
      setActiveId((currentId) => currentId || cats[0]?.id || null);
      setErrorCate(null);
      return cats;
    } catch (err) {
      setErrorCate(err.message || "Unable to load categories");
      return [];
    } finally {
      setLoadingCate(false);
    }
  }, []);

  const loadMenu = useCallback(async (tableToken) => {
    setLoading(true);
    setLoadingCate(true);
    setError(null);
    setErrorCate(null);
    setTableWarning(null);
    try {
      const activeToken = tableToken || (typeof window !== "undefined" ? localStorage.getItem("tableToken") : null);

      let tableData = null;
      if (activeToken) {
        try {
          const response = await api.getMenuForTable(activeToken);
          if (response?.data?.table) {
            tableData = response.data;
          }
        } catch (tableErr) {
          console.warn("Table token invalid or not found, falling back to general menu:", tableErr.message);
          if (tableToken) {
            setTableWarning("This table link is currently inactive or invalid. Please check with staff or scan an active table QR code.");
            localStorage.removeItem("tableToken");
            localStorage.removeItem("tableNumber");
          }
        }
      }

      if (tableData?.table) {
        setTableInfo(tableData.table);
        setTableWarning(null);
        setMenuItems(tableData.menuItems || []);
        const cats = tableData.categories || [];
        setCategory(cats);
        setActiveId((currentId) => currentId || cats[0]?.id || null);
        localStorage.setItem("tableNumber", tableData.table.table_number);
        if (activeToken) {
          localStorage.setItem("tableToken", activeToken);
        }
      } else {
        setTableInfo(null);
        // General menu: load available menu items and categories concurrently
        const [menuRes, cateRes] = await Promise.all([
          api.getMenu(true).catch(() => ({ data: [] })),
          api.getCategories().catch(() => ({ data: [] })),
        ]);

        const items = Array.isArray(menuRes.data)
          ? menuRes.data
          : (menuRes.data?.menuItems || []);
        const cats = Array.isArray(cateRes.data) ? cateRes.data : [];

        setMenuItems(items);
        setCategory(cats);
        setActiveId((currentId) => currentId || cats[0]?.id || null);
      }
    } catch (err) {
      console.error("Failed to load menu:", err);
      setMenuItems([]);
      setError(err.message || "Unable to load the menu");
    } finally {
      setLoading(false);
      setLoadingCate(false);
    }
  }, []);

  // Load menu on mount for all pages (/ , /table/:token, /admin/dashboard, etc.)
  useEffect(() => {
    const match = window.location.pathname.match(/^\/table\/([^/]+)\/?$/);
    const tableToken = match ? decodeURIComponent(match[1]) : null;
    loadMenu(tableToken);
  }, [loadMenu]);

  useEffect(() => {
    const refreshMenuData = () => {
      const match = window.location.pathname.match(/^\/table\/([^/]+)\/?$/);
      const tableToken = match ? decodeURIComponent(match[1]) : null;
      loadMenu(tableToken);
    };

    socketService.onMenuDataUpdated(refreshMenuData);
    return () => socketService.off("menu-data-updated", refreshMenuData);
  }, [loadMenu]);

  return (
    <MenuContext.Provider
      value={{
        menuItems,
        error,
        loading,
        category,
        errorCate,
        loadingCate,
        activeId,
        setActiveId,
        tableInfo,
        tableWarning,
        loadMenu,
      }}
    >
      {children}
    </MenuContext.Provider>
  );
}
