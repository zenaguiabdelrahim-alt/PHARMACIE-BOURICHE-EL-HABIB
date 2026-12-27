"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
const [products, setProducts] = useState<Product[]>([]);
const ADMIN = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "").toLowerCase();

const empty = {
  name_ar: "",
  name_fr: "",
  description_ar: "",
  description_fr: "",
  price: "",
  category: "Parapharmacie",
  image_url: "",
};

export default function Admin() {
  const sb = createClient();
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [edit, setEdit] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");

  async function load() {
    const { data: { user } } = await sb.auth.getUser();
    setUser(user);

    if (user?.email?.toLowerCase() !== ADMIN) {
      setProducts([]);
      return;
    }

    const [p, o] = await Promise.all([
      sb.from("products").select("*").order("created_at", { ascending: false }),
      sb.from("orders").select("*").order("created_at", { ascending: false }).limit(100),
    ]);

    setProducts((p.data || []) as Product[]);
    setOrders(o.data || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function login(e: any) {
    e.preventDefault();
    setMsg("");

    const { error } = await sb.auth.signInWithPassword({
      email: e.currentTarget.email.value,
      password: e.currentTarget.password.value,
    });

    if (error) setMsg(error.message);
    else await load();
  }

  async function save(e: any) {
    e.preventDefault();
    setMsg("");

    if (user?.email?.toLowerCase() !== ADMIN) return;

    let image_url = form.image_url;

    if (file) {
      const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
      const up = await sb.storage.from("product-images").upload(path, file, { upsert: true });

      if (up.error) {
        setMsg(up.error.message);
        return;
      }

      image_url = sb.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }

    const data: any = {
      ...form,
      price: Number(form.price),
      image_url,
      active: true,
    };

    delete data.id;

    const result = edit
      ? await sb.from("products").update(data).eq("id", edit)
      : await sb.from("products").insert(data);

    if (result.error) {
      setMsg(result.error.message);
      return;
    }

    setForm(empty);
    setEdit(null);
    setFile(null);
    setMsg("Saved successfully");
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this product?")) return;

    const { error } = await sb.from("products").delete().eq("id", id);
    setMsg(error?.message || "Deleted");
    await load();
  }

  async function status(id: string, status: string) {
    const { error } = await sb.from("orders").update({ status }).eq("id", id);
    if (error) setMsg(error.message);
    await load();
  }

  if (!user) {
    return (
      <main className="admin">
        <a href="/">← Store</a>
        <div className="admin-card">
          <h1>Administrator login</h1>
          <p className="muted">
            Sign in with the authorized pharmacy administrator account.
          </p>

          <form onSubmit={login}>
            <p>
              <label>Email</label>
              <input name="email" type="email" defaultValue={ADMIN} required />
            </p>

            <p>
              <label>Password</label>
              <input name="password" type="password" required />
            </p>

            <button className="btn">Sign in</button>
          </form>

          {msg && <p>{msg}</p>}

          <p className="notice">
            Create the admin user in Supabase Authentication first, using the
            authorized email. Do not place an admin password in website code.
          </p>
        </div>
      </main>
    );
  }

  if (user.email?.toLowerCase() !== ADMIN) {
    return (
      <main className="admin">
        <h2>Access denied</h2>
        <button
          className="btn"
          onClick={() => sb.auth.signOut().then(() => router.refresh())}
        >
          Sign out
        </button>
      </main>
    );
  }

  return (
    <main className="admin">
      <div className="row">
        <div>
          <a href="/">← Store</a>
          <h1>Admin dashboard</h1>
          <p className="muted">{user.email}</p>
        </div>

        <button
          className="btn light"
          onClick={async () => {
            await sb.auth.signOut();
            router.refresh();
          }}
        >
          Sign out
        </button>
      </div>

      <div className="admin-card">
        <h2>{edit ? "Edit product" : "Add product"}</h2>

        <form onSubmit={save}>
          <div className="admin-grid">
            {[
              ["name_fr", "Product name (French)"],
              ["name_ar", "اسم المنتج (عربي)"],
              ["description_fr", "Description (French)"],
              ["description_ar", "الوصف (عربي)"],
              ["price", "Price (DA)"],
              ["category", "Category"],
              ["image_url", "Image URL (optional)"],
            ].map(([k, l]) => (
              <label key={k}>
                {l}
                <input
                  required={["name_fr", "name_ar", "price", "category"].includes(k)}
                  type={k === "price" ? "number" : "text"}
                  value={form[k]}
                  onChange={(e) =>
                    setForm({ ...form, [k]: e.target.value })
                  }
                />
              </label>
            ))}
          </div>

          <p>
            <label>
              Upload product image
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
          </p>

          <button className="btn">Save product</button>

          {edit && (
            <button
              type="button"
              className="btn light"
              onClick={() => {
                setEdit(null);
                setForm(empty);
                setFile(null);
              }}
            >
              Cancel
            </button>
          )}
        </form>

        {msg && <p>{msg}</p>}
      </div>

      <div className="admin-card">
        <h2>Products ({products.length})</h2>

        {products.map((p) => (
          <div
            className="row"
            key={p.id}
            style={{ padding: "10px 0", borderBottom: "1px solid #eee" }}
          >
            <span>{p.name_fr} · {p.price} DA</span>

            <span>
              <button
                className="btn light"
                onClick={() => {
                  setEdit(p.id);
                  setForm({
                    ...p,
                    price: String(p.price),
                    description_ar: p.description_ar || "",
                    description_fr: p.description_fr || "",
                    image_url: p.image_url || "",
                  });
                }}
              >
                Edit
              </button>

              <button className="btn" onClick={() => remove(p.id)}>
                Delete
              </button>
            </span>
          </div>
        ))}
      </div>

      <div className="admin-card">
        <h2>Customer orders ({orders.length})</h2>

        {orders.map((o) => (
          <div
            key={o.id}
            style={{ padding: "12px 0", borderBottom: "1px solid #eee" }}
          >
            <div className="row">
              <b>{o.customer_name} · {o.total} DA</b>

              <select
                value={o.status}
                onChange={(e) => status(o.id, e.target.value)}
              >
                <option value="new">New</option>
                <option value="confirmed">Confirmed</option>
                <option value="ready">Ready</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <small>
              {o.phone} · {o.delivery_method} · {o.address || "—"}
            </small>

            <pre style={{ whiteSpace: "pre-wrap" }}>
              {JSON.stringify(o.items, null, 2)}
            </pre>
          </div>
        ))}
      </div>
    </main>
  );
}
