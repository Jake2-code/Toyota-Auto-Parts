"use client";

import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  Bell,
  CarFront,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  CreditCard,
  FileText,
  Filter,
  Gauge,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Minus,
  Layers,
  Package,
  PackagePlus,
  Plus,
  Printer,
  Percent,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Truck,
  UserRound,
  UsersRound,
  Wallet,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  type Category,
  type Product,
  type RegisteredCustomer,
  type Role,
  type StoreState,
  type Transaction,
  categories as defaultCategories,
  demoAccounts,
  formatPKR,
  initialProducts,
  initialTransactions,
  vehicleModels,
} from "@/lib/data";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";

type Module = "Overview" | "POS terminal" | "Inventory" | "Categories" | "Customers" | "Team & offers" | "Transactions" | "Reports" | "Online store" | "My account" | "Wishlist";
type CartLine = { productId: string; quantity: number };
type UserSession = { role: Role; email: string; name: string; phone?: string };
type ProductDraft = {
  name: string;
  sku: string;
  partNumber: string;
  category: Category;
  price: string;
  stock: string;
  description: string;
  condition: "New" | "Used";
  image: string;
  model: string;
  years: string;
  variants: string;
};

const storageKey = "toyota-parts-demo-v1";
const chartData = [
  { day: "Mon", value: 28600 },
  { day: "Tue", value: 41200 },
  { day: "Wed", value: 32500 },
  { day: "Thu", value: 53800 },
  { day: "Fri", value: 44800 },
  { day: "Sat", value: 68600 },
  { day: "Sun", value: 57200 },
];

const emptyDraft: ProductDraft = {
  name: "",
  sku: "",
  partNumber: "",
  category: "Engine Parts",
  price: "",
  stock: "",
  description: "",
  condition: "New",
  image: "",
  model: "",
  years: "",
  variants: "",
};

const roleLabels: Record<Role, string> = { admin: "Administrator", cashier: "Cashier", customer: "Customer" };

function getDefaultState(): StoreState {
  return {
    products: initialProducts,
    transactions: initialTransactions,
    wishlist: [],
    customerName: "Sarah Khan",
    customerPhone: "",
    categories: defaultCategories,
    maxDiscountPercent: 30,
    registeredCustomers: [],
  };
}

