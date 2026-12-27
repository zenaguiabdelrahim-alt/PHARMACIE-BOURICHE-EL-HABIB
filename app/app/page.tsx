import Link from "next/link";

export default function Home() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#f8f7f2",
      color: "#173c32",
      padding: "30px 20px",
      textAlign: "center"
    }}>
      <h1>PHARMACIE BOURICHE EL-HABIB</h1>
      <p>صيدلية بوريش الحبيب</p>
      <p>Sidi Larbi – Sabra – Tlemcen</p>

      <div style={{
        background: "#173c32",
        color: "white",
        padding: "35px 20px",
        borderRadius: "18px",
        marginTop: "30px"
      }}>
        <h2>Bienvenue / مرحبا بكم</h2>
        <p>Découvrez nos produits de parapharmacie et de bien-être.</p>
        <p>اكتشفوا منتجاتنا للعناية والصحة والجمال.</p>

        <Link href="/ar/produits" style={{
          display: "inline-block",
          background: "#d5b45b",
          color: "#173c32",
          padding: "13px 25px",
          borderRadius: "8px",
          textDecoration: "none",
          fontWeight: "bold",
          marginTop: "15px"
        }}>
          Voir les produits / عرض المنتجات
        </Link>
      </div>

      <p style={{ marginTop: "35px" }}>
        Téléphone : 0655221965
      </p>

      <Link href="/admin">Administration</Link>
    </main>
  );
}
