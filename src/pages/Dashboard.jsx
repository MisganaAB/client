import { useState } from "react";
import AdminNav from "../components/AdminNav";
import Header from "../components/Header";
import StatCard from "../components/StatCard";
import Chart from "../components/Chart";

export default function Dashboard() {
  const [subTab, setSubTab] = useState("analytics");
  const [tab, setTab] = useState("dashboard");
  function handleTab(tab = "dashboard") {
    setTab(tab);
  }
  return (
    <div className="dashboard">
      <AdminNav tab={tab} onchange={handleTab} />
      <section className="mainDash">
        <Header pageName={tab} />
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
      </section>
    </div>
  );
}
