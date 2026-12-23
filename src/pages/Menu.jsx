import { useContext, useEffect } from "react";
import { useParams } from "react-router-dom";
import MenuList from "../components/MenuList";
import Navbar from "../components/Navbar";
import { MenuContext } from "../context/MenuContext";
import Categories from "../components/Categories";
import OrderStatusModal from "../components/OrderStatusModal";
import { OrderSocketContext } from "../context/OrderSocketContext";

export default function Menu() {
  const { token } = useParams();
  const {
    errorCate,
    loadingCate,
    activeId,
    loadMenu,
    menuItems,
    loading,
    tableInfo,
    tableWarning,
  } = useContext(MenuContext);
  const {
    activeOrder,
    isStatusModalOpen,
    openStatusModal,
    dismissedReadyOrderIds,
  } = useContext(OrderSocketContext);

  useEffect(() => {
    loadMenu(token);
  }, [loadMenu, token]);

  if ((loading || loadingCate) && (!menuItems || menuItems.length === 0)) {
    return <div style={{ padding: "40px", textAlign: "center" }}>Loading menu...</div>;
  }
  if (errorCate && (!menuItems || menuItems.length === 0)) {
    return <div style={{ padding: "40px", textAlign: "center", color: "red" }}>Error: {errorCate}</div>;
  }

  const orderStatus = (activeOrder?.status || "").toUpperCase();
  const isDismissedReady =
    orderStatus === "READY" &&
    dismissedReadyOrderIds?.map(String).includes(String(activeOrder?.id));

  // The floating status pill is displayed ONLY while orders are actively pending/cooking.
  // Once the customer sees that the food is ready and dismisses it, it turns completely OFF.
  const shouldShowFloatingPill =
    Boolean(activeOrder) &&
    !isStatusModalOpen &&
    orderStatus !== "COMPLETED" &&
    orderStatus !== "CANCELLED" &&
    !isDismissedReady;

  return (
    <>
      <Navbar />
      {tableWarning && (
        <div
          style={{
            margin: "12px 16px",
            padding: "12px 16px",
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "10px",
            color: "#991b1b",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span>⚠️</span>
          <span>{tableWarning}</span>
        </div>
      )}
      <Categories />
      <div className="menu">
        {/* Pass the activeId to MenuList to filter the items */}
        <MenuList activeCategoryId={activeId} />
      </div>

      {/* Centered Order Status Modal */}
      <OrderStatusModal />

      {/* Floating pill to reopen order status modal anytime */}
      {shouldShowFloatingPill && (
        <button
          type="button"
          className="floating-order-pill"
          onClick={openStatusModal}
          aria-label="View order status"
        >
          <span className="pill-pulse" />
          <span className="pill-icon">
            {orderStatus === "PENDING" && "⏳"}
            {orderStatus === "PREPARING" && "👨‍🍳"}
            {orderStatus === "READY" && "🔔"}
          </span>
          <span className="pill-text">
            Order #{activeOrder.id} • {orderStatus === "PREPARING" ? "IN KITCHEN" : orderStatus}
          </span>
          <span className="pill-action">View &rarr;</span>
        </button>
      )}
    </>
  );
}
