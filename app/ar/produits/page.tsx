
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

const PHONE = "213655221965";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Tous");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
  }, []);

  const categories = useMemo(
    () => ["Tous", ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))],
    [products]
  );

  const filtered = products.filter(product => {
    const term = search.trim().toLowerCase();

    const matchesSearch =
      !term ||
      product.name_fr.toLowerCase().includes(term) ||
      product.name_ar.includes(search.trim()) ||
      (product.description_fr || "").toLowerCase().includes(term);

    const matchesCategory =
      category === "Tous" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  function whatsapp(product: Product) {
    const message = `Bonjour, je souhaite avoir des informations sur ${product.name_fr} (${product.name_ar}), prix: ${product.price} DA.`;
    window.open(
      `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div style={styles.logo}>✚</div>
        <h1>PHARMACIE BOURICHE EL-HABIB</h1>
        <h2>صيدلية بوريش الحبيب</h2>
        <p>Sidi Larbi – Sabra – Tlemcen</p>
        <Link href="/" style={styles.home}>
          Accueil / الرئيسية
        </Link>
      </header>

      <section style={styles.intro}>
        <h2>Découvrez nos produits</h2>
        <p>اكتشفوا منتجاتنا للعناية والصحة والجمال</p>
      </section>

      <section style={styles.searchArea}>
        <input
          type="search"
          placeholder="Rechercher un produit / ابحث عن منتج..."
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

      <section style={styles.grid}>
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
                {product.price} DA
              </strong>

              <button
                onClick={() => whatsapp(product)}
                style={styles.whatsapp}
              >
                WhatsApp - Demander des informations
              </button>
            </div>
          </article>
        ))}
      </section>

      <footer style={styles.footer}>
        <h3>PHARMACIE BOURICHE EL-HABIB</h3>
        <p>Sidi Larbi – Sabra – Tlemcen</p>
        <p>Téléphone : 0655221965</p>
        <Link href="/" style={styles.footerLink}>
          Retour à l'accueil
        </Link>
      </footer>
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
    textAlign: "center",
    padding: "30px 15px",
  },
  logo: {
    fontSize: 35,
    color: "#d5b45b",
  },
  intro: {
    textAlign: "center",
    padding: "20px 10px",
  },
  home: {
    display: "inline-block",
    marginTop: 12,
    background: "#d5b45b",
    color: "#173c32",
    padding: "10px 18px",
    borderRadius: 8,
    textDecoration: "none",
    fontWeight: "bold",
  },
  searchArea: {
    maxWidth: 1100,
    margin: "auto",
    padding: 15,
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
    gap: 8,
    marginTop: 15,
    justifyContent: "center",
  },
  categoryButton: {
    border: "1px solid #d5b45b",
    background: "white",
    color: "#173c32",
    padding: "9px 15px",
    borderRadius: 20,
    cursor: "pointer",
  },
  selected: {
    background: "#173c32",
    color: "white",
    borderColor: "#173c32",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
    gap: 18,
    maxWidth: 1100,
    margin: "auto",
    padding: 15,
  },
  card: {
    background: "white",
    borderRadius: 14,
    overflow: "hidden",
    border: "1px solid #e5e1d5",
    boxShadow: "0 3px 12px #00000010",
  },
  image: {
    width: "100%",
    height: 210,
    objectFit: "contain",
    padding: 10,
    boxSizing: "border-box",
  },
  noImage: {
    height: 210,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#eeeadd",
  },
  details: {
    padding: 16,
  },
  tag: {
    display: "inline-block",
    background: "#f1ead7",
    color: "#173c32",
    padding: "5px 10px",
    borderRadius: 15,
    fontSize: 12,
  },
  price: {
    display: "block",
    color: "#174d35",
    fontSize: 21,
    margin: "15px 0",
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
    marginTop: 40,
    padding: 25,
    background: "#173c32",
    color: "white",
    textAlign: "center",
  },
  footerLink: {
    color: "#d5b45b",
  },
};
