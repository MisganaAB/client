import { useState } from "react";
import Header from "./Header";
import StatCard from "./StatCard";
import Chart from "./Chart";
import AdminMenuList from "./AdminMenuList";
import TableManager from "./TableManager";

export default function Dashboard() {
  const [subTab, setSubTab] = useState("analytics");

  return (
    <div className="dash">
      <section className="mainDash">
        <Header pageName={"dashboard"} />
        <div className="sub-tabs">
          <div
            className={subTab === "analytics" ? "sub-tab active" : "sub-tab"}
            onClick={() => setSubTab("analytics")}
          >
            Analytics
          </div>
          <div
            className={subTab === "menu" ? "sub-tab active" : "sub-tab"}
            onClick={() => setSubTab("menu")}
          >
            Menu
          </div>
          <div
            className={subTab === "tables" ? "sub-tab active" : "sub-tab"}
            onClick={() => setSubTab("tables")}
          >
            Tables
          </div>
        </div>
        {subTab === "analytics" ? (
          <>
            <div className="cards">
              <StatCard statTitle={"Today's Revenue"} count={64.99} />
              <StatCard statTitle={"Today's Order"} count={24} />
              <StatCard statTitle={"Active Tables"} count={4} />
              <StatCard statTitle={"Active Tables"} count={4} />
            </div>
            <section className="analytics">
              <div className="review">
                <div className="chart">
                  <Chart />
                </div>
              </div>
            </section>
          </>
        ) : subTab === "menu" ? (
          <AdminMenuList />
        ) : <TableManager />}
      </section>
    </div>
  );
}
