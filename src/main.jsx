import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import CartProvider from "./context/CartProvider.jsx";
import ThemeProvider from "./context/ThemeProvider.jsx";
import { AuthProvider } from "./context/AuthProvider.jsx";
import MenuProvider from "./context/MenuProvider.jsx";
import OrderSocketProvider from "./context/OrderSocketProvider.jsx";

createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <MenuProvider>
      <OrderSocketProvider>
        <CartProvider>
          <ThemeProvider>
            <App />
          </ThemeProvider>
        </CartProvider>
      </OrderSocketProvider>
    </MenuProvider>
  </AuthProvider>,
);
