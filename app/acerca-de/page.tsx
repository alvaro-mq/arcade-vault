import type { Metadata } from "next";
import { HighlightIcon, type HighlightKind } from "@/components/about/highlight-icon";
import { ContactForm } from "@/components/contact-form";
import { Reveal } from "@/components/home/reveal";

export const metadata: Metadata = {
  title: "Acerca de · Arcade Vault",
  description:
    "Conoce la misión de Arcade Vault y escríbenos: sugerencias, juegos que quieras proponer o simplemente un saludo.",
};

const HIGHLIGHTS: { icon: HighlightKind; text: string; color: "magenta" | "cyan" | "green" }[] = [
  { icon: "HEART", text: "HECHO CON ❤️ PARA JUGADORES", color: "magenta" },
  { icon: "BROWSER", text: "JUEGOS EN HTML — CORREN EN CUALQUIER NAVEGADOR", color: "cyan" },
  { icon: "PLANT", text: "PROYECTO EN CONSTANTE CRECIMIENTO", color: "green" },
];

const TIPS: { label: string; led: "" | "y" | "m" }[] = [
  { label: "RESPUESTA EN 24-48H", led: "" },
  { label: "SUGERENCIAS BIENVENIDAS", led: "y" },
  { label: "SIN SPAM, JAMÁS", led: "m" },
];

const DIVIDER_PIXELS = 24;

export default function AboutPage() {
  return (
    <div className="about fade-in">
      {/* ACERCA DE */}
      <section className="about-hero">
        <div className="kicker pixel neon-yellow">▸ ACERCA DE</div>
        <h1 className="about-title">ACERCA DE ARCADE VAULT</h1>
        <p className="about-mission">
          ARCADE VAULT nació del amor por los videojuegos clásicos. Nuestra misión es preservar y
          celebrar los arcades que definieron una generación, haciéndolos accesibles para todos, en
          cualquier lugar y sin costo.
        </p>

        <div className="highlight-row">
          {HIGHLIGHTS.map((h, i) => (
            <div
              key={h.icon}
              className={"highlight " + h.color}
              style={{ transitionDelay: i * 80 + "ms" }}
            >
              <HighlightIcon kind={h.icon} />
              <div className="hl-text pixel">{h.text}</div>
            </div>
          ))}
        </div>
      </section>

      {/* divisor */}
      <Reveal as="div" className="about-divider">
        <div className="div-bar" aria-hidden="true"></div>
        <div className="div-pixels" aria-hidden="true">
          {Array.from({ length: DIVIDER_PIXELS }).map((_, i) => (
            <span key={i} style={{ animationDelay: i * 80 + "ms" }}></span>
          ))}
        </div>
        <div className="div-bar" aria-hidden="true"></div>
      </Reveal>

      {/* CONTACTO */}
      <Reveal className="about-contact">
        <div className="contact-grid">
          <div className="contact-intro">
            <div className="kicker pixel neon-cyan">▸ CONTACTO</div>
            <h2 className="contact-title">CONTÁCTANOS</h2>
            <p className="contact-sub">
              ¿Tienes alguna sugerencia, quieres proponer un juego, o simplemente quieres saludar?
              Escríbenos.
            </p>
            <div className="contact-tips">
              {TIPS.map((t) => (
                <div key={t.label} className="tip">
                  <span className={"tip-led" + (t.led ? " " + t.led : "")}></span>
                  {t.label}
                </div>
              ))}
            </div>
          </div>

          <ContactForm />
        </div>
      </Reveal>
    </div>
  );
}
