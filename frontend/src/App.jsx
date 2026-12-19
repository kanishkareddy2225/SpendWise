
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Receipt,
  ChartNoAxesCombined,
  Wallet,
  TrendingUp,
  LogOut,
  Plus,
  Trash2,
  Search,
  LockKeyhole,
  UserRound,
  Mail,
  IndianRupee,
  LoaderCircle,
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
} from "recharts";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const COLORS = [
  "#7c3aed",
  "#06b6d4",
  "#f59e0b",
  "#ef4444",
  "#10b981",
  "#ec4899",
];

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("spendwise_token") || ""
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("spendwise_user")) || null;
    } catch {
      return null;
    }
  });

  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [activePage, setActivePage] = useState("Overview");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [expenseForm, setExpenseForm] = useState({
    title: "",
    amount: "",
    category: "Food",
    date: new Date().toISOString().slice(0, 10),
  });

  // LOGIN / REGISTER
  async function handleAuth(e) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const endpoint =
        authMode === "register" ? "register" : "login";

      const response = await fetch(`${API_BASE}/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(authForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      // Registration succeeds, then log in to obtain the JWT.
      if (authMode === "register") {
        const loginResponse = await fetch(`${API_BASE}/auth/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: authForm.email,
            password: authForm.password,
          }),
        });

        const loginData = await loginResponse.json();

        if (!loginResponse.ok) {
          setAuthMode("login");
          setAuthForm((prev) => ({
            ...prev,
            password: "",
          }));

          throw new Error(
            "Registration successful! Please log in."
          );
        }

        saveSession(loginData);
      } else {
        saveSession(data);
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  }

  function saveSession(data) {
    localStorage.setItem("spendwise_token", data.token);
    localStorage.setItem("spendwise_user", JSON.stringify(data.user));

    setToken(data.token);
    setUser(data.user);
    setActivePage("Overview");
  }

  // FETCH EXPENSES AFTER LOGIN
  useEffect(() => {
    if (!token) return;

    async function loadExpenses() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_BASE}/expenses`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.status === 401) {
          logout();
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Could not load expenses");
        }

        setExpenses(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadExpenses();
  }, [token]);

  // ADD EXPENSE
  async function addExpense(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/expenses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...expenseForm,
          amount: Number(expenseForm.amount),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not add expense");
      }

      setExpenses((prev) => [data, ...prev]);
      setExpenseForm({
        title: "",
        amount: "",
        category: "Food",
        date: new Date().toISOString().slice(0, 10),
      });

      setShowModal(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // DELETE EXPENSE
  async function deleteExpense(id) {
    if (!window.confirm("Delete this expense?")) return;

    try {
      const response = await fetch(`${API_BASE}/expenses/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete expense");
      }

      setExpenses((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  // LOGOUT
  function logout() {
    localStorage.removeItem("spendwise_token");
    localStorage.removeItem("spendwise_user");

    setToken("");
    setUser(null);
    setExpenses([]);
    setActivePage("Overview");
  }

  // DASHBOARD CALCULATIONS
  const totalSpent = expenses.reduce(
    (sum, item) => sum + Number(item.amount),
    0
  );

  const now = new Date();

  const currentMonthExpenses = expenses.filter((item) => {
    const date = new Date(item.date);

    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  });

  const monthlyTotal = currentMonthExpenses.reduce(
    (sum, item) => sum + Number(item.amount),
    0
  );

  const categoryTotals = {};

  expenses.forEach((item) => {
    categoryTotals[item.category] =
      (categoryTotals[item.category] || 0) + Number(item.amount);
  });

  const categoryData = Object.entries(categoryTotals).map(
    ([name, value]) => ({
      name,
      value,
    })
  );

  const monthlyData = {};

  expenses.forEach((item) => {
    const date = new Date(item.date);

    const month = date.toLocaleString("en-IN", {
      month: "short",
      year: "2-digit",
    });

    monthlyData[month] =
      (monthlyData[month] || 0) + Number(item.amount);
  });

  const chartData = Object.entries(monthlyData).map(
    ([month, amount]) => ({
      month,
      amount,
    })
  );

  const filteredExpenses = expenses.filter((item) =>
    `${item.title} ${item.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // LOGIN / REGISTER PAGE
  if (!token) {
    return (
      <div className="auth-page">
        <style>{styles}</style>

        <div className="auth-brand">
          <div className="brand-icon">
            <Wallet size={24} />
          </div>
          <span>SpendWise</span>
        </div>

        <div className="auth-card">
          <div className="auth-icon">
            <LockKeyhole size={26} />
          </div>

          <h1>
            {authMode === "login"
              ? "Welcome back"
              : "Create your account"}
          </h1>

          <p className="muted">
            {authMode === "login"
              ? "Sign in to manage your personal expenses."
              : "Start tracking your money with SpendWise."}
          </p>

          <form onSubmit={handleAuth}>
            {authMode === "register" && (
              <label>
                Full name
                <div className="input-wrap">
                  <UserRound size={18} />
                  <input
                    type="text"
                    placeholder="Your name"
                    value={authForm.name}
                    onChange={(e) =>
                      setAuthForm({
                        ...authForm,
                        name: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </label>
            )}

            <label>
              Email address
              <div className="input-wrap">
                <Mail size={18} />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={authForm.email}
                  onChange={(e) =>
                    setAuthForm({
                      ...authForm,
                      email: e.target.value,
                    })
                  }
                  required
                />
              </div>
            </label>

            <label>
              Password
              <div className="input-wrap">
                <LockKeyhole size={18} />
                <input
                  type="password"
                  placeholder="Minimum 8 characters"
                  value={authForm.password}
                  onChange={(e) =>
                    setAuthForm({
                      ...authForm,
                      password: e.target.value,
                    })
                  }
                  minLength={8}
                  required
                />
              </div>
            </label>

            {authError && <div className="error">{authError}</div>}

            <button
              className="primary-btn auth-submit"
              disabled={authLoading}
            >
              {authLoading ? (
                <LoaderCircle className="spin" size={18} />
              ) : authMode === "login" ? (
                "Login to SpendWise"
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="auth-switch">
            {authMode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setAuthMode(
                  authMode === "login" ? "register" : "login"
                );
                setAuthError("");
              }}
            >
              {authMode === "login" ? "Sign up" : "Login"}
            </button>
          </div>
        </div>

        <p className="auth-footer">
          SpendWise · Personal Finance Dashboard
        </p>
      </div>
    );
  }

  // MAIN DASHBOARD
  return (
    <div className="app-shell">
      <style>{styles}</style>

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Wallet size={22} />
          </div>
          <span>SpendWise</span>
        </div>

        <div className="nav-label">WORKSPACE</div>

        {[
          {
            name: "Overview",
            icon: LayoutDashboard,
          },
          {
            name: "Transactions",
            icon: Receipt,
          },
          {
            name: "Analytics",
            icon: ChartNoAxesCombined,
          },
        ].map((item) => (
          <button
            key={item.name}
            className={`nav-item ${
              activePage === item.name ? "active" : ""
            }`}
            onClick={() => setActivePage(item.name)}
          >
            <item.icon size={19} />
            {item.name}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="user-profile">
            <div className="avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="user-info">
              <strong>{user?.name || "User"}</strong>
              <span>{user?.email}</span>
            </div>
          </div>

          <button className="nav-item logout-btn" onClick={logout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>{activePage}</h2>
            <p className="muted">
              Your personal finance overview
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={() => setShowModal(true)}
          >
            <Plus size={18} />
            Add Expense
          </button>
        </header>

        {error && <div className="error">{error}</div>}

        {loading ? (
          <div className="loading">
            <LoaderCircle className="spin" size={28} />
            Loading your expenses...
          </div>
        ) : (
          <>
            {activePage === "Overview" && (
              <>
                <div className="welcome">
                  <div>
                    <h1>
                      Hello, {user?.name?.split(" ")[0]}!
                    </h1>
                    <p>
                      Here's what's happening with your money.
                    </p>
                  </div>
                  <div className="welcome-icon">
                    <TrendingUp size={32} />
                  </div>
                </div>

                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Total Expenses</span>
                      <div className="stat-icon purple">
                        <Wallet size={20} />
                      </div>
                    </div>
                    <h2>{money(totalSpent)}</h2>
                    <p>All recorded transactions</p>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">
                      <span>This Month</span>
                      <div className="stat-icon blue">
                        <IndianRupee size={20} />
                      </div>
                    </div>
                    <h2>{money(monthlyTotal)}</h2>
                    <p>Spending this month</p>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">
                      <span>Transactions</span>
                      <div className="stat-icon orange">
                        <Receipt size={20} />
                      </div>
                    </div>
                    <h2>{expenses.length}</h2>
                    <p>Total expense records</p>
                  </div>
                </div>

                <div className="charts-grid">
                  <div className="panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Spending Overview</h3>
                        <p className="muted">
                          Monthly expense trend
                        </p>
                      </div>
                    </div>

                    {chartData.length ? (
                      <ResponsiveContainer width="100%" height={280}>
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient
                              id="spendGradient"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="0%"
                                stopColor="#7c3aed"
                                stopOpacity={0.3}
                              />
                              <stop
                                offset="100%"
                                stopColor="#7c3aed"
                                stopOpacity={0}
                              />
                            </linearGradient>
                          </defs>

                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                          />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <Tooltip formatter={(value) => money(value)} />
                          <Area
                            type="monotone"
                            dataKey="amount"
                            stroke="#7c3aed"
                            fill="url(#spendGradient)"
                            strokeWidth={3}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="empty-chart">
                        Add expenses to see your monthly chart.
                      </div>
                    )}
                  </div>

                  <div className="panel">
                    <h3>Category Breakdown</h3>
                    <p className="muted">
                      Where your money goes
                    </p>

                    {categoryData.length ? (
                      <>
                        <ResponsiveContainer width="100%" height={220}>
                          <PieChart>
                            <Pie
                              data={categoryData}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={55}
                              outerRadius={85}
                              paddingAngle={4}
                            >
                              {categoryData.map((item, index) => (
                                <Cell
                                  key={item.name}
                                  fill={COLORS[index % COLORS.length]}
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(value) => money(value)}
                            />
                          </PieChart>
                        </ResponsiveContainer>

                        <div className="legend">
                          {categoryData.map((item, index) => (
                            <div key={item.name}>
                              <span
                                className="legend-dot"
                                style={{
                                  background:
                                    COLORS[index % COLORS.length],
                                }}
                              />
                              <span>{item.name}</span>
                              <strong>{money(item.value)}</strong>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="empty-chart">
                        No category data yet.
                      </div>
                    )}
                  </div>
                </div>

                <ExpenseTable
                  expenses={expenses.slice(0, 5)}
                  onDelete={deleteExpense}
                  title="Recent Transactions"
                />
              </>
            )}

            {activePage === "Transactions" && (
              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>All Transactions</h3>
                    <p className="muted">
                      Manage your recorded expenses
                    </p>
                  </div>
                </div>

                <div className="search-box">
                  <Search size={18} />
                  <input
                    placeholder="Search title or category..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <ExpenseTable
                  expenses={filteredExpenses}
                  onDelete={deleteExpense}
                  title=""
                />
              </div>
            )}

            {activePage === "Analytics" && (
              <div className="panel">
                <h3>Expense Analytics</h3>
                <p className="muted">
                  A breakdown of your spending by category
                </p>

                {categoryData.length ? (
                  <div className="analytics-list">
                    {categoryData
                      .sort((a, b) => b.value - a.value)
                      .map((item, index) => (
                        <div className="analytics-item" key={item.name}>
                          <div className="analytics-top">
                            <span>{item.name}</span>
                            <strong>{money(item.value)}</strong>
                          </div>

                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{
                                width: `${
                                  (item.value / totalSpent) * 100
                                }%`,
                                background:
                                  COLORS[index % COLORS.length],
                              }}
                            />
                          </div>

                          <small>
                            {((item.value / totalSpent) * 100).toFixed(
                              1
                            )}
                            % of total spending
                          </small>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="empty-chart">
                    Add expenses to see analytics.
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {showModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>Add Expense</h2>
                <p className="muted">
                  Record a new transaction
                </p>
              </div>

              <button
                className="close-btn"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={addExpense}>
              <label>
                Expense Title
                <input
                  value={expenseForm.title}
                  onChange={(e) =>
                    setExpenseForm({
                      ...expenseForm,
                      title: e.target.value,
                    })
                  }
                  placeholder="e.g. College Lunch"
                  required
                />
              </label>

              <label>
                Amount (₹)
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={expenseForm.amount}
                  onChange={(e) =>
                    setExpenseForm({
                      ...expenseForm,
                      amount: e.target.value,
                    })
                  }
                  placeholder="150"
                  required
                />
              </label>

              <label>
                Category
                <select
                  value={expenseForm.category}
                  onChange={(e) =>
                    setExpenseForm({
                      ...expenseForm,
                      category: e.target.value,
                    })
                  }
                >
                  <option>Food</option>
                  <option>Travel</option>
                  <option>Shopping</option>
                  <option>Education</option>
                  <option>Entertainment</option>
                  <option>Health</option>
                  <option>Bills</option>
                  <option>Other</option>
                </select>
              </label>

              <label>
                Date
                <input
                  type="date"
                  value={expenseForm.date}
                  onChange={(e) =>
                    setExpenseForm({
                      ...expenseForm,
                      date: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <button
                className="primary-btn auth-submit"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Expense"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// TRANSACTION TABLE
function ExpenseTable({ expenses, onDelete, title }) {
  return (
    <div className="table-section">
      {title && <h3>{title}</h3>}

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Transaction</th>
              <th>Category</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {expenses.length ? (
              expenses.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.title}</strong>
                  </td>

                  <td>
                    <span className="category-tag">
                      {item.category}
                    </span>
                  </td>

                  <td>
                    {new Date(item.date).toLocaleDateString("en-IN")}
                  </td>

                  <td className="amount-cell">
                    {money(item.amount)}
                  </td>

                  <td>
                    <button
                      className="delete-btn"
                      title="Delete expense"
                      onClick={() => onDelete(item._id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="empty-row">
                  No transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// STYLES
const styles = `
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Inter, system-ui, Arial, sans-serif;
  background: #f7f7fb;
  color: #1f2033;
}

button, input, select {
  font: inherit;
}

button {
  cursor: pointer;
}

.auth-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f4f0ff, #fafaff);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 24px;
}

.auth-brand, .brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 23px;
  font-weight: 800;
  color: #25154c;
}

