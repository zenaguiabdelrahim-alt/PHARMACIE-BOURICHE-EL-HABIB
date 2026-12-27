
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Product = {
  id: string;
  name_ar: string;
  name_fr: string;
  description_ar: string | null;
  description_fr: string | null;
  price: number;
  category: string;
  image_url: string | null;
  active: boolean;
};

type CartItem = {
  product: Product;
  quantity: number;
};

const PHONE = "213655221965";
const CART_KEY = "bouriche_pharmacie_cart";

const COMMUNES = [
  "Tlemcen", "Sabra", "Mansourah", "Chetouane",
  "Remchi", "Ghazaouet", "Maghnia", "Nedroma",
  "Hennaya", "Sebdou", "Beni Snous", "Ouled Mimoun",
  "Ain Fezza", "Bensekrane", "Fellaoucene", "Honaine",
  "Souahlia", "Dar Yaghmouracene", "Msirda Fouaga",
  "Bab El Assa", "Sidi Djillali", "Sidi Abdelli",
  "Ain Tallout", "El Aricha", "El Bouihi",
  "Beni Khellad", "Beni Ouarsous", "Beni Mester",
  "Beni Bahdel", "Beni Smiel", "Bouhlou",
  "Sidi Medjahed", "Ain Ghoraba", "Azails",
  "Ouled Riyah", "Zenata", "Souani",
  "Amieur", "Ain Kebira", "Dar Ben Abdellah",
  "Sebaa Chioukh", "Sidi Senoussi", "El Fehoul",
  "Marsa Ben M'hidi", "M'Cid", "Other"
];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Tous");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCart, setShowCart] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [cartReady, setCartReady] = useState(false);

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    commune: "",
    address: "",
    note: "",
  });

  useEffect(() => {
    async function loadProducts() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("active", true)
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setProducts((data || []) as Product[]);
      }

      setLoading(false);
    }

    loadProducts();

    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) setCart(JSON.parse(saved));
    } catch {
      setCart([]);
    }

    const params = new URLSearchParams(window.location.search);
    const selected = params.get("category");
    if (selected) setCategory(selected);

    setCartReady(true);
  }, []);

  useEffect(() => {
    if (cartReady) {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }
  }, [cart, cartReady]);

  const categories = useMemo(
    () => [
      "Tous",
      ...Array.from(
        new Set(products.map(p => p.category).filter(Boolean))
      ),
    ],
    [products]
  );

  const filtered = products.filter(product => {
    const term = search.trim().toLowerCase();

    const matchesSearch =
      !term ||
      (product.name_fr || "").toLowerCase().includes(term) ||
      (product.name_ar || "").includes(search.trim()) ||
      (product.description_fr || "").toLowerCase().includes(term) ||
      (product.description_ar || "").includes(search.trim());

    const matchesCategory =
      category === "Tous" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.product.price) * item.quantity, 0
  );

  function formatPrice(price: number) {
    return Number(price).toLocaleString("fr-DZ") + " DA";
  }

  function addToCart(product: Product) {
    setCart(previous => {
      const existing = previous.find(
        item => item.product.id === product.id
      );

      if (existing) {
        return previous.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previous, { product, quantity: 1 }];
    });

    setShowCart(true);
  }

  function changeQuantity(id: string, amount: number) {
    setCart(previous =>
      previous
        .map(item =>
          item.product.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  }

  function removeItem(id: string) {
    setCart(previous =>
      previous.filter(item => item.product.id !== id)
    );
  }

  function updateCustomer(
    field: keyof typeof customer,
    value: string
  ) {
    setCustomer(previous => ({
      ...previous,
      [field]: value,
    }));
  }

  function confirmOrder() {
    if (!cart.length) {
      alert("Votre panier est vide.");
      return;
    }

    if (
      !customer.name.trim() ||
      !customer.phone.trim() ||
      !customer.commune ||
      !customer.address.trim()
    ) {
      alert("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    const phone = customer.phone.replace(/[\s-]/g, "");

    if (!/^(0[5-7]\d{8}|\+213[5-7]\d{8}|213[5-7]\d{8})$/.test(phone)) {
      alert("Veuillez entrer un numéro de téléphone algérien valide.");
      return;
    }

    const orderLines = cart.map(item =>
      `• ${item.product.name_fr} (${item.product.name_ar})\n` +
      `Quantité: ${item.quantity}\n` +
      `Prix: ${formatPrice(item.product.price * item.quantity)}`
    );

    const message =
      `🛍️ NOUVELLE COMMANDE\n` +
      `PHARMACIE BOURICHE EL-HABIB\n\n` +
      `👤 CLIENT: ${customer.name}\n` +
      `📞 TÉLÉPHONE: ${customer.phone}\n` +
      `📍 COMMUNE: ${customer.commune}\n` +
      `🏠 ADRESSE: ${customer.address}\n\n` +
      `📦 PRODUITS:\n\n${orderLines.join("\n\n")}\n\n` +
      `💰 TOTAL PRODUITS: ${formatPrice(total)}\n` +
      `🚚 LIVRAISON: À CONFIRMER\n` +
      `📝 NOTE: ${customer.note || "Aucune"}\n\n` +
      `Merci de confirmer ma commande et les frais de livraison.`;

    const url =
      `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank");
  }

  return (
    <main style={styles.page}>

      <header style={styles.header}>
        <div style={styles.brand}>
          <span style={styles.logo}>✚</span>
          <div>
            <h1>PHARMACIE</h1>
            <h2>BOURICHE EL-HABIB</h2>
            <p>صيدلية بوريش الحبيب</p>
            <small>Sidi Larbi – Sabra – Tlemcen</small>
          </div>
        </div>

        <div style={styles.headerActions}>
          <Link href="/" style={styles.home}>Accueil</Link>
          <button
            onClick={() => setShowCart(!showCart)}
            style={styles.cartButton}
          >
            🛒 Panier ({cartCount})
          </button>
        </div>
      </header>

      <section style={styles.hero}>
        <p style={{ color: "#e5c979", letterSpacing: 2 }}>
          BIENVENUE CHEZ NOUS
        </p>
        <h2>Votre santé, notre priorité</h2>
        <h3>صحتكم أولويتنا</h3>
        <p>
          Découvrez nos produits de beauté, soins et bien-être.
        </p>
        <button
          style={styles.heroButton}
          onClick={() =>
            document.getElementById("products")?.scrollIntoView({
              behavior: "smooth",
            })
          }
        >
          Découvrir nos produits ↓
        </button>
      </section>

      <section style={styles.searchArea}>
        <h2 style={styles.sectionTitle}>
          Nos produits / منتجاتنا
        </h2>

        <input
          type="search"
          placeholder="🔍 Rechercher un produit..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={styles.search}
        />

        <div style={styles.categories}>
          {categories.map(item => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              style={{
                ...styles.categoryButton,
                ...(category === item ? styles.selected : {}),
              }}
            >
              {item === "Tous" ? "Tous / الكل" : item}
            </button>
          ))}
        </div>
      </section>

      {showCart && (
        <section style={styles.cartSection}>
          <div style={styles.cartHeader}>
            <h2>🛒 Mon panier / سلتي</h2>
            <button
              onClick={() => {
                setShowCart(false);
                setCheckout(false);
              }}
              style={styles.closeButton}
            >
              ✕
            </button>
          </div>

          {cart.length === 0 ? (
            <p style={styles.message}>Votre panier est vide.</p>
          ) : (
            <>
              {cart.map(item => (
                <div key={item.product.id} style={styles.cartItem}>
                  <div style={styles.cartProduct}>
                    <strong>{item.product.name_fr}</strong>
                    <span dir="rtl">{item.product.name_ar}</span>
                    <strong style={styles.price}>
                      {formatPrice(item.product.price * item.quantity)}
                    </strong>
                  </div>

                  <div style={styles.quantityControls}>
                    <button
                      onClick={() => changeQuantity(item.product.id, -1)}
                      style={styles.quantityButton}
                    >−</button>

                    <strong>{item.quantity}</strong>

                    <button
                      onClick={() => changeQuantity(item.product.id, 1)}
                      style={styles.quantityButton}
                    >+</button>
                  </div>

                  <button
                    onClick={() => removeItem(item.product.id)}
                    style={styles.removeButton}
                  >
                    Supprimer
                  </button>
                </div>
              ))}

              <div style={styles.total}>
                <span>Total produits</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              <p style={styles.deliveryInfo}>
                🚚 Livraison disponible dans les communes de la
                wilaya de Tlemcen. Frais à confirmer.
              </p>

              {!checkout ? (
                <button
                  onClick={() => setCheckout(true)}
                  style={styles.orderButton}
                >
                  Continuer la commande →
                </button>
              ) : (
                <div style={styles.form}>
                  <h3>Informations de livraison</h3>
                  <p dir="rtl">معلومات التوصيل</p>

                  <label style={styles.label}>
                    Nom et prénom *
                  </label>
                  <input
                    style={styles.formInput}
                    placeholder="Votre nom complet"
                    value={customer.name}
                    onChange={e =>
                      updateCustomer("name", e.target.value)
                    }
                  />

                  <label style={styles.label}>
                    Téléphone *
                  </label>
                  <input
                    style={styles.formInput}
                    type="tel"
                    placeholder="06XXXXXXXX"
                    value={customer.phone}
                    onChange={e =>
                      updateCustomer("phone", e.target.value)
                    }
                  />

                  <label style={styles.label}>
                    Commune *
                  </label>
                  <select
                    style={styles.formInput}
                    value={customer.commune}
                    onChange={e =>
                      updateCustomer("commune", e.target.value)
                    }
                  >
                    <option value="">Choisir votre commune</option>
                    {COMMUNES.map(commune => (
                      <option key={commune} value={commune}>
                        {commune}
                      </option>
                    ))}
                  </select>

                  <label style={styles.label}>
                    Adresse détaillée *
                  </label>
                  <textarea
                    style={styles.formInput}
                    placeholder="Quartier, rue, numéro..."
                    value={customer.address}
                    onChange={e =>
                      updateCustomer("address", e.target.value)
                    }
                  />

                  <label style={styles.label}>
                    Notes supplémentaires
                  </label>
                  <textarea
                    style={styles.formInput}
                    placeholder="Informations complémentaires..."
                    value={customer.note}
                    onChange={e =>
                      updateCustomer("note", e.target.value)
                    }
                  />

                  <div style={styles.total}>
                    <span>Total produits</span>
                    <strong>{formatPrice(total)}</strong>
                  </div>

                  <p style={styles.deliveryInfo}>
                    Les frais de livraison seront confirmés
                    par la pharmacie sur WhatsApp.
                  </p>

                  <button
                    onClick={confirmOrder}
                    style={styles.orderButton}
                  >
                    ✅ Confirmer via WhatsApp
                  </button>

                  <button
                    onClick={() => setCheckout(false)}
                    style={styles.backButton}
                  >
                    Retour au panier
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {loading && (
        <p style={styles.message}>Chargement des produits...</p>
      )}

      {error && (
        <p style={styles.error}>Erreur: {error}</p>
      )}

      {!loading && !error && filtered.length === 0 && (
        <p style={styles.message}>
          Aucun produit trouvé / لم يتم العثور على منتجات
        </p>
      )}

      <section id="products" style={styles.grid}>
        {filtered.map(product => (
          <article key={product.id} style={styles.card}>
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name_fr}
                style={styles.image}
              />
            ) : (
              <div style={styles.noImage}>PHARMACIE</div>
            )}

            <div style={styles.details}>
              <span style={styles.tag}>{product.category}</span>

              <h3>{product.name_fr}</h3>
              <h3 dir="rtl">{product.name_ar}</h3>

              {product.description_fr && (
                <p>{product.description_fr}</p>
              )}

              {product.description_ar && (
                <p dir="rtl">{product.description_ar}</p>
              )}

              <strong style={styles.price}>
                {formatPrice(product.price)}
              </strong>

              <button
                onClick={() => addToCart(product)}
                style={styles.addButton}
              >
                🛒 Ajouter au panier
              </button>

              <button
                onClick={() => {
                  const message =
                    `Bonjour, je souhaite des informations sur ${product.name_fr}, prix: ${formatPrice(product.price)}.`;

                  window.open(
                    `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`,
                    "_blank"
                  );
                }}
                style={styles.whatsapp}
              >
                WhatsApp - Informations
              </button>
            </div>
          </article>
        ))}
      </section>

      <footer style={styles.footer}>
        <h3>PHARMACIE BOURICHE EL-HABIB</h3>
        <p>صيدلية بوريش الحبيب</p>
        <p>Sidi Larbi – Sabra – Tlemcen</p>
        <p>Téléphone : 0655221965</p>
        <p>Livraison dans toute la wilaya de Tlemcen</p>

        <a
          href={`https://wa.me/${PHONE}`}
          target="_blank"
          rel="noreferrer"
          style={styles.footerWhatsApp}
        >
          Contacter sur WhatsApp
        </a>

        <p style={{ marginTop: 20 }}>
          <Link href="/" style={styles.footerLink}>
            Retour à l'accueil
          </Link>
        </p>

        <Link href="/admin" style={styles.footerLink}>
          Administration
        </Link>
      </footer>

      {cartCount > 0 && (
        <button
          onClick={() => setShowCart(true)}
          style={styles.floatingCart}
        >
          🛒 {cartCount} | {formatPrice(total)}
        </button>
      )}

    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#f8f7f2",
    color: "#173c32",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    background: "#173c32",
    color: "white",
    padding: "20px 5%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 15,
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  logo: {
    color: "#d5b45b",
    fontSize: 45,
  },
  headerActions: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
  },
  home: {
    color: "#173c32",
    background: "#d5b45b",
    padding: "12px 18px",
    borderRadius: 8,
    textDecoration: "none",
    fontWeight: "bold",
  },
  cartButton: {
    padding: "12px 18px",
    background: "white",
    color: "#173c32",
    border: 0,
    borderRadius: 8,
    fontWeight: "bold",
    cursor: "pointer",
  },
  hero: {
    textAlign: "center",
    padding: "55px 20px",
    background: "linear-gradient(130deg,#173c32,#34775d)",
    color: "white",
  },
  heroButton: {
    background: "#d5b45b",
    color: "#173c32",
    padding: "14px 25px",
    border: 0,
    borderRadius: 8,
    fontWeight: "bold",
    cursor: "pointer",
  },
  searchArea: {
    maxWidth: 1100,
    margin: "auto",
    padding: 20,
  },
  sectionTitle: {
    textAlign: "center",
    fontSize: 27,
  },
  search: {
    width: "100%",
    padding: 15,
    border: "1px solid #ccc",
    borderRadius: 10,
    fontSize: 16,
    boxSizing: "border-box",
    background: "white",
    color: "#173c32",
  },
  categories: {
    display: "flex",
    flexWrap: "wrap",
    gap: 9,
    marginTop: 15,
    justifyContent: "center",
  },
  categoryButton: {
    border: "1px solid #d5b45b",
    background: "white",
    color: "#173c32",
    padding: "10px 16px",
    borderRadius: 22,
    cursor: "pointer",
  },
  selected: {
    background: "#173c32",
    color: "white",
  },
  cartSection: {
    maxWidth: 850,
    margin: "15px auto",
    padding: 20,
    background: "white",
    borderRadius: 15,
    border: "1px solid #e5e1d5",
  },
  cartHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  closeButton: {
    border: 0,
    padding: 10,
    borderRadius: 8,
    cursor: "pointer",
  },
  cartItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
    padding: "15px 0",
    borderBottom: "1px solid #eee",
  },
  cartProduct: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
  },
  quantityControls: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  quantityButton: {
    width: 35,
    height: 35,
    background: "#173c32",
    color: "white",
    border: 0,
    borderRadius: 8,
    fontSize: 20,
    cursor: "pointer",
  },
  removeButton: {
    border: 0,
    background: "#fce8e8",
    color: "#b42318",
    padding: 9,
    borderRadius: 7,
    cursor: "pointer",
  },
  total: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 20,
    padding: "18px 0",
    borderTop: "1px solid #ddd",
    marginTop: 15,
  },
  deliveryInfo: {
    background: "#f1ead7",
    padding: 13,
    borderRadius: 8,
    lineHeight: 1.7,
  },
  orderButton: {
    width: "100%",
    padding: 15,
    background: "#198754",
    color: "white",
    border: 0,
    borderRadius: 9,
    fontSize: 16,
    fontWeight: "bold",
    cursor: "pointer",
  },
  form: {
    marginTop: 20,
  },
  label: {
    display: "block",
    marginTop: 15,
    marginBottom: 7,
    fontWeight: "bold",
  },
  formInput: {
    width: "100%",
    padding: 13,
    border: "1px solid #ccc",
    borderRadius: 8,
    boxSizing: "border-box",
    background: "white",
    color: "#173c32",
    fontSize: 16,
  },
  backButton: {
    width: "100%",
    marginTop: 10,
    padding: 12,
    background: "#eee",
    border: 0,
    borderRadius: 8,
    cursor: "pointer",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))",
    gap: 20,
    maxWidth: 1150,
    margin: "auto",
    padding: 15,
  },
  card: {
    background: "white",
    borderRadius: 15,
    overflow: "hidden",
    border: "1px solid #e5e1d5",
    boxShadow: "0 3px 12px #00000010",
  },
  image: {
    width: "100%",
    height: 230,
    objectFit: "contain",
    padding: 10,
    boxSizing: "border-box",
  },
  noImage: {
    height: 230,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#eeeadd",
  },
  details: {
    padding: 17,
  },
  tag: {
    display: "inline-block",
    background: "#f1ead7",
    padding: "6px 11px",
    borderRadius: 15,
    fontSize: 12,
  },
  price: {
    display: "block",
    color: "#174d35",
    fontSize: 21,
    margin: "15px 0",
  },
  addButton: {
    width: "100%",
    padding: 13,
    background: "#173c32",
    color: "white",
    border: 0,
    borderRadius: 8,
    fontWeight: "bold",
    cursor: "pointer",
    marginBottom: 9,
  },
  whatsapp: {
    width: "100%",
    padding: 12,
    background: "#198754",
    color: "white",
    border: 0,
    borderRadius: 8,
    fontWeight: "bold",
    cursor: "pointer",
  },
  message: {
    textAlign: "center",
    padding: 30,
  },
  error: {
    textAlign: "center",
    color: "red",
  },
  footer: {
    marginTop: 45,
    padding: 30,
    background: "#173c32",
    color: "white",
    textAlign: "center",
  },
  footerWhatsApp: {
    display: "inline-block",
    padding: 12,
    background: "#198754",
    color: "white",
    borderRadius: 8,
    textDecoration: "none",
  },
  footerLink: {
    color: "#d5b45b",
  },
  floatingCart: {
    position: "fixed",
    bottom: 18,
    right: 15,
    zIndex: 50,
    background: "#d5b45b",
    color: "#173c32",
    border: 0,
    borderRadius: 30,
    padding: "15px 20px",
    fontWeight: "bold",
    boxShadow: "0 4px 15px #0004",
    cursor: "pointer",
  },
};
