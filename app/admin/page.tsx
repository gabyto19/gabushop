"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LayoutDashboard, LogOut, Package, Pencil, Plus, ReceiptText, Store, Trash2, Users } from "lucide-react";
import { categoryById } from "@/lib/categories";
import { ORDER_STATUSES, type Customer, type Order, type OrderStatus, type Product } from "@/lib/types";
import { ProductEditor } from "./ProductEditor";

const statusLabels: Record<OrderStatus, string> = {
  new: "ახალი",
  processing: "მუშავდება",
  shipped: "გაგზავნილია",
  delivered: "ჩაბარებულია",
  cancelled: "გაუქმებულია",
};
const statusStyle: Record<OrderStatus, string> = {
  new: "bg-warning-soft text-on-warning-soft",
  processing: "bg-primary-soft text-on-primary-soft",
  shipped: "bg-primary-soft text-on-primary-soft",
  delivered: "bg-success-soft text-on-success-soft",
  cancelled: "bg-error-soft text-on-error-soft",
};

const gel = (n: number) => `${n.toFixed(2)} ₾`;
const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("ka-GE", { dateStyle: "short", timeStyle: "short" });

type Tab = "dashboard" | "products" | "orders" | "customers";
type Session = "loading" | "in" | "out" | "unconfigured";

function Login({ onDone }: { onDone: () => void }) {
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="mx-auto mt-24 flex w-full max-w-sm flex-col gap-4 rounded-card border border-line bg-card p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: new FormData(e.currentTarget).get("password") }),
        }).catch(() => null);
        setBusy(false);
        if (res?.ok) onDone();
        else setError(true);
      }}
    >
      <h1 className="text-xl font-bold">GabuShop Admin</h1>
      <label className="flex flex-col gap-1 text-sm">
        პაროლი
        <input name="password" type="password" required autoFocus autoComplete="current-password" className="field" />
      </label>
      {error && <p role="alert" className="text-sm text-error">პაროლი არასწორია.</p>}
      <button type="submit" className="btn" disabled={busy}>შესვლა</button>
    </form>
  );
}

