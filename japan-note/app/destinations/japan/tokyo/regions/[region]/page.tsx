import Link from "next/link";
import { notFound } from "next/navigation";
import { regions } from "../../../../../../data/regions";
import { attractions } from "../../../../../../data/attractions";
import RegionMap from "../../../../../../components/RegionMap";

export function generateStaticParams() {
  return regions
    .filter(
      (item) =>
        item.country === "japan" &&
        item.city === "tokyo"
    )
    .map((item) => ({
      region: item.slug,
    }));
}

export default async function RegionPage({
  params,
}: {
  params: Promise<{ region: string }>;
}) {
  const { region } = await params;

  const place = regions.find(
    (item) =>
      item.country === "japan" &&
      item.city === "tokyo" &&
      item.slug === region
  );

  if (!place) {
    notFound();
  }

 // 여행 지역별 관광지 분류
const regionAttractionSlugs: Record<string, string[]> = {
  shinjuku: [
    "shinjuku-gyoen",
    "metropolitan-government",
    "kabukicho",
    "omoide-yokocho",
  ],

  shibuya: [
    "shibuya-sky",
    "shibuya-crossing",
    "hachiko",
    "shibuya-parco",
    "miyashita-park",
  ],

  akihabara: [
    "akihabara-electric-town",
    "radio-kaikan",
    "mandarake",
    "kanda-myojin",
  ],

  ginza: [
    "wako",
    "ginza-six",
    "kabukiza",
    "tokyu-plaza-ginza",
  ],

  harajuku: [
    "meiji-jingu",
    "takeshita-street",
    "omotesando-hills",
    "yoyogi-park",
  ],

  asakusa: [
    "sensoji",
    "kaminarimon",
    "nakamise",
    "hanayashiki",
    "sumida-park",
  ],

  odaiba: [
    "rainbow-bridge",
    "unicorn-gundam",
    "statue-of-liberty",
    "odaiba-seaside-park",
    "fuji-tv",
  ],

  roppongi: [
    "roppongi-hills",
    "mori-art-museum",
    "city-view",
    "midtown",
    "national-art-center",
  ],

  "tokyo-station": [
    "tokyo-station",
    "marunouchi",
    "kitte",
    "character-street",
    "imperial-palace",
  ],

  mitaka: [
    "ghibli-museum",
    "inokashira-park",
    "inokashira-zoo",
    "harmonica-yokocho",
  ],
};

const regionAttractions = attractions.filter(
  (item) =>
    item.country === "japan" &&
    item.city === "tokyo" &&
    (regionAttractionSlugs[region] ?? []).includes(item.slug)
);

  return (
    <main className="min-h-screen bg-sky-50 text-slate-800">

      {/* 상단 메뉴 */}

      <header className="flex flex-wrap items-center justify-between gap-5 bg-white px-8 py-6">

        <Link
          href="/"
          className="text-3xl font-bold text-sky-500"
        >
          TRAVEL NOTE.
        </Link>

        <nav className="flex flex-wrap items-center gap-5">

          <Link
            href="/"
            className="text-sm hover:text-sky-500"
          >
            홈
          </Link>

          <Link
            href="/destinations/japan"
            className="text-sm hover:text-sky-500"
          >
            일본 여행
          </Link>

          <Link
            href="/destinations/japan/tokyo"
            className="text-sm hover:text-sky-500"
          >
            도쿄 여행
          </Link>

          <Link
            href="/my-note"
            className="rounded-xl bg-sky-100 px-5 py-3 text-sm font-bold text-sky-600"
          >
            ♡ 나의 여행 노트
          </Link>

          <Link
            href="/planner"
            className="rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white"
          >
            📅 여행 플래너
          </Link>

        </nav>

      </header>

      {/* 지역 대표 이미지 */}

      <section
        className="relative flex h-[400px] items-center justify-center bg-cover bg-center text-white"
        style={{
          backgroundImage: `url('${place.image}')`,
        }}
      >
        <div className="absolute inset-0 bg-black/45" />

        <div className="relative z-10 px-6 text-center">

          <p className="text-sm tracking-widest">
            JAPAN · TOKYO · {place.english.toUpperCase()}
          </p>

          <h1 className="mt-4 text-6xl font-bold">
            {place.name}
          </h1>

          <p className="mt-3 text-2xl">
            {place.english}
          </p>

          <p className="mt-5 text-lg">
            {place.description}
          </p>

        </div>
      </section>

      {/* 지역 여행 가이드 */}

      <section className="mx-auto max-w-7xl px-8 py-12">

        <div className="mb-6 flex flex-wrap gap-2 text-xs text-slate-500">

          <Link href="/">홈</Link>
          <span>›</span>

          <Link href="/destinations/japan">
            일본
          </Link>

          <span>›</span>

          <Link href="/destinations/japan/tokyo">
            도쿄
          </Link>

          <span>›</span>

          <span>{place.name}</span>

        </div>

        <h2 className="text-3xl font-bold">
          {place.name} 여행 가이드
        </h2>

        <p className="mt-4 text-slate-600">
          {place.name}의 인기 관광지와 맛집,
          쇼핑 명소를 만나보세요.
        </p>

        {/* 카테고리 메뉴 */}

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">

          {[
            { name: "🏯 관광지", href: "#attractions" },
            { name: "🍜 맛집", href: "#restaurants" },
            { name: "🛍️ 쇼핑", href: "#shopping" },
            { name: "🚃 교통", href: "#transport" },
          ].map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="rounded-2xl bg-white p-8 text-center font-bold shadow-sm transition hover:bg-sky-500 hover:text-white"
            >
              {item.name}
            </a>
          ))}

        </div>

      </section>

      {/* 인기 관광지 */}

      <section
        id="attractions"
        className="mx-auto max-w-7xl scroll-mt-8 px-8 py-12"
      >

        <h2 className="text-3xl font-bold">
          {place.name} 인기 관광지
        </h2>

        <p className="mt-3 text-sm text-slate-500">
          총 {regionAttractions.length}개의 관광지가 등록되어 있습니다.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {regionAttractions.map((item) => (
            <article
              key={item.slug}
              className="overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-1"
            >

              <img
                src={item.image}
                alt={item.name}
                className="h-52 w-full object-cover"
              />

              <div className="p-5">

                <p className="text-sm text-sky-500">
                  📍 {item.area}
                </p>

                <h3 className="mt-2 text-xl font-bold">
                  {item.name}
                </h3>

                <p className="text-sm text-slate-500">
                  {item.english}
                </p>

                <p className="mt-4 text-sm text-slate-600">
                  {item.description}
                </p>

                <div className="mt-5 space-y-2 rounded-xl bg-sky-50 p-4 text-sm">

                  <p>⏱️ {item.duration}</p>

                  <p>🚉 {item.station}</p>

                  <p>🎫 {item.price}</p>

                </div>

                <Link
                  href={`/destinations/japan/tokyo/${item.slug}`}
                  className="mt-5 block rounded-xl bg-sky-500 py-3 text-center text-sm font-bold text-white hover:bg-sky-600"
                >
                  자세히 보기 →
                </Link>

                <div className="mt-3 grid grid-cols-2 gap-2">

                  <a
                    href={item.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-slate-100 py-3 text-center text-xs font-bold"
                  >
                    공식 홈페이지
                  </a>

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${item.latitude},${item.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-sky-100 py-3 text-center text-xs font-bold text-sky-600"
                  >
                    지도 보기
                  </a>

                </div>

              </div>

            </article>
          ))}

        </div>

        {regionAttractions.length === 0 && (
          <div className="mt-6 rounded-2xl bg-white p-10 text-center text-slate-400 shadow-sm">
            관광지 정보를 준비하고 있습니다.
          </div>
        )}

      </section>

      {/* 맛집 및 쇼핑 */}

      {[
        {
          id: "restaurants",
          name: `${place.name} 추천 맛집`,
        },
        {
          id: "shopping",
          name: `${place.name} 쇼핑 명소`,
        },
        {
          id: "transport",
          name: `${place.name} 교통 정보`,
        },
      ].map((section) => (
        <section
          key={section.id}
          id={section.id}
          className="mx-auto max-w-7xl scroll-mt-8 px-8 py-12"
        >

          <h2 className="text-3xl font-bold">
            {section.name}
          </h2>

          <div className="mt-6 rounded-2xl bg-white p-10 text-center text-slate-400 shadow-sm">
            여행 정보를 준비하고 있습니다.
          </div>

        </section>
      ))}

    
      {/* 지역 지도 */}

      <section className="mx-auto max-w-7xl px-8 py-12">

        <h2 className="text-3xl font-bold">
          📍 {place.name} 관광지 지도
        </h2>

        <p className="mt-4 text-slate-600">
          {place.name}의 주요 관광지 위치를
          지도에서 한눈에 확인해 보세요.
        </p>

        <p className="mt-2 text-sm text-slate-500">
          지도 마커를 클릭하면 관광지 상세 정보를
          확인할 수 있습니다.
        </p>

        <div className="mt-6">

          <RegionMap places={regionAttractions} />

        </div>

      </section>


      {/* 여행 일정 만들기 */}

      <section className="mx-auto max-w-7xl px-8 py-12">

        <div className="rounded-2xl bg-sky-500 p-10 text-center text-white">

          <h2 className="text-3xl font-bold">
            나만의 {place.name} 여행을 계획해 보세요.
          </h2>

          <p className="mt-4">
            방문하고 싶은 장소를 모아 여행 일정을 만들어 보세요.
          </p>

          <Link
            href="/planner"
            className="mt-6 inline-block rounded-xl bg-white px-8 py-4 font-bold text-sky-600"
          >
            📅 여행 일정 만들기 →
          </Link>

        </div>

        <Link
          href="/destinations/japan/tokyo"
          className="mt-8 inline-block font-bold text-sky-500"
        >
          ← 도쿄 여행 페이지로 돌아가기
        </Link>

      </section>

      <footer className="mt-12 bg-white py-10 text-center text-sm text-slate-500">
        © TRAVEL NOTE. All rights reserved.
      </footer>

    </main>
  );
}