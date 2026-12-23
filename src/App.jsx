import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
import Login from "./components/Login";
import Cart from "./pages/Cart";
import Menu from "./pages/Menu";
import RootLayout from "./layout/RootLayout";
import Dashboard from "./components/Dashboard";
import Kitchen from "./components/Kitchen";
import Cashier from "./components/Cashier";
import AdminLayout from "./layout/AdminLayout";
import { RoleRoute } from "./components/RoleRoute";

function App() {
  const router = createBrowserRouter(
    createRoutesFromElements(
      <Route path="/" element={<RootLayout />}>
        <Route index element={<Menu />} />
        <Route path="table/:token" element={<Menu />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="login" element={<Login />} />
        <Route path="admin" element={<AdminLayout />}>
          <Route
            path="dashboard"
            element={<RoleRoute allowedRoles={["admin"]}><Dashboard /></RoleRoute>}
          />
          <Route
            path="kitchen"
            element={<RoleRoute allowedRoles={["admin", "kitchen", "waiter"]}><Kitchen /></RoleRoute>}
          />
          <Route
            path="cashier"
            element={<RoleRoute allowedRoles={["admin", "cashier"]}><Cashier /></RoleRoute>}
          />
        </Route>
      </Route>,
    ),
  );
  return <RouterProvider router={router} />;
}

export default App;