function Kpi({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-card border border-line bg-card p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

function StatusPill({ status }: { status: OrderStatus }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusStyle[status]}`}>{statusLabels[status]}</span>;
}

function OrdersTable({ orders, onStatus }: { orders: Order[]; onStatus?: (id: string, status: OrderStatus) => void }) {
  if (!orders.length) return <p className="text-muted">შეკვეთები ჯერ არ არის.</p>;
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-card">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-line text-xs text-muted">
          <tr>
            <th className="p-3">ნომერი / თარიღი</th>
            <th className="p-3">მყიდველი</th>
            <th className="p-3">პროდუქტები</th>
            <th className="p-3 text-right">თანხა</th>
            <th className="p-3">სტატუსი</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b border-line align-top last:border-0">
              <td className="p-3">
                <span className="font-mono font-semibold">{o.id}</span>
                <br />
                <span className="text-xs text-muted">{formatDate(o.date)}</span>
              </td>
              <td className="p-3">
                {o.name}
                <br />
                <span className="font-mono text-xs text-muted">{o.phone}</span>
                <br />
                <span className="text-xs text-muted">{o.address}</span>
              </td>
              <td className="p-3">
                {o.items.map((i) => (
                  <div key={i.slug + (i.size ?? "")}>
                    {i.name}
                    {i.size && ` (${i.size})`} × {i.qty}
                  </div>
                ))}
              </td>
              <td className="p-3 text-right font-semibold tabular-nums">{gel(o.total)}</td>
              <td className="p-3">
                {onStatus ? (
                  <select
                    className="field w-auto py-1.5"
                    value={o.status}
                    aria-label={`სტატუსი: ${o.id}`}
                    onChange={(e) => onStatus(o.id, e.target.value as OrderStatus)}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{statusLabels[s]}</option>
                    ))}
                  </select>
                ) : (
                  <StatusPill status={o.status} />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One line describing what the shopper told us about themselves. */
function profileSummary(c: Customer): string[] {
  const { sizes, vehicles, kids, pets } = c.profile;
  const parts: string[] = [];
  const sizeText = [
    sizes.shirt && `ზედა ${sizes.shirt}`,
    sizes.pants && `შარვალი ${sizes.pants}`,
    sizes.shoes && `ფეხსაცმელი ${sizes.shoes}`,
  ].filter(Boolean);
  if (sizeText.length) parts.push(sizeText.join(", "));
  if (vehicles.length) parts.push(vehicles.map((v) => `${v.make} ${v.model} ${v.year}`).join(", "));
  if (kids.length) parts.push(`შვილები: ${kids.length}`);
  if (pets.length) parts.push(pets.map((p) => `${p.type === "dog" ? "ძაღლი" : "კატა"} (${p.size})`).join(", "));
  return parts;
}

function CustomersTable({ customers, orders }: { customers: Customer[]; orders: Order[] }) {
  if (!customers.length) return <p className="text-muted">ვერაფერი მოიძებნა.</p>;
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-card">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-line text-xs text-muted">
          <tr>
            <th className="p-3">მომხმარებელი</th>
            <th className="p-3">რეგისტრაცია</th>
            <th className="p-3 text-right">შეკვეთები</th>
            <th className="p-3 text-right">დახარჯული</th>
            <th className="p-3">პროფილი</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((c) => {
            const mine = orders.filter((o) => o.userId === c.id);
            const spent = mine.filter((o) => o.status !== "cancelled").reduce((sum, o) => sum + o.total, 0);
            const summary = profileSummary(c);
            return (
              <tr key={c.id} className="border-b border-line align-top last:border-0">
                <td className="p-3">
                  <span className="font-semibold">{c.name}</span>
                  <br />
                  <span className="break-all text-xs text-muted">{c.email}</span>
                </td>
                <td className="p-3 text-muted">{formatDate(c.createdAt)}</td>
                <td className="p-3 text-right tabular-nums">{mine.length}</td>
                <td className="p-3 text-right font-semibold tabular-nums">{gel(spent)}</td>
                <td className="p-3 text-xs text-muted">
                  {summary.length ? summary.map((line) => <div key={line}>{line}</div>) : "არ არის შევსებული"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminPage() {
  const [session, setSession] = useState<Session>("loading");
  const [tab, setTab] = useState<Tab>("dashboard");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerQuery, setCustomerQuery] = useState("");
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [p, o, u] = await Promise.all([
      fetch("/api/admin/products"),
      fetch("/api/admin/orders"),
      fetch("/api/admin/users"),
    ]);
    if (p.status === 401 || o.status === 401 || u.status === 401) return setSession("out");
    if (!p.ok || !o.ok || !u.ok) return setError("მონაცემების ჩატვირთვა ვერ მოხერხდა.");
    setProducts(await p.json());
    setOrders(await o.json());
    setCustomers(await u.json());
    setError("");
    setSession("in");
  }, []);

  useEffect(() => {
    fetch("/api/admin/login")
      .then((r) => r.json())
      .then((s) => (!s.configured ? setSession("unconfigured") : s.admin ? load() : setSession("out")))
      .catch(() => setError("სერვერთან კავშირი ვერ მოხერხდა."));
  }, [load]);

  if (session === "loading") return <p className="p-8 text-muted">{error || "იტვირთება..."}</p>;
  if (session === "unconfigured") {
    return <p className="p-8 text-muted">ადმინ პანელი გამორთულია: სერვერზე ADMIN_PASSWORD არ არის მითითებული.</p>;
  }
  if (session === "out") return <Login onDone={load} />;

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setSession("out");
  }

  async function changeStatus(id: string, status: OrderStatus) {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) setOrders((list) => list.map((o) => (o.id === id ? { ...o, status } : o)));
    else setError("სტატუსის შეცვლა ვერ მოხერხდა.");
  }

  async function remove(p: Product) {
    if (!confirm(`წაიშალოს „${p.name.ka}“? ამის დაბრუნება შეუძლებელია.`)) return;
    const res = await fetch(`/api/admin/products?id=${p.id}`, { method: "DELETE" });
    if (res.ok) setProducts((list) => list.filter((x) => x.id !== p.id));
    else setError("წაშლა ვერ მოხერხდა.");
  }

  const active = orders.filter((o) => o.status !== "cancelled");
  const revenue = active.reduce((sum, o) => sum + o.total, 0);
  const q = query.trim().toLowerCase();
  const shown = products.filter(
    (p) => !q || [p.brand, p.slug, ...Object.values(p.name)].some((s) => s.toLowerCase().includes(q)),
  );

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "მთავარი", icon: <LayoutDashboard size={18} aria-hidden="true" /> },
    { id: "products", label: `პროდუქტები (${products.length})`, icon: <Package size={18} aria-hidden="true" /> },
    { id: "orders", label: `შეკვეთები (${orders.length})`, icon: <ReceiptText size={18} aria-hidden="true" /> },
    { id: "customers", label: `მომხმარებლები (${customers.length})`, icon: <Users size={18} aria-hidden="true" /> },
  ];

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col gap-1 border-b border-line bg-card p-3 md:w-60 md:border-b-0 md:border-r md:p-4">
        <p className="mb-2 flex items-center gap-2 px-2 text-lg font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-on-primary">
            <Store size={18} aria-hidden="true" />
          </span>
          GabuShop Admin
        </p>
        <nav className="flex gap-1 overflow-x-auto md:flex-col" aria-label="ადმინის მენიუ">
          {tabs.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-current={tab === x.id ? "page" : undefined}
              onClick={() => {
                setTab(x.id);
                setEditing(null);
              }}
              className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-semibold ${
                tab === x.id ? "bg-primary text-on-primary" : "hover:bg-surface-mid"
              }`}
            >
              {x.icon}
              {x.label}
            </button>
          ))}
        </nav>
        <div className="mt-2 flex gap-1 md:mt-auto md:flex-col">
          <Link href="/" className="rounded-lg px-3 py-2 text-sm hover:bg-surface-mid">← მაღაზიაში</Link>
          <button type="button" onClick={logout} className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-surface-mid">
            <LogOut size={16} aria-hidden="true" />
            გასვლა
          </button>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-8">
        {error && <p role="alert" className="rounded-lg bg-error-soft p-3 text-sm text-on-error-soft">{error}</p>}

        {tab === "dashboard" && (
          <>
            <h1 className="text-2xl font-bold">მთავარი</h1>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Kpi label="შემოსავალი" value={gel(revenue)} note="გაუქმებულების გარეშე" />
              <Kpi label="შეკვეთები" value={String(orders.length)} note={`ახალი: ${orders.filter((o) => o.status === "new").length}`} />
              <Kpi label="პროდუქტები" value={String(products.length)} note={`მომხმარებლები: ${customers.length}`} />
              <Kpi label="მარაგი ამოწურულია" value={String(products.filter((p) => p.stock === 0).length)} />
            </div>
            <h2 className="text-lg font-semibold">ბოლო შეკვეთები</h2>
            <OrdersTable orders={orders.slice(0, 5)} />
          </>
        )}

        {tab === "products" &&
          (editing ? (
            <ProductEditor
              key={editing === "new" ? "new" : editing.id}
              product={editing === "new" ? undefined : editing}
              onCancel={() => setEditing(null)}
              onSaved={() => {
                setEditing(null);
                load();
              }}
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold">პროდუქტები</h1>
                <input
                  type="search"
                  className="field ml-auto w-full sm:w-64"
                  placeholder="ძებნა სახელით ან ბრენდით"
                  aria-label="პროდუქტის ძებნა"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button type="button" className="btn" onClick={() => setEditing("new")}>
                  <Plus size={16} aria-hidden="true" />
                  ახალი პროდუქტი
                </button>
              </div>
              <div className="overflow-x-auto rounded-card border border-line bg-card">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-line text-xs text-muted">
                    <tr>
                      <th className="p-3">პროდუქტი</th>
                      <th className="p-3">კატეგორია</th>
                      <th className="p-3 text-right">ფასი</th>
                      <th className="p-3 text-right">მარაგი</th>
                      <th className="p-3"><span className="sr-only">მოქმედებები</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((p) => (
                      <tr key={p.id} className="border-b border-line last:border-0">
                        <td className="p-3">
                          <span className="font-semibold">{p.name.ka}</span>
                          <br />
                          <span className="font-mono text-xs text-muted">{p.brand} · {p.slug}</span>
                        </td>
                        <td className="p-3">{categoryById[p.category]?.name.ka ?? p.category}</td>
                        <td className="p-3 text-right tabular-nums">{gel(p.price)}</td>
                        <td className={`p-3 text-right tabular-nums ${p.stock === 0 ? "font-semibold text-error" : ""}`}>{p.stock}</td>
                        <td className="p-3">
                          <div className="flex justify-end gap-1">
                            <button type="button" className="btn btn-ghost p-2" aria-label={`რედაქტირება: ${p.name.ka}`} onClick={() => setEditing(p)}>
                              <Pencil size={15} />
                            </button>
                            <button type="button" className="btn btn-ghost p-2 text-error" aria-label={`წაშლა: ${p.name.ka}`} onClick={() => remove(p)}>
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {shown.length === 0 && <p className="p-4 text-muted">ვერაფერი მოიძებნა.</p>}
              </div>
            </>
          ))}

        {tab === "customers" && (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold">მომხმარებლები</h1>
              <input
                type="search"
                className="field ml-auto w-full sm:w-64"
                placeholder="ძებნა სახელით ან ელფოსტით"
                aria-label="მომხმარებლის ძებნა"
                value={customerQuery}
                onChange={(e) => setCustomerQuery(e.target.value)}
              />
            </div>
            <p className="text-sm text-muted">
              აქ ჩანან მხოლოდ დარეგისტრირებული მომხმარებლები. სტუმრად გაფორმებული შეკვეთები „შეკვეთებშია“.
            </p>
            <CustomersTable
              orders={orders}
              customers={customers.filter((c) => {
                const cq = customerQuery.trim().toLowerCase();
                return !cq || c.name.toLowerCase().includes(cq) || c.email.includes(cq);
              })}
            />
          </>
        )}

        {tab === "orders" && (
          <>
            <h1 className="text-2xl font-bold">შეკვეთები</h1>
            <OrdersTable orders={orders} onStatus={changeStatus} />
          </>
        )}
      </main>
    </div>
  );
}
