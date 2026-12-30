
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { attractions } from "../../data/attractions";

type SavedTrip = {
  title: string;
  startDate: string;
  endDate: string;
  schedule: Record<string, unknown[]>;
};

export default function MyNotePage() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [trip, setTrip] = useState<SavedTrip | null>(null);
  const [loaded, setLoaded] = useState(false);

  const getPlaceId = (
    place: (typeof attractions)[number]
  ) => {
    return `${place.country}/${place.city}/${place.slug}`;
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(
        "travel-note-favorites"
      );

      const savedTrip = localStorage.getItem(
        "travel-note-trip"
      );

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setFavorites(parsed);
        }
      }

      if (savedTrip) {
        const parsedTrip = JSON.parse(savedTrip);

        if (
          parsedTrip.startDate &&
          parsedTrip.endDate
        ) {
          const days =
            (new Date(parsedTrip.endDate).getTime() -
              new Date(parsedTrip.startDate).getTime()) /
              86400000 + 1;

          if (days >= 1 && days <= 30) {
            setTrip(parsedTrip);
          }
        }
      }
    } catch {
      setFavorites([]);
      setTrip(null);
    }

    setLoaded(true);
  }, []);

  const savedPlaces = attractions.filter(
    (place) => favorites.includes(getPlaceId(place))
  );

  const savedCities = new Set(
    savedPlaces.map(
      (place) => `${place.country}/${place.city}`
    )
  );

  const dayCount = trip
    ? Math.round(
        (new Date(trip.endDate).getTime() -
          new Date(trip.startDate).getTime()) /
          86400000
      ) + 1
    : 0;

  const scheduleCount = trip
    ? Object.entries(trip.schedule || {})
        .filter(([day]) =>
          Number(day) >= 1 && Number(day) <= dayCount
        )
        .reduce(
          (total, [, items]) => total + items.length,
          0
        )
    : 0;

  const removeFavorite = (id: string) => {
    const updated = favorites.filter(
      (item) => item !== id
    );

    try {
      localStorage.setItem(
        "travel-note-favorites",
        JSON.stringify(updated)
      );

      setFavorites(updated);
    } catch {
      alert("즐겨찾기 변경 사항을 저장하지 못했습니다.");
    }
  };

  return (
    <main className="min-h-screen bg-sky-50 text-slate-800">

      <header className="flex flex-wrap items-center justify-between gap-6 bg-white px-8 py-6">

        <Link
          href="/"
          className="text-3xl font-bold text-sky-500"
        >
          TRAVEL NOTE.
        </Link>

        <nav className="flex flex-wrap items-center gap-4">

          <Link
            href="/destinations/japan/tokyo"
            className="text-sm text-slate-500 hover:text-sky-500"
          >
            도쿄 관광지
          </Link>

          <Link
            href="/planner"
            className="rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white hover:bg-sky-600"
          >
            📅 여행 일정 플래너
          </Link>

        </nav>

      </header>

      <section className="mx-auto max-w-6xl px-8 py-12">

        <p className="font-bold tracking-widest text-sky-500">
          MY TRAVEL NOTE
        </p>

        <h1 className="mt-4 text-4xl font-bold">
          나만의 여행 노트
        </h1>

        <p className="mt-4 text-slate-600">
          가고 싶은 곳을 모아 나만의 여행을 계획해 보세요.
        </p>

        {/* 여행 현황 */}

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

          {[
            {
              icon: "❤️",
              count: savedPlaces.length,
              label: "저장한 관광지",
              href: "#favorites",
            },
            {
              icon: "📅",
              count: trip ? 1 : 0,
              label: "여행 일정",
              href: "/planner",
            },
            {
              icon: "🌏",
              count: savedCities.size,
              label: "여행 도시",
              href: "/destinations/japan/tokyo",
            },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-2xl bg-white p-8 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <p className="text-3xl">{item.icon}</p>

              <p className="mt-4 text-4xl font-bold text-sky-500">
                {item.count}
              </p>

              <p className="mt-2 text-slate-500">
                {item.label}
              </p>
            </Link>
          ))}

        </div>

        {/* 나의 여행 일정 */}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4">

          <h2 className="text-2xl font-bold">
            📅 나의 여행 일정
          </h2>

          <Link
            href="/planner"
            className="rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white"
          >
            {trip ? "여행 일정 수정" : "+ 여행 일정 만들기"}
          </Link>

        </div>

        {!loaded ? (
          <div className="mt-6 rounded-2xl bg-white p-10 text-center text-slate-400">
            여행 일정을 불러오고 있습니다.
          </div>
        ) : trip ? (
          <Link
            href="/planner"
            className="mt-6 block overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-lg"
          >

            <div
              className="flex h-48 items-end bg-cover bg-center p-6 text-white"
              style={{
                backgroundImage:
                  "linear-gradient(transparent, rgba(0,0,0,0.65)), url('/tokyo-tower.jpg')",
              }}
            >
              <h3 className="text-3xl font-bold">
                {trip.title || "나의 여행"}
              </h3>
            </div>

            <div className="p-6">

              <p className="text-slate-500">
                {trip.startDate} ~ {trip.endDate}
              </p>

              <div className="mt-4 flex flex-wrap gap-3">

                <span className="rounded-lg bg-sky-100 px-4 py-2 text-sm font-bold text-sky-600">
                  {dayCount - 1}박 {dayCount}일
                </span>

                <span className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600">
                  관광지 일정 {scheduleCount}개
                </span>

              </div>

              <p className="mt-5 font-bold text-sky-500">
                여행 일정 플래너 열기 →
              </p>

            </div>

          </Link>
        ) : (
          <div className="mt-6 rounded-2xl bg-white p-12 text-center shadow-sm">

            <p className="text-5xl">🗓️</p>

            <h3 className="mt-4 text-xl font-bold">
              아직 생성된 여행 일정이 없습니다.
            </h3>

            <p className="mt-3 text-slate-500">
              저장한 관광지로 여행 일정을 구성해 보세요.
            </p>

            <Link
              href="/planner"
              className="mt-6 inline-block rounded-xl bg-sky-500 px-6 py-3 font-bold text-white"
            >
              ＋ 여행 일정 만들기
            </Link>

          </div>
        )}

        {/* 저장한 관광지 */}

        <div
          id="favorites"
          className="mt-12 flex scroll-mt-8 flex-wrap items-center justify-between gap-4"
        >

          <h2 className="text-2xl font-bold">
            ♥ 저장한 관광지
          </h2>

          <Link
            href="/destinations/japan/tokyo"
            className="rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white"
          >
            관광지 더 찾아보기
          </Link>

        </div>

        {loaded && savedPlaces.length === 0 && (
          <div className="mt-6 rounded-2xl bg-white p-12 text-center shadow-sm">

            <p className="text-5xl">♡</p>

            <h3 className="mt-4 text-xl font-bold">
              아직 저장한 관광지가 없습니다.
            </h3>

            <Link
              href="/destinations/japan/tokyo"
              className="mt-6 inline-block rounded-xl bg-sky-500 px-6 py-3 font-bold text-white"
            >
              도쿄 관광지 둘러보기
            </Link>

          </div>
        )}

        <div className="mt-6 grid gap-4 lg:grid-cols-2">

          {savedPlaces.map((place) => (
            <article
              key={getPlaceId(place)}
              className="flex flex-wrap gap-5 rounded-2xl bg-white p-4 shadow-sm sm:flex-nowrap"
            >

              <Link
                href={`/destinations/${place.country}/${place.city}/${place.slug}`}
              >
                <img
                  src={place.image}
                  alt={place.name}
                  className="h-32 w-32 rounded-xl object-cover"
                />
              </Link>

              <div className="min-w-0 flex-1">

                <p className="text-sm text-sky-500">
                  {place.area}
                </p>

                <h3 className="mt-2 text-xl font-bold">
                  {place.name}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {place.english}
                </p>

                <Link
                  href={`/destinations/${place.country}/${place.city}/${place.slug}`}
                  className="mt-4 inline-block text-sm font-bold text-sky-500"
                >
                  자세히 보기 →
                </Link>

              </div>

              <button
                type="button"
                onClick={() =>
                  removeFavorite(getPlaceId(place))
                }
                aria-label={`${place.name} 즐겨찾기 삭제`}
                className="self-start rounded-full bg-red-50 px-3 py-2 text-2xl text-red-500 hover:bg-red-100"
              >
                ♥
              </button>

            </article>
          ))}

        </div>

      </section>

      <footer className="mt-12 bg-white py-10 text-center text-sm text-slate-500">
        © TRAVEL NOTE. All rights reserved.
      </footer>

    </main>
  );
}
