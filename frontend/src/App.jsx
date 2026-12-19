import { useState } from "react";
import {
  Wallet,
  TrendingDown,
  CreditCard,
  PiggyBank,
  LayoutDashboard,
  Receipt,
  ChartNoAxesCombined,
  Plus,
  Search,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import "./App.css";

const monthlyData = [
  { month: "Jan", expense: 4200 },
  { month: "Feb", expense: 5100 },
  { month: "Mar", expense: 3800 },
  { month: "Apr", expense: 6200 },
  { month: "May", expense: 4900 },
  { month: "Jun", expense: 7200 },
  { month: "Jul", expense: 5600 },
  { month: "Aug", expense: 6800 },
  { month: "Sep", expense: 4500 },
  { month: "Oct", expense: 5900 },
  { month: "Nov", expense: 7600 },
  { month: "Dec", expense: 6400 },
];

const categoryData = [
  { name: "Food", value: 4500, color: "#8b5cf6" },
  { name: "Travel", value: 3200, color: "#06b6d4" },
  { name: "Shopping", value: 2800, color: "#f59e0b" },
  { name: "Education", value: 1800, color: "#10b981" },
  { name: "Other", value: 1200, color: "#f472b6" },
];

const transactions = [
  { title: "College Lunch", category: "Food", amount: 250, date: "Dec 19" },
  { title: "Bus Pass", category: "Travel", amount: 600, date: "Dec 18" },
  { title: "Notebook", category: "Education", amount: 180, date: "Dec 17" },
  { title: "Shopping", category: "Shopping", amount: 850, date: "Dec 15" },
];

function StatCard({ title, value, icon: Icon, color, note }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className="stat-icon" style={{ color }}>
          <Icon size={20} />
        </div>
      </div>
      <h2>{value}</h2>
      <p>{note}</p>
    </div>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [search, setSearch] = useState("");

  const filteredTransactions = transactions.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Wallet size={23} />
          </div>
          <span>SpendWise</span>
        </div>

        <p className="menu-label">WORKSPACE</p>

        {[
          { name: "Overview", icon: LayoutDashboard },
          { name: "Transactions", icon: Receipt },
          { name: "Analytics", icon: ChartNoAxesCombined },
        ].map((item) => (
          <button
            key={item.name}
            className={`nav-item ${
              activeTab === item.name ? "active" : ""
            }`}
            onClick={() => setActiveTab(item.name)}
          >
            <item.icon size={19} />
            {item.name}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>My Account</strong>
              <p>Personal Finance</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome">PERSONAL FINANCE</p>
            <h2>{activeTab}</h2>
          </div>

          <button className="add-button">
            <Plus size={18} />
            Add Expense
          </button>
        </header>

        {activeTab === "Overview" && (
          <>
            <section className="page-heading">
              <div>
                <h1>Expense Overview</h1>
                <p>Track your spending and stay in control.</p>
              </div>

              <select className="filter">
                <option>This Year</option>
                <option>This Month</option>
                <option>Last 30 Days</option>
              </select>
            </section>

            <section className="stats-grid">
              <StatCard
                title="Total Expenses"
                value="₹64,000"
                icon={Wallet}
                color="#8b5cf6"
                note="Across all categories"
              />
              <StatCard
                title="Monthly Spending"
                value="₹6,400"
                icon={TrendingDown}
                color="#06b6d4"
                note="December spending"
              />
              <StatCard
                title="Transactions"
                value="148"
                icon={CreditCard}
                color="#f59e0b"
                note="Recorded this year"
              />
              <StatCard
                title="Monthly Budget"
                value="₹10,000"
                icon={PiggyBank}
                color="#10b981"
                note="₹3,600 remaining"
              />
            </section>

            <section className="charts-grid">
              <div className="panel large-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Spending Trends</h3>
                    <p>Your monthly expense overview</p>
                  </div>
                  <span className="chart-tag">2026</span>
                </div>

                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="expenseColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9e7ef" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="expense"
                      stroke="#8b5cf6"
                      strokeWidth={3}
                      fill="url(#expenseColor)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Category Breakdown</h3>
                    <p>Where your money goes</p>
                  </div>
                </div>

                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={4}
                    >
                      {categoryData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="legend">
                  {categoryData.map((item) => (
                    <div key={item.name}>
                      <span>
                        <i style={{ background: item.color }} />
                        {item.name}
                      </span>
                      <strong>₹{item.value.toLocaleString("en-IN")}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Category Spending</h3>
                    <p>Expense comparison</p>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="panel budget-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Monthly Budget</h3>
                    <p>December 2026</p>
                  </div>
                </div>
                <div className="budget-total">
                  <h1>₹6,400</h1>
                  <span>of ₹10,000 spent</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" />
                </div>
                <div className="budget-details">
                  <span>64% used</span>
                  <strong>₹3,600 left</strong>
                </div>
                <div className="budget-message">
                  You're within your monthly budget. Keep it up!
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === "Transactions" && (
          <section className="panel transactions-panel">
            <div className="panel-heading">
              <div>
                <h3>Recent Transactions</h3>
                <p>Manage your recorded expenses</p>
              </div>
            </div>
            <div className="search-box">
              <Search size={18} />
              <input
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="transaction-list">
              {filteredTransactions.map((item) => (
                <div className="transaction-row" key={item.title}>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.category} · {item.date}</p>
                  </div>
                  <strong className="expense-amount">
                    -₹{item.amount.toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "Analytics" && (
          <section className="panel">
            <h3>Analytics</h3>
            <p>Your category spending comparison</p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={categoryData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;