function createTransactionMetadata(prefix: "POS" | "WEB") {
  const date = new Date();
  return {
    id: `${prefix}-${date.getTime()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    date: date.toISOString(),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStoredState(value: unknown): value is StoreState {
  if (!isRecord(value) || !Array.isArray(value.products) || !Array.isArray(value.transactions) || !Array.isArray(value.wishlist) || !Array.isArray(value.categories) || !Array.isArray(value.registeredCustomers) || typeof value.customerName !== "string" || typeof value.customerPhone !== "string") {
    return false;
  }
  const validProducts = value.products.every((product) =>
    isRecord(product)
    && typeof product.id === "string"
    && typeof product.name === "string"
    && typeof product.sku === "string"
    && typeof product.partNumber === "string"
    && typeof product.category === "string"
    && typeof product.price === "number"
    && Number.isFinite(product.price)
    && typeof product.stock === "number"
    && Number.isInteger(product.stock)
    && Array.isArray(product.compatibility)
    && typeof product.image === "string"
    && (product.condition === "New" || product.condition === "Used"),
  );
  const validTransactions = value.transactions.every((transaction) =>
    isRecord(transaction)
    && typeof transaction.id === "string"
    && typeof transaction.customer === "string"
    && typeof transaction.date === "string"
    && Array.isArray(transaction.items)
    && Number.isFinite(transaction.subtotal)
    && Number.isFinite(transaction.discount)
    && Number.isFinite(transaction.total)
    && (transaction.paymentMethod === "Cash" || transaction.paymentMethod === "Card" || transaction.paymentMethod === "Bank transfer")
    && (transaction.channel === "POS" || transaction.channel === "Online"),
  );
  const validCustomers = value.registeredCustomers.every((customer) =>
    isRecord(customer)
    && typeof customer.name === "string"
    && typeof customer.email === "string"
    && typeof customer.password === "string"
    && typeof customer.phone === "string",
  );
  return validProducts
    && validTransactions
    && validCustomers
    && value.wishlist.every((id) => typeof id === "string")
    && value.categories.every((category) => typeof category === "string")
    && typeof value.maxDiscountPercent === "number"
    && Number.isInteger(value.maxDiscountPercent)
    && value.maxDiscountPercent >= 0
    && value.maxDiscountPercent <= 30;
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
}

function AppIcon({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`app-icon ${className}`} aria-hidden="true">{children}</span>;
}

function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 3600);
    return () => window.clearTimeout(timer);
  }, [message, onClose]);
  return (
    <div className="toast" role="status">
      <CheckCircle2 size={17} />
      <span>{message}</span>
      <button className="icon-button toast-close" aria-label="Dismiss notification" onClick={onClose}><X size={15} /></button>
    </div>
  );
}

function Sidebar({
  role,
  userName,
  active,
  onNavigate,
  onLogout,
  mobileOpen,
  setMobileOpen,
  lowStock,
}: {
  role: Role;
  userName: string;
  active: Module;
  onNavigate: (module: Module) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  lowStock: number;
}) {
  const nav: { label: Module; icon: ReactNode; group: string; badge?: number }[] =
    role === "admin"
      ? [
          { label: "Overview", icon: <LayoutDashboard size={18} />, group: "WORKSPACE" },
          { label: "POS terminal", icon: <ShoppingCart size={18} />, group: "WORKSPACE" },
          { label: "Inventory", icon: <Package size={18} />, group: "WORKSPACE", badge: lowStock },
          { label: "Categories", icon: <Layers size={18} />, group: "WORKSPACE" },
          { label: "Customers", icon: <UsersRound size={18} />, group: "BUSINESS" },
          { label: "Transactions", icon: <FileText size={18} />, group: "BUSINESS" },
          { label: "Reports", icon: <Activity size={18} />, group: "BUSINESS" },
          { label: "Team & offers", icon: <Percent size={18} />, group: "MANAGEMENT" },
          { label: "Online store", icon: <ShoppingBag size={18} />, group: "CHANNELS" },
        ]
      : role === "cashier"
        ? [
            { label: "POS terminal", icon: <ShoppingCart size={18} />, group: "SALES" },
            { label: "Transactions", icon: <FileText size={18} />, group: "SALES" },
          ]
        : [
            { label: "Online store", icon: <ShoppingBag size={18} />, group: "SHOP" },
            { label: "My account", icon: <UserRound size={18} />, group: "MY ACCOUNT" },
            { label: "Transactions", icon: <FileText size={18} />, group: "MY ACCOUNT" },
            { label: "Wishlist", icon: <Heart size={18} />, group: "MY ACCOUNT" },
          ];
  const groups = [...new Set(nav.map((item) => item.group))];
  return (
    <>
      {mobileOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <button className="brand-lockup" onClick={() => onNavigate(role === "customer" ? "Online store" : role === "cashier" ? "POS terminal" : "Overview")} aria-label="Toyota Parts home">
          <span className="brand-emblem"><span /></span>
          <span className="brand-words"><span>TOYOTA</span><small>PARTS & SERVICE</small></span>
        </button>
        <div className="branch-switcher"><span className="branch-dot" /><span><b>Islamabad · F-7</b><small>Main showroom</small></span><ChevronDown size={15} /></div>
        <nav className="side-nav" aria-label="Main navigation">
          {groups.map((group) => (
            <div className="nav-group" key={group}>
              <span className="nav-group-title">{group}</span>
              {nav.filter((item) => item.group === group).map((item) => (
                <button key={item.label} className={`nav-item ${active === item.label ? "nav-active" : ""}`} onClick={() => { onNavigate(item.label); setMobileOpen(false); }}>
                  {item.icon}<span>{item.label}</span>
                  {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-help"><div className="help-mark"><CircleHelp size={18} /></div><b>Need a hand?</b><p>We’re here to help you keep things moving.</p><button onClick={() => window.alert("For this frontend demo, please contact the showroom directly.")}>Contact support <ArrowRight size={14} /></button></div>
        <div className="sidebar-account"><div className="avatar avatar-small">{initials(userName)}</div><span className="sidebar-user"><b>{userName}</b><small>{roleLabels[role]}</small></span><button className="icon-button side-logout" aria-label="Log out" title="Log out" onClick={onLogout}><LogOut size={17} /></button></div>
      </aside>
    </>
  );
}

function Header({ title, subtitle, role, userName, onOpenNav, onSearchStore, onSubmitSearch }: { title: string; subtitle: string; role: Role; userName: string; onOpenNav: () => void; onSearchStore: (query: string) => void; onSubmitSearch: (query: string) => void }) {
  const [query, setQuery] = useState("");
  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={onOpenNav}><Menu size={20} /></button>
      <div className="page-heading"><div className="eyebrow">{role === "customer" ? "TOYOTA PARTS · ONLINE" : "TOYOTA PARTS · MANAGEMENT"}</div><h1>{title}</h1><p>{subtitle}</p></div>
      <div className="topbar-actions">
        <label className="top-search"><Search size={16} /><input placeholder="Search parts, SKU..." value={query} onChange={(event) => { setQuery(event.target.value); onSearchStore(event.target.value); }} onKeyDown={(event) => { if (event.key === "Enter") onSubmitSearch(query); }} /><kbd>ENTER</kbd></label>
        <button className="icon-button notification-button" aria-label="Notifications" title="Notifications"><Bell size={18} /><i /></button>
        <span className="topbar-divider" />
        <div className="topbar-user"><div className="avatar">{initials(userName)}</div><span><b>{userName}</b><small>{roleLabels[role]}</small></span><ChevronDown size={14} /></div>
      </div>
    </header>
  );
}

function LoginScreen({ onLogin, onSignup, registeredCustomers }: { onLogin: (session: UserSession) => void; onSignup: (customer: RegisteredCustomer) => void; registeredCustomers: RegisteredCustomer[] }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [error, setError] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (mode === "signup") {
      if (password.length < 8) { setError("Choose a password with at least 8 characters."); return; }
      if (phone && (!phone.trim().startsWith("+92") || phone.replace(/\D/g, "").length !== 12)) {
        setError("Use Pakistani +92 format, for example +92 300 1234567.");
        return;
      }
      if (registeredCustomers.some((customer) => customer.email.toLowerCase() === email.trim().toLowerCase()) || demoAccounts.some((account) => account.email.toLowerCase() === email.trim().toLowerCase())) {
        setError("An account already uses this email. Please sign in instead.");
        return;
      }
      onSignup({ name: name.trim(), email: email.trim().toLowerCase(), password, phone: phone.trim() });
      return;
    }
    const account = demoAccounts.find((item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password);
    if (account) {
      onLogin({ role: account.role, email: account.email, name: account.role === "admin" ? "Ahmed Khan" : account.role === "cashier" ? "Raza Malik" : "Sarah Khan" });
      return;
    }
    const customer = registeredCustomers.find((item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password);
    if (customer) { onLogin({ role: "customer", email: customer.email, name: customer.name, phone: customer.phone }); return; }
    setError("That email and password don’t match a demo account. Please try again or create a customer account.");
  };
  return (
    <main className="login-page">
      <section className="login-showcase">
        <button className="brand-lockup login-brand"><span className="brand-emblem"><span /></span><span className="brand-words"><span>TOYOTA</span><small>PARTS & SERVICE</small></span></button>
        <div className="login-showcase-copy"><span className="hero-kicker"><span /> THE RIGHT PART. THE FIRST TIME.</span><h1>Made for the<br />long way <em>forward.</em></h1><p>Your trusted destination for genuine Toyota parts and dependable service in Pakistan.</p><div className="login-feature"><span><ShieldCheck size={18} /></span><div><b>Fit you can trust</b><small>Vehicle-checked parts, every time.</small></div></div><div className="login-feature"><span><Truck size={18} /></span><div><b>Here when you need us</b><small>One team for the showroom and beyond.</small></div></div></div>
        <div className="login-footnote"><span>ISLAMABAD · PAKISTAN</span><span>DEMO ENVIRONMENT · 2025</span></div>
      </section>
      <section className="login-panel"><div className="login-card"><div className="login-welcome"><div className="welcome-icon"><Gauge size={20} /></div><span className="eyebrow">{mode === "login" ? "WELCOME TO YOUR WORKSPACE" : "YOUR NEXT JOURNEY STARTS HERE"}</span><h2>{mode === "login" ? "Let’s get moving." : "Create your account."}</h2><p>{mode === "login" ? "Sign in to pick up where you left off." : "Save your favourite parts and keep up with your demo orders."}</p></div>
        <form className="login-form" onSubmit={submit}>{mode === "signup" && <><label>Full name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" maxLength={70} required /></label><label>Pakistani phone number <small>OPTIONAL</small><input type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+92 300 1234567" /></label></>}<label>Email address<input type="email" placeholder="you@example.com" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Password<input type="password" placeholder={mode === "login" ? "Enter your password" : "At least 8 characters"} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "signup" ? 8 : undefined} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>{error && <p className="form-error" role="alert">{error}</p>}<button type="submit" className="button button-dark button-wide">{mode === "login" ? "Sign in" : "Create customer account"} <ArrowRight size={16} /></button></form>
        {mode === "login" ? <>
          <button type="button" className="auth-switch" onClick={() => { setMode("signup"); setError(""); }}>New to Toyota Parts? <b>Create a customer account</b></button>
          <div className="demo-divider"><span /> DEMO ACCOUNTS <span /></div>
          <div className="demo-account-list">{demoAccounts.map((account) => <button key={account.role} className="demo-account" onClick={() => onLogin({ role: account.role, email: account.email, name: account.role === "admin" ? "Ahmed Khan" : account.role === "cashier" ? "Raza Malik" : "Sarah Khan" })}><span className={`demo-avatar demo-${account.role}`}>{account.initials}</span><span className="demo-account-info"><b>{account.label}</b><small>{account.email} · {account.password}</small></span><ArrowRight size={15} /></button>)}</div>
        </> : <button type="button" className="auth-switch auth-switch-back" onClick={() => { setMode("login"); setError(""); }}>Already have an account? <b>Sign in</b></button>}
        <p className="login-disclaimer"><ShieldCheck size={14} /> Demo only. Role access and customer accounts are stored in this browser—not production security.</p>
      </div><span className="login-legal">© 2025 Toyota Parts & Service · Frontend demo</span></section>
    </main>
  );
}

function StatCard({ label, value, delta, icon, tone, helper }: { label: string; value: string; delta?: string; icon: ReactNode; tone: string; helper: string }) {
  return <article className="stat-card"><div className="stat-top"><span className="stat-label">{label}</span><AppIcon className={tone}>{icon}</AppIcon></div><div className="stat-value">{value}</div><div className="stat-foot"><span className={`stat-change ${delta?.startsWith("-") ? "change-down" : ""}`}>{delta && <ArrowUpRight size={13} />}{delta}</span><span className="stat-helper">{helper}</span></div></article>;
}

function ProductTile({ product, onAdd, onDetails, onWishlist, wished, compact = false }: { product: Product; onAdd: (product: Product) => void; onDetails: (product: Product) => void; onWishlist?: (product: Product) => void; wished?: boolean; compact?: boolean }) {
  return (
    <article className={`product-tile ${compact ? "product-compact" : ""}`}>
      <div className="product-photo" style={{ backgroundImage: `linear-gradient(180deg,rgba(0,0,0,.01),rgba(14,24,40,.16)),url("${product.image}")` }}>
        <button className="photo-open-button" aria-label={`View ${product.name} details`} onClick={() => onDetails(product)} />
        {product.tag && <span className={`product-tag ${product.stock <= 5 ? "tag-alert" : ""}`}>{product.tag}</span>}
        {onWishlist && <button className={`wishlist-action ${wished ? "wished" : ""}`} onClick={() => onWishlist(product)} aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}><Heart size={16} fill={wished ? "currentColor" : "none"} /></button>}
        {product.stock === 0 && <span className="out-of-stock-label">OUT OF STOCK</span>}
      </div>
      <div className="product-copy"><span className="product-category">{product.category}</span><button className="product-name" onClick={() => onDetails(product)}>{product.name}</button><span className="product-part">Part no. {product.partNumber}</span>
        <div className="product-card-foot"><span className="product-price">{formatPKR(product.price)}</span>{product.stock > 0 ? <button className="add-cart-button" aria-label={`Add ${product.name} to cart`} onClick={() => onAdd(product)}><Plus size={16} /></button> : <span className="stock-sold">Unavailable</span>}</div>
      </div>
    </article>
  );
}

function Dashboard({ state, onNavigate, onProductDetails }: { state: StoreState; onNavigate: (module: Module) => void; onProductDetails: (product: Product) => void }) {
  const revenue = state.transactions.reduce((total, transaction) => total + transaction.total, 0);
  const lowStock = state.products.filter((product) => product.stock > 0 && product.stock <= 5);
  const outOfStock = state.products.filter((product) => product.stock === 0);
  return (
    <div className="page-content dashboard-page">
      <div className="welcome-banner"><div className="welcome-copy"><span className="welcome-kicker"><Sparkles size={14} /> GOOD MORNING, AHMED</span><h2>Every part of the picture.</h2><p>Your shop is in good shape. Here’s the latest from your business.</p><button className="welcome-cta" onClick={() => onNavigate("POS terminal")}>Open point of sale <ArrowRight size={15} /></button></div><div className="banner-art"><div className="banner-circle circle-one" /><div className="banner-circle circle-two" /><div className="banner-car"><CarFront size={74} strokeWidth={1.1} /></div><span className="banner-orbit">GENUINE PARTS. PEACE OF MIND.</span></div><div className="banner-vertical-text">ISLAMABAD · EST. 2016</div></div>
      <section className="stats-grid">
        <StatCard label="Total revenue" value={formatPKR(revenue)} delta="+12.8%" helper="vs. last month" icon={<Banknote size={19} />} tone="icon-red" />
        <StatCard label="Total orders" value={state.transactions.length.toLocaleString("en-PK")} delta="+8.2%" helper="vs. last month" icon={<ShoppingBag size={19} />} tone="icon-blue" />
        <StatCard label="Parts in stock" value={state.products.reduce((sum, product) => sum + product.stock, 0).toLocaleString("en-PK")} delta={`${state.products.length} SKUs`} helper="across all categories" icon={<Package size={19} />} tone="icon-gold" />
        <StatCard label="Needs attention" value={(lowStock.length + outOfStock.length).toString().padStart(2, "0")} delta={`${outOfStock.length} out of stock`} helper={`${lowStock.length} running low`} icon={<Activity size={19} />} tone="icon-green" />
      </section>
      <div className="dashboard-grid">
        <section className="panel sales-panel"><div className="panel-header"><div><span className="eyebrow">THE BIG PICTURE</span><h3>Sales overview</h3></div><select className="period-select" aria-label="Sales chart period"><option>This week</option><option>This month</option><option>This year</option></select></div><div className="sales-total"><strong>{formatPKR(revenue)}</strong><span className="trend-positive"><ArrowUpRight size={14} /> 12.8%</span></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 8, right: 9, left: -20, bottom: 0 }}><defs><linearGradient id="salesFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#e51b32" stopOpacity={0.17} /><stop offset="100%" stopColor="#e51b32" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#edf0f4" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#98a1ad" }} dy={11} /><YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#98a1ad" }} tickFormatter={(value: number) => value === 0 ? "0" : `${Math.round(value / 1000)}k`} /><Tooltip formatter={(value) => [formatPKR(Number(value)), "Sales"]} contentStyle={{ borderRadius: 10, border: "1px solid #e8ebf0", fontSize: 12 }} /><Area type="monotone" dataKey="value" stroke="#dc1f36" strokeWidth={2.5} fill="url(#salesFill)" activeDot={{ r: 5, fill: "#dc1f36", stroke: "#fff", strokeWidth: 3 }} /></AreaChart></ResponsiveContainer></div><div className="chart-footnote"><span><i className="chart-legend-dot" /> Sales this week</span><span>Updated just now</span></div></section>
        <section className="panel stock-panel"><div className="panel-header"><div><span className="eyebrow">STOCK WATCH</span><h3>Needs your attention</h3></div><button className="text-link" onClick={() => onNavigate("Inventory")}>View inventory <ArrowRight size={14} /></button></div>{lowStock.length === 0 && outOfStock.length === 0 ? <div className="empty-mini"><CheckCircle2 size={24} /><p>Everything is well stocked.</p></div> : <div className="stock-watch-list">{[...outOfStock, ...lowStock].slice(0, 5).map((product) => <div className="stock-watch-row" key={product.id}><span className={`stock-icon ${product.stock === 0 ? "stock-empty" : ""}`}><Package size={17} /></span><span className="stock-product"><b>{product.name}</b><small>{product.sku}</small></span><span className={`stock-pill ${product.stock === 0 ? "stock-pill-empty" : ""}`}>{product.stock === 0 ? "Out of stock" : `${product.stock} left`}</span></div>)}</div>}<button className="stock-order-cta" onClick={() => onNavigate("Inventory")}><PackagePlus size={16} /> Manage inventory <ArrowRight size={14} /></button></section>
      </div>
      <section className="panel recent-panel"><div className="panel-header"><div><span className="eyebrow">HOT OFF THE COUNTER</span><h3>Recent transactions</h3></div><button className="text-link" onClick={() => onNavigate("Transactions")}>All transactions <ArrowRight size={14} /></button></div><TransactionTable transactions={state.transactions.slice(0, 4)} /></section>
      <section className="panel quick-products"><div className="panel-header"><div><span className="eyebrow">FROM THE SHELVES</span><h3>Popular Toyota parts</h3></div><button className="text-link" onClick={() => onNavigate("Inventory")}>Manage products <ArrowRight size={14} /></button></div><div className="quick-product-grid">{state.products.slice(0, 4).map((product) => <button key={product.id} className="quick-product-card" onClick={() => onProductDetails(product)}><span className="quick-part-icon"><Package size={18} /></span><span><b>{product.name}</b><small>{formatPKR(product.price)}</small></span><ArrowRight size={15} /></button>)}</div></section>
      <div className="security-notice"><ShieldCheck size={15} /><span>This is a frontend-only demo. Roles and payments are simulated; no real authentication, transactions, or inventory are connected.</span></div>
    </div>
  );
}

function TransactionTable({ transactions, state, onReceipt }: { transactions: Transaction[]; state?: StoreState; onReceipt?: (transaction: Transaction) => void }) {
  if (!transactions.length) return <div className="empty-state"><div><FileText size={23} /></div><h3>No transactions yet</h3><p>{state?.products.length ? "Completed sales will show up here." : "Add a product before making your first sale."}</p></div>;
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>ITEMS</th><th>PAYMENT</th><th>STATUS</th><th>AMOUNT</th><th /></tr></thead><tbody>{transactions.map((transaction) => {
    const itemCount = transaction.items.reduce((sum, item) => sum + item.quantity, 0);
    return <tr key={transaction.id}><td><span className="order-id">{transaction.id}</span><small className="table-subtext">{new Date(transaction.date).toLocaleString("en-PK", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small></td><td><span className="customer-cell"><span className="customer-avatar">{initials(transaction.customer)}</span>{transaction.customer}</span></td><td>{itemCount} {itemCount === 1 ? "item" : "items"}</td><td><span className="payment-cell">{transaction.paymentMethod === "Cash" ? <Banknote size={15} /> : transaction.paymentMethod === "Card" ? <CreditCard size={15} /> : <Wallet size={15} />}{transaction.paymentMethod}</span></td><td><span className="status-complete"><i /> Complete</span></td><td className="amount-cell">{formatPKR(transaction.total)}</td><td><button className="icon-button table-action" aria-label={`View receipt for ${transaction.id}`} title="View receipt" onClick={() => onReceipt?.(transaction)}><ArrowRight size={16} /></button></td></tr>;
  })}</tbody></table></div>;
}

function TransactionsPage({ state, role, onReceipt }: { state: StoreState; role: Role; onReceipt: (transaction: Transaction) => void }) {
  const [filter, setFilter] = useState("");
  const transactions = state.transactions.filter((transaction) => (role !== "customer" || transaction.customer === state.customerName) && `${transaction.id} ${transaction.customer}`.toLowerCase().includes(filter.toLowerCase()));
  return <div className="page-content"><div className="section-title-row"><div><span className="eyebrow">KEEP EVERY SALE IN VIEW</span><h2>{role === "customer" ? "Your orders" : "Transactions"}</h2><p>{role === "customer" ? "A handy record of your Toyota parts orders." : "A clear record of what’s moved through the shop."}</p></div><div className="section-actions"><label className="table-search"><Search size={16} /><input placeholder="Find an order..." value={filter} onChange={(event) => setFilter(event.target.value)} /></label>{role === "admin" && <button className="button button-light" onClick={() => { const csv = ["Order,Customer,Date,Payment,Amount", ...transactions.map((item) => `${item.id},"${item.customer}",${item.date},${item.paymentMethod},${item.total}`)].join("\n"); const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); link.download = "toyota-parts-transactions.csv"; link.click(); URL.revokeObjectURL(link.href); }}>Export CSV <ArrowDownRight size={15} /></button>}</div></div><section className="panel table-panel"><TransactionTable transactions={transactions} onReceipt={onReceipt} /></section></div>;
}

function InventoryPage({ products, categoryOptions, onSave, onDelete }: { products: Product[]; categoryOptions: Category[]; onSave: (product: Product) => void; onDelete: (productId: string) => void }) {
  const categories = categoryOptions;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [stockFilter, setStockFilter] = useState("All stock");
  const [editing, setEditing] = useState<Product | null | "new">(null);
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);
  const [formError, setFormError] = useState("");
  const filtered = products.filter((product) => {
    const matchesText = `${product.name} ${product.sku} ${product.partNumber}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === "All categories" || product.category === category;
    const matchesStock = stockFilter === "All stock" || (stockFilter === "Low stock" ? product.stock > 0 && product.stock <= 5 : stockFilter === "Out of stock" ? product.stock === 0 : product.stock > 5);
    return matchesText && matchesCategory && matchesStock;
  });
  const openEditor = (product: Product | null) => {
    setFormError("");
    setEditing(product ?? "new");
    setDraft(product ? {
      name: product.name, sku: product.sku, partNumber: product.partNumber, category: product.category,
      price: product.price.toString(), stock: product.stock.toString(), description: product.description,
      condition: product.condition, image: product.image,
      model: product.compatibility[0]?.model ?? "", years: product.compatibility[0]?.years.join(", ") ?? "",
      variants: product.compatibility[0]?.variants?.join(", ") ?? "",
    } : emptyDraft);
  };
  const updateDraft = <K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const submitProduct = (event: FormEvent) => {
    event.preventDefault();
    const price = Number(draft.price);
    const stock = Number(draft.stock);
    if (!draft.name.trim() || !draft.sku.trim() || !draft.partNumber.trim()) { setFormError("Add a product name, SKU, and part number."); return; }
    if (!Number.isInteger(price) || price <= 0 || !Number.isInteger(stock) || stock < 0) { setFormError("Enter a whole-number PKR price above zero and a whole-number stock amount of zero or more."); return; }
    const compatibleYears = draft.years.split(",").map((year) => Number(year.trim())).filter((year) => Number.isInteger(year) && year >= 1900 && year <= 2100);
    if (draft.model && !compatibleYears.length) { setFormError("Add at least one valid model year between 1900 and 2100."); return; }
    if (draft.years.trim() && !draft.model) { setFormError("Choose a Toyota model before adding compatible years."); return; }
    if (draft.years.trim() && compatibleYears.length !== draft.years.split(",").filter((year) => year.trim()).length) { setFormError("Every compatible year must be a whole number between 1900 and 2100."); return; }
    const base = editing !== "new" && editing ? editing : null;
    const duplicate = products.find((product) => product.id !== base?.id && (product.sku.toLowerCase() === draft.sku.trim().toLowerCase() || product.partNumber.toLowerCase() === draft.partNumber.trim().toLowerCase()));
    if (duplicate) { setFormError(`SKU or part number already belongs to “${duplicate.name}”.`); return; }
    const compatibility = draft.model && compatibleYears.length
      ? [{ model: draft.model as Product["compatibility"][number]["model"], years: compatibleYears, ...(draft.variants.trim() ? { variants: draft.variants.split(",").map((variant) => variant.trim()).filter(Boolean) } : {}) }]
      : base?.compatibility ?? [];
    onSave({
      id: base?.id ?? crypto.randomUUID(),
      name: draft.name.trim(), sku: draft.sku.trim(), partNumber: draft.partNumber.trim(), category: draft.category,
      price, stock, description: draft.description.trim(), condition: draft.condition,
      image: draft.image.trim() || base?.image || "/parts/air-filter.svg",
      compatibility,
      ...(stock > 0 && stock <= 5 ? { tag: "Low stock" } : stock === 0 ? { tag: "Out of stock" } : base?.tag && base.tag !== "Low stock" && base.tag !== "Out of stock" ? { tag: base.tag } : {}),
    });
    setEditing(null);
  };
  return <div className="page-content"><div className="section-title-row"><div><span className="eyebrow">YOUR PARTS, ALL IN ONE PLACE</span><h2>Inventory</h2><p>{products.length} Toyota parts in your catalogue. Select a product to update its details.</p></div><div className="section-actions"><button className="button button-dark" onClick={() => openEditor(null)}><Plus size={16} /> Add a product</button></div></div>
    <div className="inventory-stats"><div><Package size={18} /><span><b>{products.length}</b> products</span></div><div><CheckCircle2 size={18} /><span><b>{products.filter((product) => product.stock > 5).length}</b> in stock</span></div><div className="inventory-low"><Activity size={18} /><span><b>{products.filter((product) => product.stock > 0 && product.stock <= 5).length}</b> running low</span></div><div className="inventory-out"><X size={18} /><span><b>{products.filter((product) => product.stock === 0).length}</b> out of stock</span></div></div>
    <section className="panel inventory-panel"><div className="inventory-toolbar"><label className="table-search inventory-search"><Search size={16} /><input placeholder="Search name, SKU or part number..." value={query} onChange={(event) => setQuery(event.target.value)} /></label><label className="select-with-icon"><Filter size={15} /><select value={category} onChange={(event) => setCategory(event.target.value)}><option>All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="select-with-icon"><SlidersHorizontal size={15} /><select value={stockFilter} onChange={(event) => setStockFilter(event.target.value)}><option>All stock</option><option>In stock</option><option>Low stock</option><option>Out of stock</option></select></label></div><div className="table-scroll"><table className="data-table inventory-table"><thead><tr><th>PART</th><th>SKU / PART NO.</th><th>CATEGORY</th><th>PRICE</th><th>ON HAND</th><th>CONDITION</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map((product) => <tr key={product.id}><td><button className="inventory-product" onClick={() => openEditor(product)}><span className="inventory-thumb" style={{ backgroundImage: `url("${product.image}")` }} /><span><b>{product.name}</b><small>{product.compatibility.map((entry) => entry.model).join(", ") || "Fitment not listed"}</small></span></button></td><td><span className="order-id">{product.sku}</span><small className="table-subtext">{product.partNumber}</small></td><td><span className="category-chip">{product.category}</span></td><td className="amount-cell">{formatPKR(product.price)}</td><td><span className={`stock-count ${product.stock === 0 ? "count-out" : product.stock <= 5 ? "count-low" : ""}`}><i />{product.stock === 0 ? "Out of stock" : product.stock <= 5 ? `${product.stock} left` : product.stock}</span></td><td><span className="condition-cell">{product.condition}</span></td><td><span className="row-actions"><button className="icon-button table-action" aria-label={`Edit ${product.name}`} title="Edit product" onClick={() => openEditor(product)}><Settings size={15} /></button><button className="icon-button table-action delete-action" aria-label={`Delete ${product.name}`} title="Delete product" onClick={() => window.confirm(`Remove "${product.name}" from the catalogue?`) && onDelete(product.id)}><Trash2 size={15} /></button></span></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty-state"><div><Search size={22} /></div><h3>No matching parts</h3><p>Try adjusting your search or filters.</p></div>}</div><div className="table-foot">Showing <b>{filtered.length}</b> of {products.length} products</div></section>
    {editing && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}><section className="dialog product-dialog"><div className="dialog-header"><div><span className="eyebrow">PRODUCT CATALOGUE</span><h2>{editing === "new" ? "Add a product" : "Edit product"}</h2></div><button className="icon-button" aria-label="Close dialog" onClick={() => setEditing(null)}><X size={19} /></button></div><form onSubmit={submitProduct} className="product-form"><div className="form-grid"><label className="span-two">Product name<input value={draft.name} onChange={(event) => updateDraft("name", event.target.value)} placeholder="e.g. Genuine oil filter" required /></label><label>SKU<input value={draft.sku} onChange={(event) => updateDraft("sku", event.target.value)} placeholder="TOY-FIL-001" required /></label><label>Part number<input value={draft.partNumber} onChange={(event) => updateDraft("partNumber", event.target.value)} placeholder="90915-YZZE1" required /></label><label>Category<select value={draft.category} onChange={(event) => updateDraft("category", event.target.value as Category)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label>Condition<select value={draft.condition} onChange={(event) => updateDraft("condition", event.target.value as "New" | "Used")}><option>New</option><option>Used</option></select></label><label>Price (PKR)<input type="number" min="1" step="1" value={draft.price} onChange={(event) => updateDraft("price", event.target.value)} placeholder="2850" required /></label><label>Available stock<input type="number" min="0" step="1" value={draft.stock} onChange={(event) => updateDraft("stock", event.target.value)} placeholder="24" required /></label><label>Toyota model (optional)<select value={draft.model} onChange={(event) => updateDraft("model", event.target.value)}><option value="">Not specified</option>{vehicleModels.map((model) => <option key={model}>{model}</option>)}</select></label><label>Compatible years (optional)<input value={draft.years} onChange={(event) => updateDraft("years", event.target.value)} placeholder="2020, 2021, 2022" /></label><label className="span-two">Compatible variants (optional)<input value={draft.variants} onChange={(event) => updateDraft("variants", event.target.value)} placeholder="1.6L, 1.8L" /><small>Only enter verified fitment. Separate years and variants with commas.</small></label><label className="span-two">Description<textarea value={draft.description} onChange={(event) => updateDraft("description", event.target.value)} placeholder="Tell customers about this part." rows={3} /></label><label className="span-two">Product image URL (optional)<input value={draft.image} onChange={(event) => updateDraft("image", event.target.value)} placeholder="https://..." /></label></div>{formError && <p className="form-error" role="alert">{formError}</p>}<div className="dialog-actions"><button type="button" className="button button-light" onClick={() => setEditing(null)}>Cancel</button><button type="submit" className="button button-dark">{editing === "new" ? "Add product" : "Save changes"} <ArrowRight size={15} /></button></div></form></section></div>}
  </div>;
}

