import ThemSwitch from "./ThemeSwitch";

export default function Header({ pageName }) {
  function handleName() {
    if (pageName === "dashboard") return <h3>System Administration</h3>;
    if (pageName === "kitchen") return <h3>Kitchen View</h3>;
    if (pageName === "cashier") return <h3>Cashier's View</h3>;
  }
  return (
    <header>
      <h3>{handleName()}</h3>
      <ThemSwitch />
    </header>
  );
}
