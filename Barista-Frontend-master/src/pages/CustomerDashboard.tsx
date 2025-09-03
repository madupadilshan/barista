import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../store/store";
import { fetchItems, type Item } from "../store/slice/itemSlice";
import { addToCart } from "../store/slice/cartSlice";
import {
  ShoppingCart,
  UtensilsCrossed,
  Search,
  Filter,
  ChevronDown,
  Coffee,
  Tags,
  Loader2,
} from "lucide-react";

const CustomerDashboard: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items } = useSelector((state: RootState) => state.items);
  const { items: cartItems } = useSelector((state: RootState) => state.cart);

  // Local UI state
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [sortKey, setSortKey] = useState<"relevance" | "price_asc" | "price_desc">("relevance");
  const [addingId, setAddingId] = useState<string | null>(null);

  useEffect(() => {
    // Fetch items on mount
    // @ts-ignore - thunk typing
    dispatch(fetchItems());
  }, [dispatch]);

  const getImageUrl = (imagePath: string) => `http://localhost:3000${imagePath}`;

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => i.category && set.add(i.category));
    return ["all", ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    let list = items.slice();

    // Category filter
    if (activeCategory !== "all") {
      list = list.filter((i) => i.category === activeCategory);
    }

    // Text search (name + category)
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (i) => i.name.toLowerCase().includes(q) || i.category?.toLowerCase().includes(q)
      );
    }

    // Sorting
    if (sortKey === "price_asc") list.sort((a, b) => a.price - b.price);
    if (sortKey === "price_desc") list.sort((a, b) => b.price - a.price);

    return list;
  }, [items, activeCategory, query, sortKey]);

  const handleAddToCart = async (item: Item) => {
    setAddingId(item._id);
    try {
      dispatch(addToCart(item));
    } finally {
      setTimeout(() => setAddingId(null), 400);
    }
  };

  const handleViewCart = () => navigate("/orders");

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Top bar */}
      <div className="sticky top-0 z-20 border-b border-neutral-200/70 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="mx-auto max-w-7xl px-4 py-4 md:px-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center justify-center rounded-xl bg-amber-50 p-2 ring-1 ring-amber-100">
                <UtensilsCrossed className="h-5 w-5 text-amber-700" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-neutral-900 md:text-2xl">Our Menu</h1>
                <p className="text-sm text-neutral-600">Brewed fresh. Crafted with care.</p>
              </div>
            </div>
            <button
              onClick={handleViewCart}
              className="group inline-flex items-center gap-2 rounded-lg bg-amber-700 px-4 py-2 text-white shadow-sm transition hover:bg-amber-800"
            >
              <span className="relative">
                <ShoppingCart className="h-4 w-4" />
                {cartItems.length > 0 && (
                  <span className="absolute -right-2 -top-2 inline-flex min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-xs font-semibold text-amber-800 ring-2 ring-amber-700">
                    {cartItems.length}
                  </span>
                )}
              </span>
              <span className="text-sm font-medium">View Cart</span>
            </button>
          </div>
          {/* Filters row */}
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-6">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search coffee, pastries, …"
                  className="w-full rounded-lg border border-neutral-200 bg-white py-2 pl-10 pr-3 text-sm outline-none ring-0 placeholder:text-neutral-400 focus:border-amber-400 focus:shadow-[0_0_0_3px_rgba(245,158,11,0.15)]"
                />
              </div>
            </div>
            <div className="md:col-span-4">
              <div className="hide-scrollbar flex gap-2 overflow-x-auto">
                {categories.map((c) => (
                  <button
                    key={c}
                    onClick={() => setActiveCategory(c)}
                    className={
                      "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition " +
                      (activeCategory === c
                        ? "border-amber-500 bg-amber-50 text-amber-800"
                        : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300")
                    }
                    aria-pressed={activeCategory === c}
                  >
                    {c === "all" ? <Tags className="h-3.5 w-3.5" /> : <Coffee className="h-3.5 w-3.5" />}
                    <span className="capitalize">{c}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-2">
              <div className="relative">
                <Filter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                <select
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value as any)}
                  className="w-full appearance-none rounded-lg border border-neutral-200 bg-white py-2 pl-10 pr-8 text-sm text-neutral-800 focus:border-amber-400 focus:shadow-[0_0_0_3px_rgba(245,158,11,0.15)]"
                >
                  <option value="relevance">Sort: Relevance</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl p-4 md:p-6">
        {items.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
            <Loader2 className="h-6 w-6 animate-spin text-amber-700" />
            <p className="mt-2 text-sm text-neutral-600">Loading menu…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
            <img
              src="https://illustrations.popsy.co/gray/coffee-1.svg"
              alt="No results"
              className="h-28 w-28 opacity-70"
            />
            <p className="mt-3 text-base font-medium text-neutral-900">No items matched</p>
            <p className="mt-1 text-sm text-neutral-600">Try a different search or clear filters.</p>
            <button
              onClick={() => {
                setQuery("");
                setActiveCategory("all");
                setSortKey("relevance");
              }}
              className="mt-4 inline-flex items-center rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-50"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((item) => (
              <article
                key={item._id}
                className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative">
                  <img
                    src={getImageUrl(item.image)}
                    alt={item.name}
                    className="h-40 w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition group-hover:opacity-100" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-xs font-medium text-neutral-800 ring-1 ring-neutral-200">
                    {item.category || "Item"}
                  </span>
                </div>
                <div className="space-y-2 p-4">
                  <h3 className="line-clamp-1 text-base font-semibold text-neutral-900">{item.name}</h3>
                  <p className="line-clamp-2 text-sm text-neutral-600">
                    {item.description || "Freshly prepared, perfect for your coffee break."}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-lg font-bold text-amber-700">LKR {item.price.toFixed(2)}</span>
                    <button
                      onClick={() => handleAddToCart(item)}
                      className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-neutral-800"
                      aria-label={`Add ${item.name} to cart`}
                    >
                      {addingId === item._id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ShoppingCart className="h-4 w-4" />
                      )}
                      Add
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;