.auth-brand {
  margin-bottom: 28px;
}

.brand-icon {
  background: #7c3aed;
  color: white;
  border-radius: 12px;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
}

.auth-card {
  width: 100%;
  max-width: 430px;
  background: white;
  border: 1px solid #ece8f6;
  padding: 36px;
  border-radius: 20px;
  box-shadow: 0 20px 60px #38216b12;
}

.auth-icon {
  width: 55px;
  height: 55px;
  border-radius: 15px;
  display: grid;
  place-items: center;
  color: #7c3aed;
  background: #f1eaff;
  margin-bottom: 20px;
}

.auth-card h1 {
  font-size: 27px;
  margin: 0 0 8px;
}

.muted {
  color: #85859a;
  font-size: 13px;
}

.auth-card form, .modal form {
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-top: 25px;
}

label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
}

.input-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid #e3e2eb;
  border-radius: 10px;
  padding: 0 13px;
  color: #9994ad;
}

.input-wrap:focus-within {
  border-color: #8b5cf6;
}

.input-wrap input {
  border: none;
  outline: none;
  width: 100%;
  padding: 13px 0;
  background: transparent;
}

.auth-card input, .modal input, .modal select {
  border: 1px solid #e3e2eb;
  border-radius: 10px;
  padding: 13px;
  outline: none;
  background: white;
  width: 100%;
}

