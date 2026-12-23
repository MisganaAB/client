import { Outlet } from "react-router-dom";
import OrderNotifications from "../components/OrderNotifications";

export default function RootLayout() {
  return (
    <>
      <OrderNotifications />
      <Outlet />
    </>
  );
}
