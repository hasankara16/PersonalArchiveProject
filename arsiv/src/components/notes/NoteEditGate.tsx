"use client";

import { BookFormModal } from "@/components/books/BookFormModal";
import { MovieFormModal } from "@/components/movies/MovieFormModal";
import { SeriesFormModal } from "@/components/series/SeriesFormModal";
import { AnimeFormModal } from "@/components/anime/AnimeFormModal";
import { useBook } from "@/hooks/useBooks";
import { useMovie } from "@/hooks/useMovies";
import { useSeriesOne } from "@/hooks/useSeries";
import { useAnimeOne } from "@/hooks/useAnime";
import type { SourceType } from "@/types/app";

interface NoteEditGateProps {
  source: { type: SourceType; id: string } | null;
  onClose: () => void;
}

export function NoteEditGate({ source, onClose }: NoteEditGateProps) {
  if (!source) return null;

  switch (source.type) {
    case "kitap":
      return <BookGate id={source.id} onClose={onClose} />;
    case "film":
      return <MovieGate id={source.id} onClose={onClose} />;
    case "dizi":
      return <SeriesGate id={source.id} onClose={onClose} />;
    case "anime":
      return <AnimeGate id={source.id} onClose={onClose} />;
  }
}

function BookGate({ id, onClose }: { id: string; onClose: () => void }) {
  const { data } = useBook(id);
  if (!data) return null;
  return <BookFormModal isOpen onClose={onClose} book={data} />;
}

function MovieGate({ id, onClose }: { id: string; onClose: () => void }) {
  const { data } = useMovie(id);
  if (!data) return null;
  return <MovieFormModal isOpen onClose={onClose} movie={data} />;
}

function SeriesGate({ id, onClose }: { id: string; onClose: () => void }) {
  const { data } = useSeriesOne(id);
  if (!data) return null;
  return <SeriesFormModal isOpen onClose={onClose} series={data} />;
}

function AnimeGate({ id, onClose }: { id: string; onClose: () => void }) {
  const { data } = useAnimeOne(id);
  if (!data) return null;
  return <AnimeFormModal isOpen onClose={onClose} anime={data} />;
}
