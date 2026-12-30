
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { attractions } from "../data/attractions";
import AttractionActions from "./AttractionActions";

type AttractionFilterProps = {
  country?: string;
  city?: string;
};

export default function AttractionFilter({
  country = "japan",
  city = "tokyo",
}: AttractionFilterProps) {
  const [selectedArea, setSelectedArea] = useState("전체");
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // 저장된 즐겨찾기 불러오기
  useEffect(() => {
    try {
      const saved = localStorage.getItem(
        "travel-note-favorites"
      );

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setFavorites(parsed);
        }
      }
    } catch {
      setFavorites([]);
    }

    setLoaded(true);
  }, []);

  // 즐겨찾기 자동 저장
  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem(
          "travel-note-favorites",
          JSON.stringify(favorites)
        );
      } catch {
        // 저장 공간을 사용할 수 없는 경우
      }
    }
  }, [favorites, loaded]);

  // 국가 및 도시별 관광지 불러오기
  const cityAttractions = attractions.filter(
    (place) =>
      place.country === country &&
      place.city === city
  );

  const getArea = (area: string) => {
    return area.split(" ")[0];
  };

  const getPlaceId = (
    place: (typeof attractions)[number]
  ) => {
    return `${place.country}/${place.city}/${place.slug}`;
  };

  const areas = [
    "전체",
    ...Array.from(
      new Set(
        cityAttractions.map((place) =>
          getArea(place.area)
        )
      )
    ),
  ];

  // 즐겨찾기 추가 및 삭제
  const toggleFavorite = (id: string) => {
    setFavorites((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  // 관광지 검색 및 필터
  const filteredAttractions = cityAttractions.filter(
    (place) => {
      const matchesArea =
        selectedArea === "전체" ||
        getArea(place.area) === selectedArea;

      const keyword = search.trim().toLowerCase();

      const matchesSearch = [
        place.name,
        place.english,
        place.area,
        place.category,
        place.description,
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword);

      const matchesFavorite =
        !showFavorites ||
        favorites.includes(getPlaceId(place));

      return (
        matchesArea &&
        matchesSearch &&
        matchesFavorite
      );
    }
  );

  const favoriteCount = cityAttractions.filter(
    (place) => favorites.includes(getPlaceId(place))
  ).length;

  return (
    <div className="mt-8">

      {/* 검색창 */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          placeholder="관광지 이름 또는 지역을 검색하세요."
          aria-label="관광지 검색"
          className="min-w-0 flex-1 rounded-xl border border-sky-200 bg-white px-5 py-4 outline-none focus:border-sky-500"
        />

        <button
          type="button"
          onClick={() =>
            setShowFavorites(!showFavorites)
          }
          aria-pressed={showFavorites}
          className={`rounded-xl px-6 py-4 font-bold transition ${
            showFavorites
              ? "bg-sky-500 text-white"
              : "bg-white text-sky-500 shadow-sm hover:bg-sky-100"
          }`}
        >
          {showFavorites ? "♥" : "♡"} 즐겨찾기
          ({favoriteCount})
        </button>
      </div>

      {/* 지역별 필터 */}
      <div className="mt-6 flex flex-wrap gap-3">
        {areas.map((area) => (
          <button
            type="button"
            key={area}
            onClick={() => setSelectedArea(area)}
            aria-pressed={selectedArea === area}
            className={`rounded-full px-5 py-3 text-sm font-bold transition ${
              selectedArea === area
                ? "bg-sky-500 text-white"
                : "bg-white text-slate-600 shadow-sm hover:bg-sky-100"
            }`}
          >
            {area}
          </button>
        ))}
      </div>

      {/* 검색 결과 */}
      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          총 {filteredAttractions.length}개의 관광지
        </p>

        <button
          type="button"
          onClick={() => {
            setSearch("");
            setSelectedArea("전체");
            setShowFavorites(false);
          }}
          className="text-sm text-sky-500 hover:underline"
        >
          필터 초기화
        </button>
      </div>

      {/* 관광지 카드 */}
      <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredAttractions.map((place) => {
          const id = getPlaceId(place);
          const isFavorite = favorites.includes(id);

          const detailUrl =
            `/destinations/${place.country}/${place.city}/${place.slug}`;

          const mapUrl =
            `https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`;

          return (
            <article
              key={id}
              className="relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-lg"
            >

              {/* 관광지 사진 */}
              <Link href={detailUrl} className="block">
                <img
                  src={place.image}
                  alt={place.name}
                  className="h-52 w-full object-cover"
                />
              </Link>

              {/* 관광지 분류 */}
              <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-2 text-xs font-bold text-sky-600 shadow-sm">
                {place.category}
              </span>

              {/* 즐겨찾기 및 여행 일정 추가 */}

<AttractionActions
  placeId={id}
  placeName={place.name}
/>

              {/* 관광지 정보 */}
              <div className="flex flex-1 flex-col p-5">

                <p className="text-sm text-sky-500">
                  📍 {place.area}
                </p>

                <h3 className="mt-2 text-xl font-bold">
                  <Link href={detailUrl}>
                    {place.name}
                  </Link>
                </h3>

                <p className="text-sm text-slate-500">
                  {place.english}
                </p>

                <p className="mt-3 min-h-[48px] text-sm leading-relaxed text-slate-600">
                  {place.description}
                </p>

                {/* 여행 기본 정보 */}
                <div className="mt-5 space-y-2 rounded-xl bg-sky-50 p-4 text-sm text-slate-600">
                  <p>⏱️ {place.duration}</p>
                  <p>🚉 {place.station}</p>
                  <p>🎫 {place.price}</p>
                </div>

                {/* 상세 페이지 버튼 */}
                <div className="mt-auto pt-5">
                  <Link
                    href={detailUrl}
                    className="block rounded-xl bg-sky-500 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-sky-600"
                  >
                    자세히 보기 →
                  </Link>

                  {/* 홈페이지 및 지도 버튼 */}
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <a
                      href={place.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-slate-100 px-3 py-3 text-center text-xs font-bold text-slate-600 hover:bg-slate-200"
                    >
                      공식 홈페이지
                    </a>

                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-sky-100 px-3 py-3 text-center text-xs font-bold text-sky-600 hover:bg-sky-200"
                    >
                      지도 보기
                    </a>
                  </div>
                </div>

              </div>
            </article>
          );
        })}
      </div>

      {/* 검색 결과가 없는 경우 */}
      {filteredAttractions.length === 0 && (
        <div className="mt-6 rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
          <p className="text-lg font-bold text-slate-600">
            표시할 관광지가 없습니다.
          </p>

          <p className="mt-3 text-sm text-slate-400">
            검색어나 지역 필터를 변경해 보세요.
          </p>
        </div>
      )}
    </div>
  );
}