function PosPage({ state, setProducts, onSale, onReceipt, discountLimitPercent }: { state: StoreState; setProducts: (products: Product[]) => void; onSale: (transaction: Transaction) => void; onReceipt: (transaction: Transaction) => void; discountLimitPercent: number }) {
  const categories = state.categories;
  const [cart, setCart] = useState<CartLine[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All parts");
  const [discountInput, setDiscountInput] = useState("0");
  const [taxRateInput, setTaxRateInput] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState<Transaction["paymentMethod"]>("Cash");
  const [amountInput, setAmountInput] = useState("");
  const [customer, setCustomer] = useState("Walk-in customer");
  const [message, setMessage] = useState("");
  const availableProducts = state.products.filter((product) => product.stock > 0 && `${product.name} ${product.sku} ${product.partNumber}`.toLowerCase().includes(query.toLowerCase()) && (category === "All parts" || product.category === category));
  const cartDetails = cart.map((line) => ({ line, product: state.products.find((product) => product.id === line.productId) })).filter((item): item is { line: CartLine; product: Product } => Boolean(item.product));
  const subtotal = cartDetails.reduce((sum, item) => sum + item.line.quantity * item.product.price, 0);
  const requestedDiscount = Number(discountInput) || 0;
  const maximumDiscount = subtotal * discountLimitPercent / 100;
  const discount = Math.min(Math.max(0, requestedDiscount), maximumDiscount);
  const parsedTaxRate = Number(taxRateInput);
  const validTaxRate = Number.isFinite(parsedTaxRate) && parsedTaxRate >= 0 && parsedTaxRate <= 100;
  const taxRate = validTaxRate ? parsedTaxRate : 0;
  const tax = Math.round((subtotal - discount) * taxRate / 100);
  const total = subtotal - discount + tax;
  const amountReceived = paymentMethod === "Cash" ? Number(amountInput) || 0 : total;
  const change = Math.max(0, amountReceived - total);
  const quantity = (id: string) => cart.find((line) => line.productId === id)?.quantity ?? 0;
  const addToCart = (product: Product) => {
    setMessage("");
    if (quantity(product.id) + 1 > product.stock) { setMessage(`Only ${product.stock} ${product.stock === 1 ? "unit is" : "units are"} available for ${product.name}.`); return; }
    setCart((current) => current.some((line) => line.productId === product.id)
      ? current.map((line) => line.productId === product.id ? { ...line, quantity: line.quantity + 1 } : line)
      : [...current, { productId: product.id, quantity: 1 }]);
  };
  const changeQuantity = (product: Product, amount: number) => {
    const next = quantity(product.id) + amount;
    if (next > product.stock) { setMessage(`Only ${product.stock} ${product.stock === 1 ? "unit is" : "units are"} available for ${product.name}.`); return; }
    setCart((current) => next <= 0 ? current.filter((line) => line.productId !== product.id) : current.map((line) => line.productId === product.id ? { ...line, quantity: next } : line));
  };
  const checkout = (event: FormEvent) => {
    event.preventDefault();
    setMessage("");
    if (!cartDetails.length) { setMessage("Add a part to the cart before checking out."); return; }
    if (!Number.isInteger(requestedDiscount) || requestedDiscount < 0 || requestedDiscount > maximumDiscount) { setMessage(`Discount must be a whole amount between Rs 0 and ${formatPKR(maximumDiscount)} (${discountLimitPercent}% of the subtotal).`); return; }
    if (!validTaxRate) { setMessage("Enter a valid tax rate between 0 and 100%."); return; }
    if (paymentMethod === "Cash" && amountReceived < total) { setMessage(`Amount received is short by ${formatPKR(total - amountReceived)}.`); return; }
    if (cartDetails.some(({ line, product }) => line.quantity > product.stock)) { setMessage("The cart exceeds available stock. Update the quantities before checkout."); return; }
    const metadata = createTransactionMetadata("POS");
    const transaction: Transaction = {
      ...metadata,
      customer: customer.trim() || "Walk-in customer",
      items: cartDetails.map(({ line, product }) => ({ productId: product.id, quantity: line.quantity, price: product.price })),
      subtotal, discount, taxRate, total, paymentMethod,
      amountReceived: paymentMethod === "Cash" ? amountReceived : total,
      change: paymentMethod === "Cash" ? change : 0,
      channel: "POS",
    };
    setProducts(state.products.map((product) => {
      const sold = cart.find((line) => line.productId === product.id)?.quantity ?? 0;
      const stock = product.stock - sold;
      const tag = stock === 0 ? "Out of stock" : stock <= 5 ? "Low stock" : product.tag === "Out of stock" || product.tag === "Low stock" ? undefined : product.tag;
      return sold ? { ...product, stock, tag } : product;
    }));
    onSale(transaction);
    setCart([]);
    setDiscountInput("0");
    setAmountInput("");
    onReceipt(transaction);
  };
  return (
    <div className="page-content pos-page">
      <div className="section-title-row pos-heading">
        <div><span className="eyebrow">READY WHEN YOU ARE</span><h2>Point of sale</h2><p>Find a part, build the basket, and you’re good to go.</p></div>
        <span className="pos-live"><i /> COUNTER OPEN</span>
      </div>
      <div className="pos-layout">
        <section className="panel pos-catalog">
          <div className="pos-search-bar">
            <label className="table-search"><Search size={17} /><input autoFocus placeholder="Search by name, SKU or part number..." value={query} onChange={(event) => setQuery(event.target.value)} /></label>
            <button className="icon-button scanner-button" title="Barcode scanning is not connected in this demo" aria-label="Barcode scanning is not connected in this demo"><SlidersHorizontal size={17} /></button>
          </div>
          <div className="category-tabs">
            <button className={category === "All parts" ? "category-tab active-tab" : "category-tab"} onClick={() => setCategory("All parts")}>All parts</button>
            {categories.map((item) => <button key={item} className={category === item ? "category-tab active-tab" : "category-tab"} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
          <div className="pos-product-grid">
            {availableProducts.map((product) => (
              <button key={product.id} className="pos-product-card" onClick={() => addToCart(product)}>
                <span className="pos-product-image" style={{ backgroundImage: `linear-gradient(180deg,transparent 58%,rgba(17,26,41,.16)),url("${product.image}")` }}><span className="pos-stock">{product.stock} in stock</span><span className="pos-plus"><Plus size={18} /></span></span>
                <span className="pos-product-info"><span className="product-category">{product.category}</span><b>{product.name}</b><small>{product.partNumber}</small><strong>{formatPKR(product.price)}</strong></span>
              </button>
            ))}
          </div>
          {availableProducts.length === 0 && <div className="empty-state"><div><Package size={22} /></div><h3>No parts found</h3><p>Try another search or category.</p></div>}
        </section>
        <form className="panel cart-panel" onSubmit={checkout}>
          <div className="cart-header"><div><span className="eyebrow">YOUR COUNTER</span><h3>Current sale <span>{cart.length.toString().padStart(2, "0")}</span></h3></div><button type="button" className="text-link clear-cart" onClick={() => { setCart([]); setMessage(""); }}>Clear all</button></div>
          <label className="cart-customer">CUSTOMER NAME<input value={customer} onChange={(event) => setCustomer(event.target.value)} placeholder="Walk-in customer" /></label>
          <div className="cart-items">
            {cartDetails.length ? cartDetails.map(({ line, product }) => (
              <div className="cart-item" key={product.id}>
                <span className="cart-item-thumb" style={{ backgroundImage: `url("${product.image}")` }} />
                <span className="cart-item-copy"><b>{product.name}</b><small>{formatPKR(product.price)} each</small><span className="quantity-control"><button type="button" aria-label={`Decrease ${product.name} quantity`} onClick={() => changeQuantity(product, -1)}><Minus size={12} /></button><span>{line.quantity}</span><button type="button" aria-label={`Increase ${product.name} quantity`} onClick={() => changeQuantity(product, 1)}><Plus size={12} /></button></span></span>
                <span className="cart-line-total">{formatPKR(line.quantity * product.price)}</span>
                <button type="button" className="cart-remove" aria-label={`Remove ${product.name} from cart`} onClick={() => setCart((current) => current.filter((item) => item.productId !== product.id))}><X size={14} /></button>
              </div>
            )) : <div className="cart-empty"><ShoppingCart size={22} /><b>Your basket is ready</b><span>Add parts from the catalogue to get started.</span></div>}
          </div>
          <div className="cart-totals">
            <div><span>Subtotal</span><b>{formatPKR(subtotal)}</b></div>
            <div className="cart-adjust-row"><label htmlFor="discount">Discount <small>up to {discountLimitPercent}%</small></label><span className="money-input">Rs <input id="discount" type="number" min="0" max={maximumDiscount} step="1" value={discountInput} onChange={(event) => setDiscountInput(event.target.value)} aria-label="Discount amount in PKR" /></span></div>
            {discount > 0 && <div className="muted-totals-row"><span>Discount applied</span><span>−{formatPKR(discount)}</span></div>}
            <div className="cart-adjust-row"><label htmlFor="tax-rate">Tax rate <small>configurable</small></label><span className="money-input money-percent"><input id="tax-rate" type="number" min="0" max="100" step="0.5" value={taxRateInput} onChange={(event) => setTaxRateInput(event.target.value)} aria-label="Tax rate percentage" />%</span></div>
            {tax > 0 && <div className="muted-totals-row"><span>Tax ({taxRate}%)</span><span>{formatPKR(tax)}</span></div>}
            <div className="grand-total"><span>Total due</span><strong>{formatPKR(total)}</strong></div>
          </div>
          <div className="payment-label">PAYMENT METHOD</div>
          <div className="payment-methods">{(["Cash", "Card", "Bank transfer"] as const).map((method) => <button type="button" key={method} className={`payment-option ${paymentMethod === method ? "payment-selected" : ""}`} onClick={() => setPaymentMethod(method)}><span>{method === "Cash" ? <Banknote size={16} /> : method === "Card" ? <CreditCard size={16} /> : <Wallet size={16} />}</span>{method}</button>)}</div>
          {paymentMethod === "Cash" && <div className="cash-row"><label htmlFor="amount-received">Cash received</label><span className="money-input">Rs <input id="amount-received" type="number" min="0" step="1" value={amountInput} onChange={(event) => setAmountInput(event.target.value)} placeholder="0" /></span><small>Change <b>{formatPKR(change)}</b></small></div>}
          {message && <p className="pos-error" role="alert">{message}</p>}
          <button type="submit" className="button button-red checkout-button">Complete sale <ArrowRight size={16} /></button>
          <p className="pos-secure"><ShieldCheck size={13} /> Demo sale · No real payment processed</p>
        </form>
      </div>
    </div>
  );
}

function StorePage({ state, cart, setCart, onToggleWishlist, onPurchase, onDetails, initialQuery }: { state: StoreState; cart: CartLine[]; setCart: (cart: CartLine[]) => void; onToggleWishlist: (productId: string) => void; onPurchase: (lines: CartLine[]) => boolean; onDetails: (product: Product) => void; initialQuery: string }) {
  const categories = state.categories;
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("All parts");
  const [vehicle, setVehicle] = useState("");
  const [year, setYear] = useState("");
  const [variant, setVariant] = useState("");
  const [compatibilityRan, setCompatibilityRan] = useState(false);
  const [compatibilityMessage, setCompatibilityMessage] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(initialQuery), 0);
    return () => window.clearTimeout(timer);
  }, [initialQuery]);
  const matchingProducts = state.products.filter((product) => product.stock > 0 && `${product.name} ${product.sku} ${product.partNumber}`.toLowerCase().includes(query.toLowerCase()) && (category === "All parts" || product.category === category));
  const compatible = compatibilityRan && vehicle && year ? matchingProducts.filter((product) => product.compatibility.some((entry) => entry.model === vehicle && entry.years.includes(Number(year)) && (!variant || !entry.variants || entry.variants.includes(variant)))) : matchingProducts;
  const cartItems = cart.map((line) => ({ line, product: state.products.find((product) => product.id === line.productId) })).filter((item): item is { line: CartLine; product: Product } => Boolean(item.product));
  const cartCount = cartItems.reduce((sum, item) => sum + item.line.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.line.quantity * item.product.price, 0);
  const supportedYears = [...new Set(state.products.flatMap((product) => product.compatibility.filter((entry) => !vehicle || entry.model === vehicle).flatMap((entry) => entry.years)))].sort((a, b) => b - a);
  const supportedVariants = [...new Set(state.products.flatMap((product) => product.compatibility.filter((entry) => entry.model === vehicle && (!year || entry.years.includes(Number(year)))).flatMap((entry) => entry.variants ?? [])))].sort();
  const addToCart = (product: Product) => {
    const line = cart.find((item) => item.productId === product.id);
    if ((line?.quantity ?? 0) + 1 > product.stock) { setCheckoutError(`Only ${product.stock} ${product.stock === 1 ? "unit is" : "units are"} available for ${product.name}.`); setCartOpen(true); return; }
    setCart(line ? cart.map((item) => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...cart, { productId: product.id, quantity: 1 }]);
    setCheckoutError("");
  };
  const updateQuantity = (product: Product, next: number) => {
    if (next > product.stock) { setCheckoutError(`Only ${product.stock} units of ${product.name} are in stock.`); return; }
    setCart(next <= 0 ? cart.filter((line) => line.productId !== product.id) : cart.map((line) => line.productId === product.id ? { ...line, quantity: next } : line));
  };
  const runCompatibility = () => {
    if (!vehicle || !year) { setCompatibilityMessage("Choose your Toyota model and year to check fitment."); setCompatibilityRan(false); return; }
    setCompatibilityMessage("");
    setCompatibilityRan(true);
  };
  const checkout = () => {
    if (!cartItems.length) { setCheckoutError("Your basket is empty. Add a Toyota part to continue."); return; }
    const unavailable = cartItems.find(({ line, product }) => product.stock < line.quantity);
    if (unavailable) { setCheckoutError(`Not enough stock for ${unavailable.product.name}. Update your basket to continue.`); return; }
    if (!onPurchase(cart)) {
      setCheckoutError("Stock changed while you were shopping. Please review your basket.");
      return;
    }
    setCart([]);
    setCartOpen(false);
    setCheckoutError("");
  };
  return <div className="store-page"><div className="store-announcement"><span><Sparkles size={13} /> YOUR TOYOTA. THE RIGHT PARTS.</span><span>ISLAMABAD, PAKISTAN · PRICES IN PKR</span></div><section className="store-hero"><span className="hero-kicker"><span /> GENUINE PARTS. A BETTER FIT.</span><h2>Keep your Toyota<br />going <em>strong.</em></h2><p>Thoughtful parts for the journeys that matter.<br />Find a fit for your Toyota and get back on the road.</p><button className="hero-button" onClick={() => document.getElementById("parts-catalogue")?.scrollIntoView({ behavior: "smooth" })}>Find your part <ArrowRight size={16} /></button><div className="store-hero-image" /><div className="hero-image-label"><span>01 / BUILT AROUND THE DRIVE</span><i /></div><div className="hero-side-note">A LITTLE MORE CONFIDENCE, EVERY MILE.</div></section>
    <section className="store-trust-strip"><div><ShieldCheck size={19} /><span><b>Genuine Toyota parts</b><small>Fitment starts with the details</small></span></div><i /><div><CarFront size={20} /><span><b>Find your fit</b><small>Model and year compatibility</small></span></div><i /><div><Truck size={19} /><span><b>Made for Pakistan</b><small>Local parts and PKR pricing</small></span></div></section>
    <section className="fitment-section"><div className="fitment-intro"><span className="eyebrow">A BETTER FIT STARTS HERE</span><h3>Let’s find your Toyota.</h3><p>Share your model and year. We’ll show only the parts that match the fitment in our catalogue.</p></div><div className="fitment-controls"><label>YOUR MODEL<select value={vehicle} onChange={(event) => { setVehicle(event.target.value); setYear(""); setVariant(""); setCompatibilityRan(false); }}><option value="">Choose your Toyota</option>{vehicleModels.map((model) => <option key={model}>{model}</option>)}</select></label><label>MODEL YEAR<select value={year} onChange={(event) => { setYear(event.target.value); setVariant(""); setCompatibilityRan(false); }} disabled={!vehicle}><option value="">Choose year</option>{supportedYears.map((item) => <option key={item}>{item}</option>)}</select></label><label>VARIANT <span className="optional-text">OPTIONAL</span><select value={variant} onChange={(event) => setVariant(event.target.value)} disabled={!year || supportedVariants.length === 0}><option value="">All listed variants</option>{supportedVariants.map((item) => <option key={item}>{item}</option>)}</select></label><button className="button button-dark fitment-button" onClick={runCompatibility}><CarFront size={17} /> Find matching parts <ArrowRight size={15} /></button></div>{compatibilityMessage && <p className="form-error" role="alert">{compatibilityMessage}</p>}</section>
    <section className="store-catalogue" id="parts-catalogue"><div className="store-catalogue-heading"><div><span className="eyebrow">THE PARTS YOU CAME FOR</span><h3>{compatibilityRan ? `Fits your ${vehicle} ${year}` : "Made for the road ahead."}</h3><p>{compatibilityRan ? `${compatible.length} part${compatible.length === 1 ? "" : "s"} matched to the fitment in our catalogue${variant ? ` for ${variant}` : ""}.` : "Well-chosen Toyota parts, with the details up front."}</p></div><div className="store-heading-actions"><label className="table-search store-search"><Search size={16} /><input placeholder="Find a part..." value={query} onChange={(event) => { setQuery(event.target.value); setCompatibilityRan(false); }} /></label><button className="button button-light cart-open-button" onClick={() => setCartOpen(true)}><ShoppingCart size={16} /> Basket <span>{cartCount}</span></button></div></div><div className="store-category-filter">{["All parts", ...categories].map((item) => <button key={item} className={category === item ? "category-tab active-tab" : "category-tab"} onClick={() => setCategory(item)}>{item}</button>)}</div>{compatibilityRan && compatible.length === 0 ? <div className="compatibility-empty"><div><CarFront size={24} /></div><b>No matching parts in the catalogue yet.</b><p>We don’t have a confirmed fit for a {vehicle} {year}{variant ? ` ${variant}` : ""} in this demo. Try another vehicle or contact the shop before ordering.</p><button className="text-link" onClick={() => setCompatibilityRan(false)}>Browse all Toyota parts <ArrowRight size={14} /></button></div> : <div className="store-product-grid">{compatible.map((product, index) => <ProductTile key={`${product.id}-${index}`} product={product} onAdd={addToCart} onDetails={onDetails} onWishlist={() => onToggleWishlist(product.id)} wished={state.wishlist.includes(product.id)} />)}</div>}</section><footer className="store-footer"><span className="brand-emblem"><span /></span><span>TOYOTA PARTS & SERVICE · ISLAMABAD</span><span>Genuine fitment, good people, and the long road ahead.</span></footer>
    {cartOpen && <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}><aside className="cart-drawer"><div className="drawer-heading"><div><span className="eyebrow">YOUR PICKS</span><h3>Your basket <span>({cartCount})</span></h3></div><button className="icon-button" aria-label="Close basket" onClick={() => setCartOpen(false)}><X size={19} /></button></div><div className="drawer-items">{cartItems.length ? cartItems.map(({ line, product }) => <div className="cart-item drawer-cart-item" key={product.id}><span className="cart-item-thumb" style={{ backgroundImage: `url("${product.image}")` }} /><span className="cart-item-copy"><b>{product.name}</b><small>{formatPKR(product.price)} each</small><span className="quantity-control"><button aria-label={`Decrease ${product.name} quantity`} onClick={() => updateQuantity(product, line.quantity - 1)}><Minus size={12} /></button><span>{line.quantity}</span><button aria-label={`Increase ${product.name} quantity`} onClick={() => updateQuantity(product, line.quantity + 1)}><Plus size={12} /></button></span></span><span className="cart-line-total">{formatPKR(line.quantity * product.price)}</span><button className="cart-remove" aria-label={`Remove ${product.name}`} onClick={() => updateQuantity(product, 0)}><Trash2 size={14} /></button></div>) : <div className="cart-empty"><ShoppingBag size={24} /><b>A little room for something useful.</b><span>Explore Toyota parts that fit the journey.</span><button className="text-link" onClick={() => setCartOpen(false)}>Continue browsing <ArrowRight size={14} /></button></div>}</div>{cartItems.length > 0 && <div className="drawer-summary"><div><span>Subtotal</span><b>{formatPKR(cartTotal)}</b></div><small>Delivery and final details are handled by the shop. Demo checkout only.</small>{checkoutError && <p className="form-error" role="alert">{checkoutError}</p>}<button className="button button-red button-wide" onClick={checkout}>Place demo order <ArrowRight size={16} /></button><button className="drawer-continue" onClick={() => setCartOpen(false)}>Continue shopping</button></div>}</aside></div>}
  </div>;
}

