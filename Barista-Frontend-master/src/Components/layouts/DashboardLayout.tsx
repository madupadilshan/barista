import React from "react";
import { Outlet, useNavigate, useLocation, Navigate } from "react-router-dom";
import {
  Home,
  Users,
  ShoppingBag,
  ClipboardList,
  LogOut,
  Menu,
  X,
  Coffee,
  User,
  UtensilsCrossed,
  ShoppingCart,
  Percent,
  HelpCircle,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../store/slice/authSlice";
import type { RootState } from "../../store/store";

const SidebarMiniCart: React.FC = () => {
  const { items } = useSelector((s: RootState) => s.cart);
  const navigate = useNavigate();

  const preview = items.slice(0, 3);
  const total = items.reduce((sum, i) => sum + i.item.price * (i.quantity || 1), 0);

  if (items.length === 0) return (
    <div className="rounded-xl border border-neutral-200 bg-white p-3 shadow-sm">
      <div className="flex items-center gap-2 text-sm font-medium text-neutral-800">
        <ShoppingCart className="h-4 w-4" /> Cart
      </div>
      <p className="mt-2 text-sm text-neutral-600">Your cart is empty.</p>
    </div>
  );

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
          <ShoppingCart className="h-4 w-4" /> Cart ({items.length})
        </div>
        <button
          onClick={() => navigate("/orders")}
          className="text-xs font-medium text-amber-700 hover:underline"
        >View</button>
      </div>
      <ul className="mt-2 space-y-2">
        {preview.map((i) => (
          <li key={i.item._id} className="flex items-center justify-between text-sm">
            <span className="max-w-[60%] truncate text-neutral-700" title={i.item.name}>{i.item.name}</span>
            <span className="tabular-nums text-neutral-900 font-medium">LKR {(i.item.price * (i.quantity || 1)).toFixed(2)}</span>
          </li>
        ))}
      </ul>
      {items.length > 3 && (
        <p className="mt-1 text-xs text-neutral-500">+{items.length - 3} more item(s)</p>
      )}
      <div className="mt-3 flex items-center justify-between border-t pt-2">
        <span className="text-sm text-neutral-600">Total</span>
        <span className="text-sm font-semibold text-neutral-900">LKR {total.toFixed(2)}</span>
      </div>
      <button
        onClick={() => navigate("/orders")}
        className="mt-3 w-full rounded-lg bg-neutral-900 px-3 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
      >Checkout</button>
    </div>
  );
};

const SpecialsCard: React.FC = () => (
  <div className="relative overflow-hidden rounded-xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
    <div className="absolute -right-6 -top-6 rotate-12 opacity-20">
      <Percent className="h-24 w-24" />
    </div>
    <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">Today’s Special</p>
    <h4 className="mt-1 text-sm font-bold text-amber-900">10% off on Cappuccino</h4>
    <p className="mt-1 text-xs text-amber-800/80">Use code <span className="rounded bg-white/70 px-1 py-0.5 font-mono">BREW10</span> at checkout</p>
  </div>
);

const Footer: React.FC = () => (
    <footer className="w-full bg-neutral-100/60 p-4 md:p-6 text-sm text-neutral-600 border-t border-neutral-200 flex flex-col md:flex-row items-center justify-between">
      <div className="flex items-center space-x-2 mb-2 md:mb-0">
        <Coffee className="h-4 w-4 text-amber-700" />
        <p>© {new Date().getFullYear()} Barista. All rights reserved.</p>
      </div>
      <nav className="flex space-x-4">
        <a href="#" className="hover:underline">Privacy Policy</a>
        <a href="#" className="hover:underline">Terms of Service</a>
        <a href="#" className="hover:underline">Contact</a>
      </nav>
    </footer>
);

const DashboardLayout: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const { isAuthenticated, role, user } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const getMenuItems = () => {
    if (role === "barista") {
      return [
        { path: "/", label: "Dashboard", icon: <Home className="h-5 w-5" /> },
        { path: "/customers", label: "Customers", icon: <Users className="h-5 w-5" /> },
        { path: "/items", label: "Items", icon: <ShoppingBag className="h-5 w-5" /> },
        { path: "/orders", label: "Orders", icon: <ClipboardList className="h-5 w-5" /> },
      ];
    } else {
      return [
        { path: "/", label: "Menu", icon: <UtensilsCrossed className="h-5 w-5" /> },
        { path: "/orders", label: "My Orders", icon: <ClipboardList className="h-5 w-5" /> },
      ];
    }
  };

  const menuItems = getMenuItems();

  if (!isAuthenticated) return <Navigate to="/login" />;

  return (
    <div className="flex h-screen bg-neutral-50 text-neutral-900">
      {/* Mobile toggle */}
      <div className="fixed left-4 top-4 z-50 lg:hidden">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-lg bg-white p-2 shadow ring-1 ring-neutral-200 hover:bg-neutral-50"
        >
          {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 transform bg-white shadow-xl ring-1 ring-neutral-200 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } flex flex-col`}
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
      >
        {/* Brand */}
        <div className="flex h-16 items-center gap-2 border-b border-neutral-200 px-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800 ring-1 ring-amber-200">
            <Coffee className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold">BARISTA</h1>
            <p className="-mt-0.5 text-xs text-neutral-500">Brew • Bite • Enjoy</p>
          </div>
        </div>

        {/* User card */}
        <div className="border-b border-neutral-200 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-900 text-white">
              {(user?.name?.[0] || "C").toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user?.name || "Customer"}</p>
              <p className="truncate text-xs text-neutral-500">{role === "barista" ? "Barista" : "Customer"}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-3">
          <ul className="space-y-1.5">
            {menuItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.path);
                      setSidebarOpen(false);
                    }}
                    className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ring-1 ring-transparent transition ${
                      active
                        ? "bg-neutral-900 text-white"
                        : "text-neutral-700 hover:bg-neutral-100 hover:ring-neutral-200"
                    }`}
                  >
                    <span className={`grid h-8 w-8 place-items-center rounded-lg ${
                      active ? "bg-white/10" : "bg-neutral-100 group-hover:bg-neutral-200"
                    }`}>{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
          
          {/* Quick actions for customers */}
          {role === "customer" && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                onClick={() => navigate("/orders")}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
              >Track Orders</button>
              <button
                onClick={() => navigate("/")}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
              >Browse Menu</button>
            </div>
          )}

          {/* Mini cart */}
          {role === "customer" && <div className="mt-4"><SidebarMiniCart /></div>}

          {/* Specials */}
          {role === "customer" && <div className="mt-4"><SpecialsCard /></div>}
        </nav>

        {/* Footer */}
        <div className="mt-auto border-t border-neutral-200 p-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-800 transition hover:bg-neutral-50"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
          <div className="mt-3 flex items-center justify-between text-[11px] text-neutral-500">
            <button onClick={() => alert("Contact support@barista.app")} className="inline-flex items-center gap-1 hover:underline">
              <HelpCircle className="h-3.5 w-3.5" /> Help
            </button>
            <span>v1.0</span>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content area */}
      <div className="flex flex-1 flex-col lg:ml-72">
        <main className="flex-1 overflow-y-auto rounded-tl-2xl border-t border-l border-neutral-200 bg-white/60 p-4 shadow-sm backdrop-blur-md md:p-6">
          <Outlet />
        </main>
        {/* Footer component added here */}
        <Footer />
      </div>
    </div>
  );
};

export default DashboardLayout;