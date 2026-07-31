import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import CartProvider from "./context/CartProvider.jsx";
import ThemeProvider from "./context/ThemeProvider.jsx";
import { AuthProvider } from "./context/AuthProvider.jsx";
import MenuProvider from "./context/MenuProvider.jsx";

createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <MenuProvider>
      <CartProvider>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </CartProvider>
    </MenuProvider>
  </AuthProvider>,
);