function ReportsPage({ state }: { state: StoreState }) {
  const categorySales = state.categories.map((category, index) => {
    const productIds = state.products.filter((product) => product.category === category).map((product) => product.id);
    const total = state.transactions.reduce((sum, transaction) => sum + transaction.items.filter((item) => productIds.includes(item.productId)).reduce((lineSum, item) => lineSum + item.quantity * item.price, 0), 0);
    return { category, total, percent: Math.min(100, total ? Math.max(8, 24 + index * 9) : 0) };
  }).filter((item) => item.total > 0).sort((a, b) => b.total - a.total);
  const posSales = state.transactions.filter((item) => item.channel === "POS").reduce((sum, item) => sum + item.total, 0);
  const onlineSales = state.transactions.filter((item) => item.channel === "Online").reduce((sum, item) => sum + item.total, 0);
  const revenue = posSales + onlineSales;
  return <div className="page-content"><div className="section-title-row"><div><span className="eyebrow">A CLEARER VIEW OF THE BUSINESS</span><h2>Reports</h2><p>Sales and product performance from the demo transactions.</p></div><span className="report-period"><Activity size={15} /> LIFETIME SNAPSHOT</span></div><div className="report-cards"><StatCard label="Gross sales" value={formatPKR(revenue)} delta="+12.8%" helper="vs. last month" icon={<Banknote size={18} />} tone="icon-red" /><StatCard label="Point-of-sale" value={formatPKR(posSales)} delta={`${state.transactions.filter((item) => item.channel === "POS").length} sales`} helper="in-store counter" icon={<CreditCard size={18} />} tone="icon-blue" /><StatCard label="Online store" value={formatPKR(onlineSales)} delta={`${state.transactions.filter((item) => item.channel === "Online").length} orders`} helper="customer channel" icon={<ShoppingBag size={18} />} tone="icon-green" /></div><div className="report-grid"><section className="panel sales-panel"><div className="panel-header"><div><span className="eyebrow">REVENUE MOVEMENT</span><h3>Sales overview</h3></div><span className="report-period">LAST 7 DAYS</span></div><div className="chart-area report-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 10, right: 8, left: -17, bottom: 0 }}><defs><linearGradient id="reportFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#e51b32" stopOpacity={0.16} /><stop offset="100%" stopColor="#e51b32" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#edf0f4" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#98a1ad" }} /><YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#98a1ad" }} tickFormatter={(value: number) => value ? `${Math.round(value / 1000)}k` : "0"} /><Tooltip formatter={(value) => [formatPKR(Number(value)), "Sales"]} /><Area type="monotone" dataKey="value" stroke="#dc1f36" strokeWidth={2.5} fill="url(#reportFill)" /></AreaChart></ResponsiveContainer></div></section><section className="panel category-report"><div className="panel-header"><div><span className="eyebrow">WHAT’S MOVING</span><h3>Sales by category</h3></div></div>{categorySales.length ? <div className="category-report-list">{categorySales.map((item, index) => <div key={item.category} className="category-report-row"><div><span className={`report-cat-icon report-cat-${index % 4}`}><Package size={15} /></span><b>{item.category}</b><strong>{formatPKR(item.total)}</strong></div><span className="progress-track"><i style={{ width: `${item.percent}%` }} /></span></div>)}</div> : <div className="empty-mini">No category sales recorded yet.</div>}</section></div><section className="panel recent-panel"><div className="panel-header"><div><span className="eyebrow">THE LATEST</span><h3>Recent transactions</h3></div></div><TransactionTable transactions={state.transactions.slice(0, 5)} state={state} /></section><div className="report-caveat"><ShieldCheck size={16} /><span>Figures use demo transactions and sample chart data. This frontend demo is not connected to accounting software or a live business.</span></div></div>;
}

