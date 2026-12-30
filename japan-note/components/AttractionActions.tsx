"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import AddToPlanner from "./AddToPlanner";

type AttractionActionsProps = {
  placeId: string;
  placeName: string;
};

const STORAGE_KEY = "travel-note-favorites";

function readFavorites(): string[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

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

export default function AttractionActions({
  placeId,
  placeName,
}: AttractionActionsProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [showPlanner, setShowPlanner] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const syncFavorites = () => {
      setIsFavorite(
        readFavorites().includes(placeId)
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

  useEffect(() => {
    if (!showPlanner) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowPlanner(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [showPlanner]);

  const toggleFavorite = () => {
    try {
      const favorites = readFavorites();

      const alreadySaved =
        favorites.includes(placeId);

      const updatedFavorites = alreadySaved
        ? favorites.filter((id) => id !== placeId)
        : [...favorites, placeId];

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedFavorites)
      );

      setIsFavorite(!alreadySaved);
      setMessage("");

      window.dispatchEvent(
        new Event("favorites-updated")
      );
    } catch {
      setMessage("즐겨찾기를 저장하지 못했습니다.");
    }
  };

  return (
    <>
      {/* 사진 오른쪽 상단 버튼 */}

      <div className="absolute right-3 top-3 z-10 flex gap-2">

        {/* 하트 버튼 */}

        <button
          type="button"
          onClick={toggleFavorite}
          disabled={!loaded}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? "즐겨찾기 삭제"
              : "즐겨찾기 추가"
          }
          title="나의 여행 노트"
          className={`flex h-11 w-11 items-center justify-center rounded-full bg-white text-2xl shadow-md transition hover:scale-110 ${
            isFavorite
              ? "text-rose-500"
              : "text-slate-500"
          }`}
        >
          {isFavorite ? "♥" : "♡"}
        </button>

        {/* 지구본 버튼 */}

        <button
          type="button"
          onClick={() => setShowPlanner(true)}
          title="여행 일정에 추가"
          aria-label="여행 일정에 추가"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-sky-500 shadow-md transition hover:scale-110 hover:bg-sky-50"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="25"
            height="25"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12h20" />
            <ellipse
              cx="12"
              cy="12"
              rx="4"
              ry="10"
            />
            <path d="M4.5 6.5h15" />
            <path d="M4.5 17.5h15" />
          </svg>
        </button>

        {message && (
          <p
            role="status"
            className="absolute right-0 top-14 w-48 rounded-lg bg-white p-3 text-xs text-rose-500 shadow-md"
          >
            {message}
          </p>
        )}

      </div>

           {/* 여행 일정 추가 팝업 */}

           {showPlanner &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4"
            onClick={() => setShowPlanner(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${placeName} 여행 일정 추가`}
              className="relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
              onClick={(event) =>
                event.stopPropagation()
              }
            >
              <button
                type="button"
                onClick={() => setShowPlanner(false)}
                aria-label="닫기"
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-600 hover:bg-slate-200"
              >
                ×
              </button>

              <AddToPlanner
                placeId={placeId}
                placeName={placeName}
              />
            </div>
          </div>,
          document.body
        )}

    </>
  );
}