
"use client";

import { useEffect, useState } from "react";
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

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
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
        setError("Impossible de charger les produits / تعذر تحميل المنتجات");
      } else {
        setProducts((data || []) as Product[]);
      }

      setLoading(false);
    }

    loadProducts();
  }, []);

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <h1>PHARMACIE BOURICHE EL-HABIB</h1>
        <p>صيدلية بوريش الحبيب</p>
        <p>Sidi Larbi – Sabra – Tlemcen</p>
        <Link href="/" style={styles.home}>
          Accueil / الصفحة الرئيسية
        </Link>
      </header>

      <h2 style={styles.title}>
        Nos produits / منتجاتنا
      </h2>

      {loading && (
        <p style={styles.message}>Chargement... / جاري التحميل...</p>
      )}

      {error && (
        <p style={styles.error}>{error}</p>
      )}

      {!loading && !error && products.length === 0 && (
        <p style={styles.message}>
          Aucun produit disponible actuellement.
          <br />
          لا توجد منتجات متاحة حالياً.
        </p>
      )}

      <section style={styles.grid}>
        {products.map((product) => (
          <article key={product.id} style={styles.card}>
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name_fr}
                style={styles.image}
              />
            ) : (
              <div style={styles.noImage}>
                PHARMACIE
              </div>
            )}

            <div style={styles.details}>
              <h3>{product.name_fr}</h3>
              <h3 dir="rtl">{product.name_ar}</h3>

              {product.description_fr && (
                <p>{product.description_fr}</p>
              )}

              {product.description_ar && (
                <p dir="rtl">{product.description_ar}</p>
              )}

              <p style={styles.category}>
                {product.category}
              </p>

              <strong style={styles.price}>
                {product.price} DA
              </strong>
            </div>
          </article>
        ))}
      </section>

      <footer style={styles.footer}>
        PHARMACIE BOURICHE EL-HABIB
        <p>Téléphone : 0655221965</p>
      </footer>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    padding: "20px",
    background: "#f8f7f2",
    color: "#173c32",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    textAlign: "center",
    background: "#173c32",
    color: "white",
    padding: "25px 15px",
    borderRadius: "14px",
  },
  home: {
    display: "inline-block",
    marginTop: "12px",
    color: "#173c32",
    background: "#d5b45b",
    padding: "10px 18px",
    borderRadius: "8px",
    textDecoration: "none",
    fontWeight: "bold",
  },
  title: {
    textAlign: "center",
    margin: "30px 0",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
    maxWidth: "1100px",
    margin: "auto",
  },
  card: {
    background: "white",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 2px 10px #00000012",
    border: "1px solid #e5e1d5",
  },
  image: {
    width: "100%",
    height: "210px",
    objectFit: "contain",
    background: "white",
    padding: "10px",
    boxSizing: "border-box",
  },
  noImage: {
    height: "210px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#eeeadd",
    color: "#777",
  },
  details: {
    padding: "16px",
  },
  category: {
    color: "#777",
    fontSize: "13px",
  },
  price: {
    display: "block",
    color: "#174d35",
    fontSize: "20px",
    marginTop: "12px",
  },
  message: {
    textAlign: "center",
    padding: "30px",
  },
  error: {
    textAlign: "center",
    color: "red",
    padding: "20px",
  },
  footer: {
    textAlign: "center",
    marginTop: "45px",
    padding: "20px",
  },
};