function CustomersPage({ state, onReceipt }: { state: StoreState; onReceipt: (transaction: Transaction) => void }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const customerNames = [...new Set(state.transactions.map((transaction) => transaction.customer))];
  const customers = customerNames
    .map((name) => {
      const orders = state.transactions.filter((transaction) => transaction.customer === name);
      return { name, orders, total: orders.reduce((sum, order) => sum + order.total, 0) };
    })
    .filter((customer) => customer.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.total - a.total);
  const selectedTransactions = state.transactions.filter((transaction) => transaction.customer === selected);
  return (
    <div className="page-content">
      <div className="section-title-row">
        <div><span className="eyebrow">KNOW THE PEOPLE BEHIND THE ORDERS</span><h2>Customers</h2><p>Customer details are based on demo order history. No private accounts are connected.</p></div>
        <span className="report-period"><UsersRound size={15} /> {customerNames.length} DEMO CUSTOMERS</span>
      </div>
      {selected && (
        <section className="panel customer-detail-panel">
          <div className="panel-header"><div><span className="eyebrow">ORDER HISTORY</span><h3>{selected}</h3></div><button className="text-link" onClick={() => setSelected("")}><ArrowRight className="back-arrow" size={14} /> All customers</button></div>
          <TransactionTable transactions={selectedTransactions} state={state} onReceipt={onReceipt} />
        </section>
      )}
      {!selected && (
        <section className="panel customer-list-panel">
          <div className="inventory-toolbar"><label className="table-search inventory-search"><Search size={16} /><input placeholder="Find a customer..." value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>
          {customers.length ? <div className="table-scroll"><table className="data-table customers-table"><thead><tr><th>CUSTOMER</th><th>ORDERS</th><th>SPEND</th><th>LATEST ORDER</th><th /></tr></thead><tbody>
            {customers.map((customer) => {
              const latest = customer.orders.reduce((current, transaction) => transaction.date > current.date ? transaction : current);
              return <tr key={customer.name}><td><span className="customer-cell"><span className="customer-avatar">{initials(customer.name)}</span><b>{customer.name}</b></span></td><td>{customer.orders.length} orders</td><td className="amount-cell">{formatPKR(customer.total)}</td><td>{new Date(latest.date).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}</td><td><button className="button button-light customer-view-button" onClick={() => setSelected(customer.name)}>View orders <ArrowRight size={14} /></button></td></tr>;
            })}
          </tbody></table></div> : <div className="empty-state"><div><UsersRound size={22} /></div><h3>No matching customers</h3><p>Try a different name.</p></div>}
        </section>
      )}
      <div className="report-caveat"><ShieldCheck size={16} /><span>Customer records are assembled from mock transactions. Customer creation, contact details, and live communications are not connected in this demo.</span></div>
    </div>
  );
}

