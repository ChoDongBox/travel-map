
"use client";

import { useEffect, useState } from "react";

type FavoriteButtonProps = {
  placeId: string;
};

const STORAGE_KEY = "travel-note-favorites";

function readFavorites(): string[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed)
      ? parsed.filter(
          (item): item is string =>
            typeof item === "string"
        )
      : [];
  } catch {
    return [];
  }
}

export default function FavoriteButton({
  placeId,
}: FavoriteButtonProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const syncFavorites = () => {
      const favorites = readFavorites();

      setIsFavorite(
        favorites.includes(placeId)
      );

      setLoaded(true);
    };

    syncFavorites();

    window.addEventListener(
      "storage",
      syncFavorites
    );

    window.addEventListener(
      "favorites-updated",
      syncFavorites
    );

    return () => {
      window.removeEventListener(
        "storage",
        syncFavorites
      );

      window.removeEventListener(
        "favorites-updated",
        syncFavorites
      );
    };
  }, [placeId]);

  const toggleFavorite = () => {
    try {
      const favorites = readFavorites();

      const alreadySaved =
        favorites.includes(placeId);

      const updatedFavorites = alreadySaved
        ? favorites.filter(
            (id) => id !== placeId
          )
        : [...favorites, placeId];

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedFavorites)
      );

      setIsFavorite(!alreadySaved);

      setMessage(
        alreadySaved
          ? "나의 여행 노트에서 삭제했습니다."
          : "나의 여행 노트에 저장했습니다!"
      );

      window.dispatchEvent(
        new Event("favorites-updated")
      );
    } catch {
      setMessage(
        "저장하지 못했습니다. 브라우저 설정을 확인해 주세요."
      );
    }
  };

  return (
    <div className="mt-6">

      <button
        type="button"
        onClick={toggleFavorite}
        disabled={!loaded}
        aria-pressed={isFavorite}
        className={`flex w-full items-center justify-center gap-3 rounded-xl border px-6 py-4 font-bold transition ${
          isFavorite
            ? "border-rose-300 bg-rose-50 text-rose-500"
            : "border-sky-300 bg-white text-sky-600 hover:bg-sky-50"
        }`}
      >

        <span className="text-2xl">
          {isFavorite ? "♥" : "♡"}
        </span>

        {isFavorite
          ? "나의 여행 노트에 저장됨"
          : "나의 여행 노트에 저장"}

      </button>

      {message && (
        <p
          role="status"
          className="mt-3 text-center text-sm text-slate-500"
        >
          {message}
        </p>
      )}

      {isFavorite && (
        <a
          href="/my-note"
          className="mt-3 block text-center text-sm font-bold text-sky-500"
        >
          나의 여행 노트 확인하기 →
        </a>
      )}

    </div>
  );
}
