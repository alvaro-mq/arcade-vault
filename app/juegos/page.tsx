import type { Metadata } from "next";
import { Library } from "@/components/library";

export const metadata: Metadata = {
  title: "Biblioteca · Arcade Vault",
  description: "Explora todos los juegos del Vault y elige tu próxima partida.",
};

export default function GamesPage() {
  return <Library />;
}
