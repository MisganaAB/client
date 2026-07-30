import { Link } from "react-router-dom";
import signout from "../assets/signout.svg";

export default function AdminNav({ tab, onchange }) {
  return (
    <div className="admin-nav">
      <div className="top-part">
        <h1>OFSits</h1>
        <Link
          onClick={() => onchange("dashboard")}
          to="/dashboard"
          className={tab === "dashboard" ? `nav-btn active` : "nav-btn"}
        >
          <div className="dash-logo">
            <div className="left">
              <div className="rect-1"></div>
              <div className="rect-2"></div>
            </div>
            <div className="right">
              <div className="rect-2"></div>
              <div className="rect-1"></div>
            </div>
          </div>
          dashboard
        </Link>
        <Link
          to="/dashboard"
          className={tab === "kitchen" ? `nav-btn active` : "nav-btn"}
          onClick={() => onchange("kitchen")}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            fill={
              tab === "kitchen" ? "rgb(255, 255, 255)" : "rgb(161, 161, 170)"
            }
            class="bi bi-fork-knife"
            viewBox="0 0 16 16"
          >
            <path d="M13 .5c0-.276-.226-.506-.498-.465-1.703.257-2.94 2.012-3 8.462a.5.5 0 0 0 .498.5c.56.01 1 .13 1 1.003v5.5a.5.5 0 0 0 .5.5h1a.5.5 0 0 0 .5-.5zM4.25 0a.25.25 0 0 1 .25.25v5.122a.128.128 0 0 0 .256.006l.233-5.14A.25.25 0 0 1 5.24 0h.522a.25.25 0 0 1 .25.238l.233 5.14a.128.128 0 0 0 .256-.006V.25A.25.25 0 0 1 6.75 0h.29a.5.5 0 0 1 .498.458l.423 5.07a1.69 1.69 0 0 1-1.059 1.711l-.053.022a.92.92 0 0 0-.58.884L6.47 15a.971.971 0 1 1-1.942 0l.202-6.855a.92.92 0 0 0-.58-.884l-.053-.022a1.69 1.69 0 0 1-1.059-1.712L3.462.458A.5.5 0 0 1 3.96 0z" />
          </svg>
          kitchen
        </Link>
        <Link
          to="/dashboard"
          className={tab === "cashier" ? `nav-btn active` : "nav-btn"}
          onClick={() => onchange("cashier")}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill={
              tab === "cashier" ? "rgb(255, 255, 255)" : "rgb(161, 161, 170)"
            }
            class="bi bi-currency-dollar"
            viewBox="0 0 16 16"
          >
            <path d="M4 10.781c.148 1.667 1.513 2.85 3.591 3.003V15h1.043v-1.216c2.27-.179 3.678-1.438 3.678-3.3 0-1.59-.947-2.51-2.956-3.028l-.722-.187V3.467c1.122.11 1.879.714 2.07 1.616h1.47c-.166-1.6-1.54-2.748-3.54-2.875V1H7.591v1.233c-1.939.23-3.27 1.472-3.27 3.156 0 1.454.966 2.483 2.661 2.917l.61.162v4.031c-1.149-.17-1.94-.8-2.131-1.718zm3.391-3.836c-1.043-.263-1.6-.825-1.6-1.616 0-.944.704-1.641 1.8-1.828v3.495l-.2-.05zm1.591 1.872c1.287.323 1.852.859 1.852 1.769 0 1.097-.826 1.828-2.2 1.939V8.73z" />
          </svg>
          cashier
        </Link>
      </div>
      <div className="login-status">
        <p>LOGGED IN AS</p>
        <h5>admin</h5>
        <button>
          <img src={signout} alt="" /> Sign Out
        </button>
      </div>
    </div>
  );
}
