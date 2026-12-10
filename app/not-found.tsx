import Link from "next/link";

export default function NotFound() {
  return (
    <div className="av-detail fade-in" style={{ textAlign: "center", display: "block" }}>
      <div className="pixel neon-magenta" style={{ fontSize: 48 }}>404</div>
      <h2 className="neon-cyan" style={{ marginTop: 16 }}>NIVEL NO ENCONTRADO</h2>
      <p style={{ color: "var(--ink-dim)", margin: "16px 0 28px" }}>
        La página que buscas no existe en el Vault.
      </p>
      <Link href="/" className="btn lg">VOLVER AL VAULT</Link>
    </div>
  );
}