.auth-card input:focus, .modal input:focus, .modal select:focus {
  border-color: #8b5cf6;
}

.primary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  background: #7c3aed;
  color: white;
  border: none;
  border-radius: 10px;
  padding: 12px 18px;
  font-weight: 600;
  transition: .2s;
}

.primary-btn:hover {
  background: #6d28d9;
  transform: translateY(-1px);
}

.primary-btn:disabled {
  opacity: .6;
  cursor: wait;
}

.auth-submit {
  width: 100%;
  min-height: 47px;
}

.auth-switch {
  text-align: center;
  font-size: 13px;
  color: #85859a;
  margin-top: 25px;
}

.auth-switch button {
  border: none;
  background: none;
  color: #7c3aed;
  font-weight: 700;
  margin-left: 7px;
}

.auth-footer {
  font-size: 12px;
  color: #999;
  margin-top: 25px;
}

.app-shell {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 245px;
  background: white;
  border-right: 1px solid #ececf3;
  padding: 28px 18px;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.brand {
  padding: 0 10px;
  margin-bottom: 42px;
}

.nav-label {
  color: #a1a1b5;
  font-size: 10px;
  letter-spacing: 1.5px;
  padding: 0 12px;
  margin-bottom: 12px;
  font-weight: 700;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 13px;
  width: 100%;
  padding: 13px;
  border: none;
  background: transparent;
  border-radius: 10px;
  color: #77778e;
  text-align: left;
  font-weight: 500;
  margin-bottom: 5px;
}

.nav-item:hover {
  background: #f6f2ff;
  color: #7c3aed;
}

.nav-item.active {
  background: #f1eaff;
  color: #7c3aed;
  font-weight: 700;
}

.sidebar-bottom {
  margin-top: auto;
  border-top: 1px solid #eee;
  padding-top: 20px;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px;
  overflow: hidden;
}

.avatar {
  background: #7c3aed;
  color: white;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  font-weight: 700;
}

.user-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 4px;
}

