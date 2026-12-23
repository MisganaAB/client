import { Outlet } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { useContext, useEffect, useRef } from "react";
import AdminNav from "../components/AdminNav";
import { useWindowWidth } from "../hooks/useWindowWidth";
import { ThemeContext } from "../context/ThemeContext";

export default function AdminLayout() {
  const width = useWindowWidth();
  const { tab, handleTab } = useContext(AuthContext);
  const { showNav, setShowNav } = useContext(ThemeContext);
  const breakpoint = 978;
  const previousWidth = useRef(width);

  useEffect(() => {
    if (width > breakpoint) {
      setShowNav(true);
    } else if (previousWidth.current > breakpoint) {
      setShowNav(false);
    }
    previousWidth.current = width;
  }, [width, setShowNav]);

  return (
    <div className="dashboard">
      {showNav ? (
        <>
          {width > breakpoint ? (
            ""
          ) : (
            <div
              onClick={() => {
                setShowNav(false);
              }}
              className="glass"
            ></div>
          )}
          <AdminNav tab={tab} onchange={handleTab} />
        </>
      ) : (
        ""
      )}
      <Outlet />
    </div>
  );
}
