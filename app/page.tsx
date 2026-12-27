
import Link from "next/link";

const categories = [
  { name: "Beauté", ar: "الجمال", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800" },
  { name: "Bébé", ar: "عالم الطفل", image: "https://images.unsplash.com/photo-1604917877934-07d8d248d396?w=800" },
  { name: "Hygiène", ar: "النظافة", image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800" },
  { name: "Soins", ar: "العناية", image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800" },
  { name: "Parapharmacie", ar: "شبه صيدلية", image: "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=800" },
  { name: "Bien-être", ar: "الصحة والراحة", image: "https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?w=800" },
];

export default function Home() {
  return (
    <main style={{
      background: "#f8f7f2",
      color: "#173c32",
      minHeight: "100vh",
      fontFamily: "Arial, sans-serif"
    }}>

      <header style={{
        padding: "22px 6%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 15,
        background: "white"
      }}>
        <div>
          <h2 style={{margin: 0}}>PHARMACIE</h2>
          <h2 style={{margin: 0, color: "#b99a48"}}>BOURICHE EL-HABIB</h2>
          <small>SIDI LARBI – SABRA – TLEMCEN</small>
        </div>
        <Link href="/ar/produits" style={{
          background: "#173c32",
          color: "white",
          padding: "13px 22px",
          borderRadius: 8,
          textDecoration: "none"
        }}>
          Tous les produits
        </Link>
      </header>

      <section style={{
        margin: "25px auto",
        width: "90%",
        padding: "65px 20px",
        borderRadius: 20,
        textAlign: "center",
        color: "white",
        background: "linear-gradient(120deg,#173c32,#286b55)"
      }}>
        <p style={{color: "#e2c777"}}>BIENVENUE CHEZ NOUS</p>
        <h1 style={{fontSize: "clamp(28px,5vw,48px)"}}>
          Votre beauté et votre bien-être
        </h1>
        <h2>جمالك وصحتك وراحتك أولويتنا</h2>
        <p>Découvrez notre sélection de produits de parapharmacie.</p>
        <Link href="/ar/produits" style={{
          display: "inline-block",
          background: "#d5b45b",
          color: "#173c32",
          padding: "15px 30px",
          borderRadius: 8,
          textDecoration: "none",
          fontWeight: "bold",
          marginTop: 15
        }}>
          Découvrir nos produits
        </Link>
      </section>

      <section style={{padding: "15px 5% 45px"}}>
        <h2 style={{textAlign: "center", fontSize: 30}}>
          Nos catégories
        </h2>
        <p style={{textAlign: "center", color: "#777"}}>
          اكتشفوا مختلف أصناف منتجاتنا
        </p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
          gap: 20,
          marginTop: 30
        }}>
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={`/ar/produits?category=${encodeURIComponent(cat.name)}`}
              style={{
                position: "relative",
                height: 260,
                borderRadius: 16,
                overflow: "hidden",
                textDecoration: "none",
                backgroundImage: `linear-gradient(to top,rgba(0,0,0,.8),rgba(0,0,0,0.05)),url(${cat.image})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                padding: 20,
                color: "white",
                boxShadow: "0 5px 15px #0002"
              }}
            >
              <h2 style={{margin: 0}}>{cat.name}</h2>
              <p style={{margin: "7px 0"}}>{cat.ar}</p>
              <span>Découvrir →</span>
            </Link>
          ))}
        </div>
      </section>

      <section style={{
        textAlign: "center",
        background: "white",
        padding: 35
      }}>
        <h2>PHARMACIE BOURICHE EL-HABIB</h2>
        <p>Sidi Larbi – Sabra – Tlemcen</p>
        <p>Téléphone : 0655221965</p>
        <a
          href="https://wa.me/213655221965"
          style={{
            display: "inline-block",
            background: "#168b55",
            color: "white",
            padding: "13px 25px",
            borderRadius: 8,
            textDecoration: "none"
          }}
        >
          Contacter sur WhatsApp
        </a>
        <p style={{marginTop: 25}}>
          <Link href="/admin">Administration</Link>
        </p>
      </section>

    </main>
  );
}