.user-info strong {
  font-size: 13px;
}

.user-info span {
  font-size: 11px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
}

.logout-btn {
  margin-top: 10px;
}

.main-content {
  flex: 1;
  padding: 32px;
  min-width: 0;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
}

.topbar h2 {
  margin: 0;
  font-size: 25px;
}

.topbar p {
  margin: 6px 0 0;
}

.welcome {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(110deg, #6d28d9, #8b5cf6);
  color: white;
  padding: 27px 32px;
  border-radius: 18px;
  margin-bottom: 25px;
}

.welcome h1 {
  margin: 0 0 8px;
  font-size: 26px;
}

.welcome p {
  margin: 0;
  font-size: 14px;
  color: #e8dcff;
}

.welcome-icon {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: #ffffff20;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 25px;
}

.stat-card, .panel {
  background: white;
  border: 1px solid #ececf3;
  border-radius: 15px;
  padding: 23px;
}

.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #77778e;
  font-size: 13px;
}

.stat-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
}

.purple {
  background: #f1eaff;
  color: #7c3aed;
}

.blue {
  background: #e6f6ff;
  color: #0284c7;
}

.orange {
  background: #fff3df;
  color: #d97706;
}

.stat-card h2 {
  margin: 20px 0 8px;
  font-size: 27px;
}