function CategoriesPage({ state, onCategoriesChange }: { state: StoreState; onCategoriesChange: (categories: Category[]) => void }) {
  const [newCategory, setNewCategory] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const addCategory = (event: FormEvent) => {
    event.preventDefault();
    const name = newCategory.trim();
    if (!name) { setError("Enter a category name."); setMessage(""); return; }
    if (name.length > 32) { setError("Keep the category name to 32 characters or fewer."); setMessage(""); return; }
    if (state.categories.some((category) => category.toLowerCase() === name.toLowerCase())) { setError("That category is already in your catalogue."); setMessage(""); return; }
    onCategoriesChange([...state.categories, name]);
    setNewCategory("");
    setError("");
    setMessage(`“${name}” is now available in the catalogue.`);
  };
  const removeCategory = (name: string) => {
    const inUse = state.products.some((product) => product.category === name);
    if (inUse) { setError(`Move or remove the products in “${name}” before deleting this category.`); setMessage(""); return; }
    if (!window.confirm(`Remove the “${name}” category?`)) return;
    onCategoriesChange(state.categories.filter((category) => category !== name));
    setError("");
    setMessage(`“${name}” was removed.`);
  };
  return (
    <div className="page-content">
      <div className="section-title-row"><div><span className="eyebrow">KEEP THE CATALOGUE EASY TO EXPLORE</span><h2>Categories</h2><p>Manage how Toyota parts are grouped in the admin, POS, and online store.</p></div><span className="report-period"><Layers size={15} /> {state.categories.length} CATEGORIES</span></div>
      <section className="panel category-manager">
        <div className="panel-header"><div><span className="eyebrow">ADD A NEW GROUP</span><h3>Organise the parts catalogue</h3></div></div>
        <form className="category-add-form" onSubmit={addCategory}><label className="category-name-field"><span>Category name</span><input value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="e.g. Wiper blades" maxLength={32} /></label><button className="button button-dark" type="submit"><Plus size={15} /> Add category</button></form>
        {error && <p className="form-error category-feedback" role="alert">{error}</p>}
        {!error && message && <p className="success-message category-feedback" role="status">{message}</p>}
        <div className="category-manager-grid">{state.categories.map((category) => {
          const productCount = state.products.filter((product) => product.category === category).length;
          return <div className="category-manager-card" key={category}><span className="category-manager-icon"><Package size={18} /></span><span className="category-manager-copy"><b>{category}</b><small>{productCount} {productCount === 1 ? "part" : "parts"} in the catalogue</small></span><button className="icon-button delete-action" disabled={productCount > 0} title={productCount ? "Move or remove products from this category first" : `Delete ${category}`} aria-label={`Delete ${category} category`} onClick={() => removeCategory(category)}><Trash2 size={15} /></button></div>;
        })}</div>
      </section>
      <div className="report-caveat"><ShieldCheck size={16} /><span>Category changes are saved in this browser and appear in product editing, the POS, and the online-store filters.</span></div>
    </div>
  );
}

