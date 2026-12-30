
import Link from "next/link";
import { notFound } from "next/navigation";
import { attractions } from "../../../../../data/attractions";

export function generateStaticParams() {
  return attractions
    .filter(
      (item) =>
        item.country === "japan" &&
        item.city === "osaka"
    )
    .map((item) => ({
      slug: item.slug,
    }));
}

export default async function AttractionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const place = attractions.find(
    (item) =>
      item.slug === slug &&
      item.country === "japan" &&
      item.city === "osaka"
  );

  if (!place) {
    notFound();
  }

  const travelInfo = [
    { title: "📍 위치", value: place.area },
    { title: "🏛️ 분류", value: place.category },
    { title: "⏳ 추천 관람 시간", value: place.duration },
    { title: "🕒 운영시간", value: place.hours },
    { title: "🎫 입장료", value: place.price },
    { title: "📅 예약 여부", value: place.reservation },
    { title: "🚉 가까운 역", value: place.station },
    { title: "🚶 교통 및 이동", value: place.access },
    { title: "🌅 추천 방문 시간", value: place.bestTime },
    { title: "📆 휴관일", value: place.closed },
  ];

  return (
    <main className="min-h-screen bg-sky-50 text-slate-800">
      <header className="flex flex-wrap items-center gap-6 bg-white px-8 py-6">
        <Link
          href="/"
          className="text-3xl font-bold text-sky-500"
        >
          TRAVEL NOTE.
        </Link>

        <Link
          href="/destinations/japan/osaka"
          className="text-sm text-slate-500 hover:text-sky-500"
        >
          ← 오사카 여행으로 돌아가기
        </Link>

        <Link
          href="/my-note"
          className="text-sm text-sky-500"
        >
          ♡ 나의 여행 노트
        </Link>

        <Link
          href="/planner"
          className="rounded-xl bg-sky-500 px-4 py-3 text-sm font-bold text-white"
        >
          여행 플래너
        </Link>
      </header>

      <section
        className="relative flex h-[420px] items-center justify-center bg-slate-500 bg-cover bg-center text-white"
        style={{
          backgroundImage: `url('${place.image}')`,
        }}
      >
        <div className="absolute inset-0 bg-black/40" />

        <div className="relative z-10 px-6 text-center">
          <p className="tracking-widest">
            JAPAN · OSAKA · {place.area}
          </p>

          <h1 className="mt-4 text-5xl font-bold md:text-6xl">
            {place.name}
          </h1>

          <p className="mt-4 text-xl">
            {place.english}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-8 py-12">
        <p className="text-sm text-slate-500">
          <Link href="/">홈</Link>
          {" > "}
          <Link href="/destinations">국가별 여행</Link>
          {" > "}
          <Link href="/destinations/japan">일본</Link>
          {" > "}
          <Link href="/destinations/japan/osaka">
            오사카
          </Link>
          {" > "}
          {place.name}
        </p>

        <h2 className="mt-8 text-3xl font-bold">
          {place.name} 소개
        </h2>

        <p className="mt-6 leading-8 text-slate-600">
          {place.description}
        </p>

        <h2 className="mt-12 text-2xl font-bold">
          기본 여행 정보
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {travelInfo.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-white p-6 shadow-sm"
            >
              <h3 className="font-bold text-sky-500">
                {item.title}
              </h3>

              <p className="mt-3 leading-relaxed">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="font-bold text-sky-500">
            📍 상세 주소
          </h3>

          <p className="mt-3">
            {place.address}
          </p>
        </div>

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="font-bold text-sky-500">
            🗺️ 주변 추천 관광지
          </h3>

          <div className="mt-4 flex flex-wrap gap-3">
            {place.nearby.split(",").map((name) => (
              <span
                key={name}
                className="rounded-full bg-sky-50 px-4 py-2 text-sm text-sky-700"
              >
                {name.trim()}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-12">
          <h2 className="text-2xl font-bold">
            관광지 위치
          </h2>

          <p className="mt-3 text-slate-600">
            {place.name}의 위치를 지도에서 확인해 보세요.
          </p>

          <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-sm">
            <iframe
              src={`https://maps.google.com/maps?q=${place.latitude},${place.longitude}&z=15&output=embed`}
              width="100%"
              height="400"
              style={{ border: 0 }}
              loading="lazy"
              title={`${place.name} 위치`}
              allowFullScreen
            />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href={place.website}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-sky-500 px-6 py-4 font-bold text-white transition hover:bg-sky-600"
          >
            공식 홈페이지
          </a>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-sky-500 bg-white px-6 py-4 font-bold text-sky-500 transition hover:bg-sky-100"
          >
            구글 지도에서 보기
          </a>
        </div>

        <p className="mt-6 text-sm leading-relaxed text-slate-500">
          ※ 입장료와 운영시간은 방문일 및 티켓 종류에 따라
          달라질 수 있습니다. 방문 전 공식 홈페이지를
          확인해 주세요.
        </p>

        <h2 className="mt-12 text-2xl font-bold">
          오사카의 다른 관광지
        </h2>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {attractions
            .filter(
              (item) =>
                item.country === "japan" &&
                item.city === "osaka" &&
                item.slug !== place.slug
            )
            .map((item) => (
              <Link
                key={item.slug}
                href={`/destinations/japan/osaka/${item.slug}`}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div
                  className="h-44 bg-slate-300 bg-cover bg-center"
                  style={{
                    backgroundImage: `url('${item.image}')`,
                  }}
                />

                <div className="p-5">
                  <p className="text-sm text-sky-500">
                    {item.area}
                  </p>

                  <h3 className="mt-2 text-lg font-bold">
                    {item.name}
                  </h3>

                  <p className="mt-3 text-sm font-bold text-sky-500">
                    자세히 보기 →
                  </p>
                </div>
              </Link>
            ))}
        </div>
      </section>

      <footer className="mt-12 bg-white py-10 text-center text-sm text-slate-500">
        © TRAVEL NOTE. All rights reserved.
      </footer>
    </main>
  );
}