.stat-card p {
  color: #999;
  font-size: 12px;
  margin: 0;
}

.charts-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 20px;
  margin-bottom: 25px;
}

.panel h3 {
  margin: 0 0 7px;
  font-size: 17px;
}

.panel > .muted {
  margin-top: 0;
  margin-bottom: 20px;
}

.panel-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.empty-chart, .loading {
  min-height: 180px;
  display: grid;
  place-items: center;
  color: #999;
  font-size: 13px;
}

.loading {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.legend {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.legend > div {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 12px;
}

.legend-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.legend strong {
  margin-left: auto;
}

.table-section {
  margin-top: 20px;
}

.table-section h3 {
  margin-bottom: 20px;
}

.table-scroll {
  width: 100%;
  overflow-x: auto;
}

table {
  border-collapse: collapse;
  width: 100%;
  min-width: 540px;
}

th {
  text-align: left;
  color: #999;
  font-size: 11px;
  font-weight: 600;
  padding: 14px 10px;
  border-bottom: 1px solid #eee;
}

td {
  padding: 16px 10px;
  font-size: 12px;
  border-bottom: 1px solid #f1f1f5;
}

td strong {
  font-size: 13px;
}

.category-tag {
  background: #f1eaff;
  color: #7c3aed;
  padding: 6px 10px;
  border-radius: 7px;
  font-size: 11px;
}

.amount-cell {
  font-weight: 700;
}

.delete-btn {
  border: none;
  background: #fff1f2;
  color: #e11d48;
  border-radius: 8px;
  padding: 8px;
  display: grid;
  place-items: center;
}

.delete-btn:hover {
  background: #ffe0e5;
}

.empty-row {
  text-align: center;
  padding: 30px;
  color: #999;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid #e3e2eb;
  border-radius: 10px;
  padding: 0 13px;
  color: #999;
  margin-bottom: 20px;
}

.search-box input {
  border: none;
  outline: none;
  padding: 13px 0;
  width: 100%;
  background: transparent;
}

.analytics-list {
  display: flex;
  flex-direction: column;
  gap: 25px;
  margin-top: 30px;
}

.analytics-top {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  margin-bottom: 10px;
}

.progress-track {
  width: 100%;
  height: 9px;
  background: #f0eff5;
  border-radius: 20px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 20px;
}

.analytics-item small {
  display: block;
  margin-top: 8px;
  color: #999;
  font-size: 11px;
}

.error {
  background: #fff1f2;
  border: 1px solid #fecdd3;
  color: #be123c;
  padding: 12px;
  border-radius: 10px;
  font-size: 13px;
  margin: 15px 0;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: #17112c80;
  display: grid;
  place-items: center;
  padding: 20px;
  z-index: 100;
}

.modal {
  background: white;
  width: 100%;
  max-width: 440px;
  padding: 28px;
  border-radius: 18px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.modal-heading h2 {
  margin: 0;
}

.modal-heading p {
  margin-top: 7px;
}

.close-btn {
  border: none;
  background: #f2f0f7;
  border-radius: 9px;
  width: 32px;
  height: 32px;
  font-size: 24px;
  color: #777;
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 950px) {
  .sidebar {
    width: 200px;
  }

  .charts-grid {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 650px) {
  .app-shell {
    flex-direction: column;
  }

  .sidebar {
    width: 100%;
    padding: 15px;
  }

  .brand {
    margin-bottom: 18px;
  }

  .sidebar-bottom {
    margin-top: 15px;
  }

  .main-content {
    padding: 17px;
  }

  .topbar {
    gap: 12px;
    align-items: flex-start;
  }

  .topbar h2 {
    font-size: 20px;
  }

  .welcome {
    padding: 22px;
  }

  .welcome h1 {
    font-size: 22px;
  }

  .auth-card {
    padding: 25px;
  }
}
`;

export default App;
