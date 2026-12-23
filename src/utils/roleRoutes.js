const ROLE_HOME = {
  admin: "/admin/dashboard",
  kitchen: "/admin/kitchen",
  waiter: "/admin/kitchen",
  cashier: "/admin/cashier",
};

export function getRoleHome(role) {
  return ROLE_HOME[role] || "/";
}