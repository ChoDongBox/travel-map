import Link from "next/link";
import AttractionFilter from "./AttractionFilter";
import { regions } from "../data/regions";

type CityPageProps = {
  country: string;
  countryName: string;
  city: string;
  cityName: string;
  description: string;
  image: string;
};

export default function CityPage({
  country,
  countryName,
  city,
  cityName,
  description,
  image,
}: CityPageProps) {

  // 현재 도시에 해당하는 여행 지역
  const cityRegions = regions.filter(
    (region) =>
      region.country === country &&
      region.city === city
  );

  return (
    <main className="min-h-screen bg-sky-50 text-slate-800">

      {/* 상단 메뉴 */}
      <header className="flex flex-wrap items-center justify-between gap-6 bg-white px-8 py-6">

        <Link
          href="/"
          className="text-3xl font-bold text-sky-500"
        >
          TRAVEL NOTE.
        </Link>

        <nav className="flex flex-wrap items-center gap-5">

          <Link
            href="/"
            className="text-sm text-slate-600 hover:text-sky-500"
          >
            홈
          </Link>

          <Link
            href="/destinations"
            className="text-sm text-slate-600 hover:text-sky-500"
          >
            국가별 여행
          </Link>

          <Link
            href={`/destinations/${country}`}
            className="text-sm text-slate-600 hover:text-sky-500"
          >
            {countryName} 여행
          </Link>

          <Link
            href="/my-note"
            className="rounded-xl bg-sky-100 px-5 py-3 text-sm font-bold text-sky-600 hover:bg-sky-200"
          >
            ♡ 나의 여행 노트
          </Link>

          <Link
            href="/planner"
            className="rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white hover:bg-sky-600"
          >
            📅 여행 플래너
          </Link>

        </nav>
      </header>

      {/* 도시 대표 이미지 */}
      <section
        className="relative flex h-[380px] items-center justify-center bg-cover bg-center text-white"
        style={{
          backgroundImage: `url('${image}')`,
        }}
      >
        <div className="absolute inset-0 bg-black/40" />

        <div className="relative z-10 px-6 text-center">

          <p className="tracking-widest">
            {country.toUpperCase()} · {city.toUpperCase()}
          </p>

          <h1 className="mt-4 text-5xl font-bold md:text-6xl">
            {cityName}
          </h1>

          <p className="mt-4 text-xl">
            {description}
          </p>

        </div>
      </section>

      {/* 도시 여행 가이드 */}
      <section className="mx-auto max-w-7xl px-8 py-12">

        {/* 현재 페이지 위치 */}
        <div className="mb-6 flex flex-wrap gap-2 text-xs text-slate-500">

          <Link href="/">홈</Link>
          <span>›</span>

          <Link href="/destinations">
            국가별 여행
          </Link>

          <span>›</span>

          <Link href={`/destinations/${country}`}>
            {countryName}
          </Link>

          <span>›</span>
          <span>{cityName}</span>

        </div>

        <h2 className="text-3xl font-bold">
          {cityName} 여행 가이드
        </h2>

        <p className="mt-4 text-slate-600">
          {cityName}의 인기 관광지와 맛집, 쇼핑 명소를 만나보세요.
        </p>

        {/* 여행 카테고리 */}
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">

          {[
            {
              name: "🏯 관광지",
              href: "#attractions",
            },
            {
              name: "🍜 맛집",
              href: "#restaurants",
            },
            {
              name: "🛍️ 쇼핑",
              href: "#shopping",
            },
            {
              name: "♨️ 온천·휴양",
              href: "#relaxation",
            },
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

      {/* 인기 여행 지역 */}
      {cityRegions.length > 0 && (
        <section
          id="regions"
          className="mx-auto max-w-7xl scroll-mt-8 px-8 py-12"
        >

          <h2 className="text-3xl font-bold">
            {cityName} 인기 여행 지역
          </h2>

          <p className="mt-4 text-slate-600">
            지역별로 다양한 여행 명소와 분위기를 만나보세요.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">

            {cityRegions.map((region) => (
              <Link
                key={region.slug}
                href={`/destinations/${country}/${city}/regions/${region.slug}`}
                aria-label={`${region.name} 여행 정보 보기`}
                className="group relative block h-56 cursor-pointer overflow-hidden rounded-2xl bg-slate-300 shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >

                {/* 지역 이미지 */}
                <img
                  src={region.image}
                  alt={region.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />

                {/* 이미지 그라데이션 */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                {/* 우측 상단 이동 표시 */}
                <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-sm font-bold text-slate-700 transition group-hover:bg-sky-500 group-hover:text-white">
                  ↗
                </div>

                {/* 지역 이름 및 설명 */}
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">

                  <h3 className="text-xl font-bold">
                    {region.name}
                  </h3>

                  <p className="mt-1 text-xs text-white/80">
                    {region.english}
                  </p>

                  <p className="mt-2 text-xs text-white/90">
                    {region.description}
                  </p>

                  <p className="mt-3 text-xs font-bold text-sky-200">
                    여행 정보 보기 →
                  </p>

                </div>

              </Link>
            ))}

          </div>

        </section>
      )}

      {/* 인기 관광지 */}
      <section
        id="attractions"
        className="mx-auto max-w-7xl scroll-mt-8 px-8 py-12"
      >

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <h2 className="text-3xl font-bold">
              {cityName} 인기 관광지
            </h2>

            <p className="mt-4 text-slate-600">
              {cityName}에서 꼭 방문해야 할 명소를 만나보세요.
            </p>

          </div>

          <Link
            href="/planner"
            className="rounded-xl bg-sky-500 px-5 py-3 font-bold text-white hover:bg-sky-600"
          >
            📅 여행 일정 만들기 →
          </Link>

        </div>

        <AttractionFilter
          key={`${country}/${city}`}
          country={country}
          city={city}
        />

      </section>

      {/* 맛집, 쇼핑, 온천 */}
      {[
        {
          id: "restaurants",
          name: `${cityName} 맛집`,
        },
        {
          id: "shopping",
          name: `${cityName} 쇼핑`,
        },
        {
          id: "relaxation",
          name: `${cityName} 온천·휴양`,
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

          <div className="mt-6 rounded-2xl bg-white p-8 text-center text-slate-400 shadow-sm">
            여행 정보를 준비하고 있습니다.
          </div>

        </section>
      ))}

      {/* 하단 정보 */}
      <footer className="mt-12 bg-white py-10 text-center text-sm text-slate-500">
        © TRAVEL NOTE. All rights reserved.
      </footer>

    </main>
  );
}