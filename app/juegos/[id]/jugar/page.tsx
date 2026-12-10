import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GAMES } from "@/lib/games";
import { GamePlayer } from "@/components/game-player";

export function generateStaticParams() {
  return GAMES.map((g) => ({ id: g.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/juegos/[id]/jugar">): Promise<Metadata> {
  const { id } = await params;
  const game = GAMES.find((g) => g.id === id);
  return game ? { title: `Jugando ${game.title} · Arcade Vault` } : {};
}

export default function PlayPage({ params }: PageProps<"/juegos/[id]/jugar">) {
  // `params` se lee en un hijo dentro de <Suspense> (ver /juegos/[id]/page.tsx).
  return (
    <Suspense fallback={<div className="av-player" />}>
      <Player params={params} />
    </Suspense>
  );
}

async function Player({
  params,
}: {
  params: PageProps<"/juegos/[id]/jugar">["params"];
}) {
  const { id } = await params;
  const game = GAMES.find((g) => g.id === id);
  if (!game) notFound();
  return <GamePlayer game={game} />;
}