function TeamOffersPage({ discountLimitPercent, onDiscountLimitChange }: { discountLimitPercent: number; onDiscountLimitChange: (value: number) => void }) {
  const [input, setInput] = useState(String(discountLimitPercent));
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setInput(String(discountLimitPercent)), 0);
    return () => window.clearTimeout(timer);
  }, [discountLimitPercent]);
  const saveLimit = (event: FormEvent) => {
    event.preventDefault();
    const value = Number(input);
    if (!Number.isInteger(value) || value < 0 || value > 30) {
      setError("Enter a whole-number discount limit between 0% and 30%.");
      setMessage("");
      return;
    }
    onDiscountLimitChange(value);
    setError("");
    setMessage(`The maximum demo discount is now ${value}%.`);
  };
  const team = demoAccounts.filter((account) => account.role !== "customer");
  return (
    <div className="page-content">
      <div className="section-title-row"><div><span className="eyebrow">WHO CAN HELP AT THE COUNTER?</span><h2>Team & offers</h2><p>Keep track of demo access and set a simple discount limit for POS sales.</p></div></div>
      <section className="panel team-panel">
        <div className="panel-header"><div><span className="eyebrow">DEMO TEAM ACCESS</span><h3>People in your workspace</h3></div><span className="report-period"><UsersRound size={14} /> {team.length} DEMO ACCOUNTS</span></div>
        <div className="team-account-list">{team.map((account) => <div className="team-account-row" key={account.email}><span className={`demo-avatar demo-${account.role}`}>{account.initials}</span><span className="team-account-copy"><b>{account.label}</b><small>{account.email}</small></span><span className="team-role">{roleLabels[account.role]}</span><span className="team-password">Demo password <b>{account.password}</b></span></div>)}</div>
        <p className="team-disclaimer"><ShieldCheck size={15} /> These sample credentials are for this frontend demo only. Role access is not real production security.</p>
      </section>
      <section className="panel discount-policy">
        <div className="panel-header"><div><span className="eyebrow">POINT-OF-SALE SETTINGS</span><h3>Discount policy</h3><p>Set the maximum manual discount a cashier can apply to a demo sale.</p></div><span className="discount-policy-icon"><Percent size={19} /></span></div>
        <form className="discount-policy-form" onSubmit={saveLimit}><label>Maximum discount<input type="number" min="0" max="30" step="1" value={input} onChange={(event) => setInput(event.target.value)} /><span>%</span></label><span className="discount-policy-help">Choose a whole number from 0% to 30%.</span><button className="button button-dark" type="submit">Save discount limit <Check size={14} /></button></form>
        {error && <p className="form-error" role="alert">{error}</p>}
        {!error && message && <p className="success-message" role="status">{message}</p>}
      </section>
      <div className="report-caveat"><ShieldCheck size={16} /><span>Team credentials and the discount policy are mock data stored only in this browser. No real staff accounts, authorization, or promotion engine are connected.</span></div>
    </div>
  );
}

function AccountPage({ state, customerName, customerEmail, customerPhone, onNavigate, onUpdateProfile }: { state: StoreState; customerName: string; customerEmail: string; customerPhone: string; onNavigate: (module: Module) => void; onUpdateProfile: (name: string, phone: string) => void }) {
  const [name, setName] = useState(customerName);
  const [phone, setPhone] = useState(customerPhone);
  const [saved, setSaved] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => { setName(customerName); setPhone(customerPhone); }, 0);
    return () => window.clearTimeout(timer);
  }, [customerName, customerPhone]);
  const submitProfile = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) { setSaved("Please enter a name before saving."); return; }
    if (phone && (!phone.trim().startsWith("+92") || phone.replace(/\D/g, "").length !== 12)) {
      setSaved("Use Pakistani +92 format, for example +92 300 1234567.");
      return;
    }
    onUpdateProfile(name.trim(), phone.trim());
    setSaved("Your demo profile has been updated.");
  };
  return (
    <div className="page-content">
      <div className="section-title-row"><div><span className="eyebrow">YOUR DETAILS, YOUR WAY</span><h2>My account</h2><p>Manage your demo profile and find your previous orders.</p></div></div>
      <div className="account-layout">
        <section className="panel account-profile">
          <div className="account-profile-heading"><span className="avatar account-avatar">{initials(customerName)}</span><div><span className="eyebrow">CUSTOMER PROFILE</span><h3>{customerName}</h3><p>Customer · Online store demo</p></div><BadgeCheck size={20} /></div>
          <form className="account-form" onSubmit={submitProfile}>
            <label>Full name<input value={name} maxLength={70} onChange={(event) => setName(event.target.value)} required /></label>
            <label>Email address<input type="email" value={customerEmail} readOnly /></label>
            <label>Pakistani phone number<input type="tel" value={phone} placeholder="+92 300 1234567" onChange={(event) => setPhone(event.target.value)} /></label>
            <button className="button button-dark">Save profile <Check size={15} /></button>
            {saved && <p className={saved.startsWith("Please") || saved.startsWith("Use ") ? "form-error" : "success-message"} role="status">{saved}</p>}
          </form>
        </section>
        <section className="panel account-links">
          <span className="eyebrow">YOUR TOYOTA PARTS</span>
          <button onClick={() => onNavigate("Transactions")}><span className="account-link-icon"><FileText size={19} /></span><span><b>Order history</b><small>{state.transactions.filter((transaction) => transaction.customer === state.customerName).length} demo orders</small></span><ArrowRight size={16} /></button>
          <button onClick={() => onNavigate("Wishlist")}><span className="account-link-icon wishlist-icon"><Heart size={19} /></span><span><b>Your wishlist</b><small>{state.wishlist.length} saved part{state.wishlist.length === 1 ? "" : "s"}</small></span><ArrowRight size={16} /></button>
          <button onClick={() => onNavigate("Online store")}><span className="account-link-icon fitment-icon"><CarFront size={19} /></span><span><b>Find compatible parts</b><small>Choose your model and year</small></span><ArrowRight size={16} /></button>
          <div className="account-security"><ShieldCheck size={15} /><span>Account and profile are simulated locally for this frontend demo.</span></div>
        </section>
      </div>
    </div>
  );
}

function WishlistPage({ state, onToggleWishlist, onDetails, onAdd, onNavigate }: { state: StoreState; onToggleWishlist: (productId: string) => void; onDetails: (product: Product) => void; onAdd: (product: Product) => void; onNavigate: (module: Module) => void }) {
  const saved = state.products.filter((product) => state.wishlist.includes(product.id));
  return <div className="page-content"><div className="section-title-row"><div><span className="eyebrow">SAVED FOR ANOTHER DAY</span><h2>Your wishlist</h2><p>The Toyota parts you’ve bookmarked for later.</p></div></div>{saved.length ? <div className="store-product-grid wishlist-grid">{saved.map((product) => <div key={product.id} className="wishlist-product-wrap"><ProductTile product={product} onAdd={onAdd} onDetails={onDetails} onWishlist={() => onToggleWishlist(product.id)} wished={state.wishlist.includes(product.id)} /><button className="wishlist-remove" onClick={() => onToggleWishlist(product.id)}><Trash2 size={14} /> Remove</button></div>)}</div> : <section className="panel wishlist-empty"><div><Heart size={24} /></div><h3>No saved parts just yet.</h3><p>Tap the heart on a part to keep it close.</p><button className="button button-dark" onClick={() => onNavigate("Online store")}>Explore the parts catalogue <ArrowRight size={15} /></button></section>}</div>;
}

function ReceiptModal({ transaction, products, onClose }: { transaction: Transaction; products: Product[]; onClose: () => void }) {
  return <div className="modal-backdrop receipt-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="dialog receipt-dialog"><div className="receipt-modal-toolbar"><span className="eyebrow">SALE COMPLETED</span><div><button className="button button-light" onClick={() => window.print()}><Printer size={15} /> Print</button><button className="icon-button" aria-label="Close receipt" onClick={onClose}><X size={18} /></button></div></div><div className="receipt-paper"><div className="receipt-brand"><span className="brand-emblem"><span /></span><b>TOYOTA PARTS & SERVICE</b><small>ISLAMABAD · PAKISTAN</small></div><span className="receipt-rule" /><span className="receipt-tag">{transaction.channel === "POS" ? "SALES RECEIPT" : "DEMO ONLINE ORDER"}</span><div className="receipt-meta"><span>Order<b>{transaction.id}</b></span><span>Date<b>{new Date(transaction.date).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })}</b></span><span>Customer<b>{transaction.customer}</b></span><span>Payment<b>{transaction.paymentMethod}</b></span></div><span className="receipt-rule" /><div className="receipt-items">{transaction.items.map((item, index) => { const product = products.find((entry) => entry.id === item.productId); return <div key={`${item.productId}-${index}`}><span>{product?.name ?? "Toyota part"}<small>{item.quantity} × {formatPKR(item.price)}</small></span><b>{formatPKR(item.quantity * item.price)}</b></div>; })}</div><span className="receipt-rule" /><div className="receipt-math"><span>Subtotal<b>{formatPKR(transaction.subtotal)}</b></span>{transaction.discount > 0 && <span>Discount<b>−{formatPKR(transaction.discount)}</b></span>}{transaction.taxRate > 0 && <span>Tax ({transaction.taxRate}%)<b>{formatPKR(Math.round((transaction.subtotal - transaction.discount) * transaction.taxRate / 100))}</b></span>}<strong>TOTAL<b>{formatPKR(transaction.total)}</b></strong></div><span className="receipt-rule" /><div className="receipt-paid"><span>Amount received<b>{formatPKR(transaction.amountReceived)}</b></span><span>Change<b>{formatPKR(transaction.change)}</b></span></div><div className="receipt-thanks">Thank you for choosing Toyota Parts.</div><small className="receipt-demo">DEMO RECEIPT · NO REAL PAYMENT PROCESSED</small></div><button className="button button-dark button-wide" onClick={onClose}>Done <Check size={15} /></button></section></div>;
}

function ProductDetailsModal({ product, onClose, onAdd }: { product: Product; onClose: () => void; onAdd: (product: Product) => void }) {
  return <div className="modal-backdrop product-details-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="dialog product-details-dialog"><button className="icon-button details-close" aria-label="Close details" onClick={onClose}><X size={18} /></button><div className="details-photo" style={{ backgroundImage: `url("${product.image}")` }}>{product.stock === 0 && <span className="out-of-stock-label">OUT OF STOCK</span>}</div><div className="details-content"><span className="eyebrow">{product.category.toUpperCase()} · {product.condition.toUpperCase()}</span><h2>{product.name}</h2><span className="details-part">Part no. {product.partNumber} <i /> SKU {product.sku}</span><p>{product.description}</p><div className="details-price">{formatPKR(product.price)}<span>PKR</span></div><div className="details-fitment"><b><CarFront size={16} /> Confirmed fitment in this demo</b>{product.compatibility.length ? product.compatibility.map((item) => <span key={item.model}>{item.model} · {item.years.join(", ")}{item.variants?.length ? ` · ${item.variants.join(", ")}` : ""}</span>) : <span>No verified model fitment listed for this product.</span>}</div><span className={`stock-count ${product.stock === 0 ? "count-out" : product.stock <= 5 ? "count-low" : ""}`}><i />{product.stock === 0 ? "Currently unavailable" : product.stock <= 5 ? `Only ${product.stock} left` : `${product.stock} in stock`}</span><button className="button button-red button-wide" disabled={product.stock === 0} onClick={() => { onAdd(product); onClose(); }}>{product.stock ? "Add to basket" : "Out of stock"} <ShoppingCart size={16} /></button></div></section></div>;
}

