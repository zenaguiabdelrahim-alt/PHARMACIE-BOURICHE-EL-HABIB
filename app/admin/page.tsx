
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const ADMIN = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "").toLowerCase();

type Product = {
  id: string;
  name_ar: string;
  name_fr: string;
  description_ar: string;
  description_fr: string;
  price: number;
  category: string;
  image_url: string | null;
  active: boolean;
};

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

  const [user, setUser] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [edit, setEdit] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("products");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);

    const { data: auth } = await sb.auth.getUser();
    const currentUser = auth.user;
    setUser(currentUser);

    if (!currentUser || currentUser.email?.toLowerCase() !== ADMIN) {
      setProducts([]);
      setOrders([]);
      setLoading(false);
      return;
    }

    const { data: p, error: pe } = await sb
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (pe) setMsg("Erreur produits: " + pe.message);
    else setProducts((p || []) as Product[]);

    const { data: o, error: oe } = await sb
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (oe) setMsg("Erreur commandes: " + oe.message);
    else setOrders(o || []);

    setLoading(false);
  }

  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    setMsg("Connexion...");

    const { error } = await sb.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMsg("Erreur: " + error.message);
      return;
    }

    await load();
  }

  async function logout() {
    await sb.auth.signOut();
    setUser(null);
    setProducts([]);
    setOrders([]);
  }

  function changeField(name: string, value: string) {
    setForm((old: any) => ({ ...old, [name]: value }));
  }

  async function uploadImage() {
    if (!file) return form.image_url || null;

    const extension = file.name.split(".").pop() || "jpg";
    const fileName = `${Date.now()}.${extension}`;

    const { error } = await sb.storage
      .from("product-images")
      .upload(fileName, file, { upsert: true });

    if (error) throw error;

    const { data } = sb.storage
      .from("product-images")
      .getPublicUrl(fileName);

    return data.publicUrl;
  }

  async function saveProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("Enregistrement...");

    try {
      const image_url = await uploadImage();

      const payload = {
        name_ar: form.name_ar,
        name_fr: form.name_fr,
        description_ar: form.description_ar || null,
        description_fr: form.description_fr || null,
        price: Number(form.price),
        category: form.category,
        image_url,
        active: true,
      };

      if (!payload.name_ar || !payload.name_fr || !payload.price) {
        setMsg("Remplissez les champs obligatoires.");
        return;
      }

      const result = edit
        ? await sb.from("products").update(payload).eq("id", edit)
        : await sb.from("products").insert(payload);

      if (result.error) throw result.error;

      setForm(empty);
      setEdit(null);
      setFile(null);
      setMsg("Produit enregistré avec succès.");
      await load();
    } catch (error: any) {
      setMsg("Erreur: " + error.message);
    }
  }

  function startEdit(product: Product) {
    setEdit(product.id);
    setForm({
      name_ar: product.name_ar || "",
      name_fr: product.name_fr || "",
      description_ar: product.description_ar || "",
      description_fr: product.description_fr || "",
      price: String(product.price ?? ""),
      category: product.category || "Parapharmacie",
      image_url: product.image_url || "",
    });
    setFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteProduct(id: string) {
    if (!confirm("Supprimer ce produit ?")) return;

    const { error } = await sb.from("products").delete().eq("id", id);

    if (error) setMsg("Erreur: " + error.message);
    else {
      setMsg("Produit supprimé.");
      await load();
    }
  }

  async function toggleProduct(product: Product) {
    const { error } = await sb
      .from("products")
      .update({ active: !product.active })
      .eq("id", product.id);

    if (error) setMsg("Erreur: " + error.message);
    else await load();
  }

  async function updateOrder(id: string, status: string) {
    const { error } = await sb
      .from("orders")
      .update({ status })
      .eq("id", id);

    if (error) setMsg("Erreur: " + error.message);
    else {
      setMsg("Commande mise à jour.");
      await load();
    }
  }

  if (loading) {
    return <main style={styles.center}>Chargement...</main>;
  }

  if (!user) {
    return (
      <main style={styles.page}>
        <form onSubmit={login} style={styles.login}>
          <h1>PHARMACIE BOURICHE EL-HABIB</h1>
          <h2>Administration</h2>
          <input
            name="email"
            type="email"
            placeholder="Email"
            required
            style={styles.input}
          />
          <input
            name="password"
            type="password"
            placeholder="Mot de passe"
            required
            style={styles.input}
          />
          <button style={styles.primary}>Se connecter</button>
          <p>{msg}</p>
        </form>
      </main>
    );
  }

  if (user.email?.toLowerCase() !== ADMIN) {
    return (
      <main style={styles.center}>
        <h2>Accès non autorisé</h2>
        <button style={styles.primary} onClick={logout}>Déconnexion</button>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1>PHARMACIE BOURICHE EL-HABIB</h1>
          <p>Administration - {user.email}</p>
        </div>
        <button style={styles.danger} onClick={logout}>Déconnexion</button>
      </header>

      <nav style={styles.nav}>
        <button style={styles.navButton} onClick={() => setTab("products")}>
          Produits
        </button>
        <button style={styles.navButton} onClick={() => setTab("orders")}>
          Commandes ({orders.length})
        </button>
      </nav>

      {msg && <p style={styles.message}>{msg}</p>}

      {tab === "products" && (
        <>
          <section style={styles.card}>
            <h2>{edit ? "Modifier le produit" : "Ajouter un produit"}</h2>

            <form onSubmit={saveProduct}>
              <label>Nom en arabe</label>
              <input
                value={form.name_ar}
                onChange={(e) => changeField("name_ar", e.target.value)}
                required
                style={styles.input}
              />

              <label>Nom en français</label>
              <input
                value={form.name_fr}
                onChange={(e) => changeField("name_fr", e.target.value)}
                required
                style={styles.input}
              />

              <label>Description arabe</label>
              <textarea
                value={form.description_ar}
                onChange={(e) => changeField("description_ar", e.target.value)}
                style={styles.input}
              />

              <label>Description française</label>
              <textarea
                value={form.description_fr}
                onChange={(e) => changeField("description_fr", e.target.value)}
                style={styles.input}
              />

              <label>Prix (DA)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => changeField("price", e.target.value)}
                required
                style={styles.input}
              />

              <label>Catégorie</label>
              <select
                value={form.category}
                onChange={(e) => changeField("category", e.target.value)}
                style={styles.input}
              >
                <option>Parapharmacie</option>
                <option>Hygiène</option>
                <option>Beauté</option>
                <option>Bébé</option>
                <option>Soins</option>
                <option>Autres</option>
              </select>

              <label>Image du produit</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                style={styles.input}
              />

              {form.image_url && (
                <img
                  src={form.image_url}
                  alt="Produit"
                  style={{ width: 120, height: 120, objectFit: "contain" }}
                />
              )}

              <button style={styles.primary} type="submit">
                {edit ? "Enregistrer les modifications" : "Ajouter le produit"}
              </button>

              {edit && (
                <button
                  type="button"
                  style={styles.secondary}
                  onClick={() => {
                    setEdit(null);
                    setForm(empty);
                    setFile(null);
                  }}
                >
                  Annuler
                </button>
              )}
            </form>
          </section>

          <section style={styles.card}>
            <h2>Liste des produits ({products.length})</h2>

            {products.map((product) => (
              <article key={product.id} style={styles.product}>
                {product.image_url && (
                  <img
                    src={product.image_url}
                    alt={product.name_fr}
                    style={styles.productImage}
                  />
                )}

                <div style={{ flex: 1 }}>
                  <strong>{product.name_fr}</strong>
                  <p>{product.name_ar}</p>
                  <p>{product.price} DA</p>
                  <p>{product.active ? "Actif" : "Désactivé"}</p>
                </div>

                <div style={styles.actions}>
                  <button style={styles.secondary} onClick={() => startEdit(product)}>
                    Modifier
                  </button>
                  <button style={styles.secondary} onClick={() => toggleProduct(product)}>
                    {product.active ? "Désactiver" : "Activer"}
                  </button>
                  <button style={styles.danger} onClick={() => deleteProduct(product.id)}>
                    Supprimer
                  </button>
                </div>
              </article>
            ))}
          </section>
        </>
      )}

      {tab === "orders" && (
        <section style={styles.card}>
          <h2>Commandes ({orders.length})</h2>

          {orders.length === 0 && <p>Aucune commande.</p>}

          {orders.map((order) => (
            <article key={order.id} style={styles.product}>
              <div style={{ flex: 1 }}>
                <strong>Commande #{order.id}</strong>
                <p>Client: {order.customer_name || order.name || "—"}</p>
                <p>Téléphone: {order.phone || "—"}</p>
                <p>Adresse: {order.address || "—"}</p>
                <p>Total: {order.total || order.total_price || "—"} DA</p>
                <p>Statut: {order.status || "En attente"}</p>
                <select
                  value={order.status || "pending"}
                  onChange={(e) => updateOrder(order.id, e.target.value)}
                  style={styles.input}
                >
                  <option value="pending">En attente</option>
                  <option value="confirmed">Confirmée</option>
                  <option value="shipped">Expédiée</option>
                  <option value="delivered">Livrée</option>
                  <option value="cancelled">Annulée</option>
                </select>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    padding: 20,
    background: "#f5f5f0",
    color: "#17251c",
    fontFamily: "Arial, sans-serif",
  },
  center: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
    background: "#123d2b",
    color: "white",
    padding: 20,
    borderRadius: 12,
  },
  nav: {
    display: "flex",
    gap: 10,
    margin: "20px 0",
    flexWrap: "wrap",
  },
  navButton: {
    padding: "12px 20px",
    background: "#d6b45a",
    border: 0,
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: "bold",
  },
  card: {
    background: "white",
    padding: 20,
    marginBottom: 20,
    borderRadius: 12,
    boxShadow: "0 2px 10px #00000012",
  },
  login: {
    width: "100%",
    maxWidth: 420,
    display: "flex",
    flexDirection: "column",
    gap: 12,
    background: "white",
    padding: 25,
    borderRadius: 12,
    color: "#17251c",
  },
  input: {
    width: "100%",
    padding: 12,
    margin: "7px 0 15px",
    border: "1px solid #ccc",
    borderRadius: 7,
    boxSizing: "border-box",
    background: "white",
    color: "#17251c",
  },
  primary: {
    padding: 13,
    background: "#174d35",
    color: "white",
    border: 0,
    borderRadius: 8,
    cursor: "pointer",
    marginTop: 10,
  },
  secondary: {
    padding: 10,
    background: "#e8dfc7",
    color: "#17251c",
    border: 0,
    borderRadius: 7,
    cursor: "pointer",
  },
  danger: {
    padding: 10,
    background: "#a83232",
    color: "white",
    border: 0,
    borderRadius: 7,
    cursor: "pointer",
  },
  message: {
    padding: 12,
    background: "#fff4ce",
    borderRadius: 8,
  },
  product: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 15,
    padding: 15,
    borderBottom: "1px solid #ddd",
  },
  productImage: {
    width: 90,
    height: 90,
    objectFit: "contain",
    borderRadius: 8,
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: 7,
  },
};