export default function Home() {
  const [state, setState] = useState<StoreState>(getDefaultState);
  const [session, setSession] = useState<UserSession | null>(null);
  const [active, setActive] = useState<Module>("Overview");
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [toast, setToast] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [storeQuery, setStoreQuery] = useState("");
  const [onlineCart, setOnlineCart] = useState<CartLine[]>([]);
  const [receipt, setReceipt] = useState<Transaction | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(storageKey);
        if (saved) {
          const parsed: unknown = JSON.parse(saved);
          if (!isRecord(parsed) || parsed.version !== 1 || !isStoredState(parsed.state)) {
            throw new Error("The saved demo data is invalid or from an unsupported version.");
          }
          setState(parsed.state);
          const storedSession = parsed.session;
          if (storedSession === null) {
            setSession(null);
          } else if (
            isRecord(storedSession)
            && (storedSession.role === "admin" || storedSession.role === "cashier" || storedSession.role === "customer")
            && typeof storedSession.email === "string"
            && typeof storedSession.name === "string"
          ) {
            const restoredSession = storedSession as UserSession;
            setSession(restoredSession);
            setActive(restoredSession.role === "admin" ? "Overview" : restoredSession.role === "cashier" ? "POS terminal" : "Online store");
          } else {
            throw new Error("The saved demo account is invalid.");
          }
        }
      } catch (error) {
        console.error("Could not restore the Toyota parts demo from local storage.", error);
        setStorageError("Saved demo data could not be read, so fresh demo data is being used. Clear this site’s local storage to dismiss this message.");
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify({ version: 1, state, session }));
      } catch (error) {
        console.error("Could not save the Toyota parts demo to local storage.", error);
        setStorageError("Changes could not be saved in this browser. Check available local storage and try again.");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [state, session, hydrated]);

  const title = active === "Overview" ? "Overview" : active === "POS terminal" ? "Point of sale" : active === "Online store" ? "Toyota parts, thoughtfully chosen." : active === "My account" ? "My account" : active === "Wishlist" ? "Your wishlist" : active === "Transactions" ? (session?.role === "customer" ? "Your orders" : "Transactions") : active === "Inventory" ? "Inventory" : active === "Categories" ? "Categories" : active === "Customers" ? "Customers" : active === "Team & offers" ? "Team & offers" : "Reports";
  const subtitle = active === "Overview" ? "Your shop at a glance. Clear view of sales, stock, and orders." : active === "POS terminal" ? "A fast, straightforward way to help someone find the right part." : active === "Inventory" ? "Keep your shelves and catalogue in sync." : active === "Categories" ? "Organise parts across every Toyota shopping channel." : active === "Customers" ? "Customer and order details from the demo transaction history." : active === "Team & offers" ? "Demo access and point-of-sale discount settings." : active === "Transactions" ? "Every sale, in one clear place." : active === "Reports" ? "A little more clarity for your next decision." : active === "Online store" ? "Genuine Toyota parts, for the journey ahead." : active === "My account" ? "The details behind your Toyota parts orders." : active === "Wishlist" ? "The parts you’ve saved for later." : "";
  const lowStock = useMemo(() => state.products.filter((product) => product.stock > 0 && product.stock <= 5).length + state.products.filter((product) => product.stock === 0).length, [state.products]);

  const navigate = (module: Module) => {
    const allowed = session?.role === "admin"
      ? ["Overview", "POS terminal", "Inventory", "Categories", "Customers", "Team & offers", "Transactions", "Reports", "Online store"]
      : session?.role === "cashier"
        ? ["POS terminal", "Transactions"]
        : ["Online store", "My account", "Transactions", "Wishlist"];
    if (!allowed.includes(module)) {
      setToast("This view isn’t available for your demo role.");
      return;
    }
    setActive(module);
  };

  const addSale = (transaction: Transaction) => {
    setState((current) => ({ ...current, transactions: [transaction, ...current.transactions] }));
    setToast("Sale complete. Your stock and transaction history are up to date.");
  };

  const purchaseOnline = (lines: CartLine[]): boolean => {
    const currentProducts = state.products;
    const insufficient = lines.find((line) => (currentProducts.find((product) => product.id === line.productId)?.stock ?? 0) < line.quantity);
    if (insufficient) {
      setToast("Stock changed while you were shopping. Please review your basket.");
      return false;
    }
    const items = lines.map((line) => {
      const product = currentProducts.find((item) => item.id === line.productId)!;
      return { productId: product.id, quantity: line.quantity, price: product.price };
    });
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
    const transaction: Transaction = {
      ...createTransactionMetadata("WEB"),
      customer: state.customerName,
      items,
      subtotal,
      discount: 0,
      taxRate: 0,
      total: subtotal,
      paymentMethod: "Card",
      amountReceived: subtotal,
      change: 0,
      channel: "Online",
    };
    setState((current) => ({
      ...current,
      products: current.products.map((product) => {
        const sold = lines.find((line) => line.productId === product.id)?.quantity ?? 0;
        const stock = product.stock - sold;
        const tag = stock === 0 ? "Out of stock" : stock <= 5 ? "Low stock" : product.tag === "Out of stock" || product.tag === "Low stock" ? undefined : product.tag;
        return sold ? { ...product, stock, tag } : product;
      }),
      transactions: [transaction, ...current.transactions],
    }));
    setReceipt(transaction);
    setToast("Your demo order is in. Stock has been updated.");
    return true;
  };

  const toggleWishlist = (productId: string) => {
    const isSaved = state.wishlist.includes(productId);
    setState((current) => ({ ...current, wishlist: isSaved ? current.wishlist.filter((id) => id !== productId) : [...current.wishlist, productId] }));
    setToast(isSaved ? "Removed from your wishlist." : "Saved to your wishlist.");
  };

  const addStoreItem = (product: Product) => {
    const line = onlineCart.find((item) => item.productId === product.id);
    if ((line?.quantity ?? 0) >= product.stock) {
      setToast(`Only ${product.stock} ${product.stock === 1 ? "unit is" : "units are"} available.`);
      return;
    }
    setOnlineCart(line
      ? onlineCart.map((item) => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...onlineCart, { productId: product.id, quantity: 1 }]);
    setToast(`${product.name} added to your basket.`);
  };

  const login = (nextSession: UserSession) => {
    setSession(nextSession);
    setActive(nextSession.role === "admin" ? "Overview" : nextSession.role === "cashier" ? "POS terminal" : "Online store");
    if (nextSession.role === "customer") {
      setState((current) => ({ ...current, customerName: nextSession.name, customerPhone: nextSession.phone ?? "" }));
    }
    setStoreQuery("");
  };

  const registerCustomer = (customer: RegisteredCustomer) => {
    setState((current) => ({
      ...current,
      customerName: customer.name,
      customerPhone: customer.phone,
      registeredCustomers: [...current.registeredCustomers, customer],
    }));
    login({ role: "customer", email: customer.email, name: customer.name, phone: customer.phone });
  };

  if (!hydrated) return <main className="boot-screen"><span className="brand-emblem"><span /></span><p>Opening your Toyota Parts workspace…</p></main>;
  if (!session) return <>{storageError && <div className="storage-warning" role="alert"><ShieldCheck size={16} />{storageError}</div>}<LoginScreen onLogin={login} onSignup={registerCustomer} registeredCustomers={state.registeredCustomers} /></>;

  return (
    <main className={`app-shell role-${session.role}`}>
      <Sidebar
        role={session.role}
        userName={session.name}
        active={active}
        onNavigate={navigate}
        onLogout={() => { setSession(null); setActive("Overview"); setOnlineCart([]); }}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        lowStock={lowStock}
      />
      <section className="main-column">
        <Header
          title={title}
          subtitle={subtitle}
          role={session.role}
          userName={session.name}
          onOpenNav={() => setMobileOpen(true)}
          onSearchStore={setStoreQuery}
          onSubmitSearch={() => navigate(session.role === "cashier" ? "POS terminal" : "Online store")}
        />
        <div className="main-scroll">
          {storageError && (
            <div className="storage-warning content-warning" role="alert">
              <ShieldCheck size={16} />{storageError}
            </div>
          )}
          {session.role === "admin" && active === "Overview" && (
            <Dashboard state={state} onNavigate={navigate} onProductDetails={setSelectedProduct} />
          )}
          {active === "POS terminal" && (session.role === "admin" || session.role === "cashier") && (
            <PosPage
              state={state}
              setProducts={(products) => setState((current) => ({ ...current, products }))}
              onSale={addSale}
              onReceipt={setReceipt}
              discountLimitPercent={state.maxDiscountPercent}
            />
          )}
          {active === "Inventory" && session.role === "admin" && (
            <InventoryPage
              products={state.products}
              categoryOptions={state.categories}
              onSave={(product) => setState((current) => ({
                ...current,
                products: current.products.some((item) => item.id === product.id)
                  ? current.products.map((item) => item.id === product.id ? product : item)
                  : [product, ...current.products],
              }))}
              onDelete={(productId) => {
                setState((current) => ({
                  ...current,
                  products: current.products.filter((item) => item.id !== productId),
                  wishlist: current.wishlist.filter((id) => id !== productId),
                }));
                setToast("Product removed from the catalogue.");
              }}
            />
          )}
          {active === "Categories" && session.role === "admin" && (
            <CategoriesPage
              state={state}
              onCategoriesChange={(nextCategories) => setState((current) => ({ ...current, categories: nextCategories }))}
            />
          )}
          {active === "Customers" && session.role === "admin" && (
            <CustomersPage state={state} onReceipt={setReceipt} />
          )}
          {active === "Team & offers" && session.role === "admin" && (
            <TeamOffersPage
              discountLimitPercent={state.maxDiscountPercent}
              onDiscountLimitChange={(value) => setState((current) => ({ ...current, maxDiscountPercent: value }))}
            />
          )}
          {active === "Transactions" && (
            <TransactionsPage state={state} role={session.role} onReceipt={setReceipt} />
          )}
          {active === "Reports" && session.role === "admin" && <ReportsPage state={state} />}
          {active === "Online store" && (session.role === "admin" || session.role === "customer") && (
            <StorePage
              state={state}
              cart={onlineCart}
              setCart={setOnlineCart}
              onToggleWishlist={toggleWishlist}
              onPurchase={purchaseOnline}
              onDetails={setSelectedProduct}
              initialQuery={storeQuery}
            />
          )}
          {active === "My account" && session.role === "customer" && (
            <AccountPage
              state={state}
              customerName={session.name}
              customerEmail={session.email}
              customerPhone={state.customerPhone}
              onNavigate={navigate}
              onUpdateProfile={(name, phone) => {
                setState((current) => ({
                  ...current,
                  customerName: name,
                  customerPhone: phone,
                  registeredCustomers: current.registeredCustomers.map((customer) => customer.email === session.email ? { ...customer, name, phone } : customer),
                }));
                setSession((current) => current ? { ...current, name, phone } : current);
                setToast("Your demo profile has been updated.");
              }}
            />
          )}
          {active === "Wishlist" && session.role === "customer" && (
            <WishlistPage
              state={state}
              onToggleWishlist={toggleWishlist}
              onDetails={setSelectedProduct}
              onAdd={addStoreItem}
              onNavigate={navigate}
            />
          )}
          {!["Overview", "POS terminal", "Inventory", "Categories", "Customers", "Team & offers", "Transactions", "Reports", "Online store", "My account", "Wishlist"].includes(active) && (
            <div className="empty-state"><h3>This view isn’t available for your demo role.</h3></div>
          )}
        </div>
      </section>
      {toast && <Toast message={toast} onClose={() => setToast("")} />}
      {receipt && <ReceiptModal transaction={receipt} products={state.products} onClose={() => setReceipt(null)} />}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAdd={(product) => { addStoreItem(product); setSelectedProduct(null); }}
        />
      )}
    </main>
  );
}
