
import Link from "next/link";
import { notFound } from "next/navigation";
import { attractions } from "../../../../../data/attractions";
import AddToPlanner from "../../../../../components/AddToPlanner";
import FavoriteButton from "../../../../../components/FavoriteButton";

export function generateStaticParams() {
  return attractions
    .filter(
      (item) =>
        item.country === "japan" &&
        item.city === "tokyo"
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
      item.city === "tokyo"
  );

  if (!place) {
    notFound();
  }

  // 기본 여행 정보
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

  // 주변 추천 관광지 자동 연결
  const normalizeName = (name: string) =>
    name.replace(/\s+/g, "").toLowerCase();

  const nearbyPlaces = (place.nearby || "")
    .split(/[,，]/)
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name) => {
      const matchedPlace = attractions.find(
        (item) =>
          item.country === "japan" &&
          item.city === "tokyo" &&
          item.slug !== place.slug &&
          normalizeName(item.name) === normalizeName(name)
      );

      return {
        name,
        slug: matchedPlace?.slug,
      };
    });

  return (
    <main className="min-h-screen bg-sky-50 text-slate-800">

      {/* 상단 메뉴 */}

      <header className="flex flex-wrap items-center gap-6 bg-white px-8 py-6">

        <Link
          href="/"
          className="text-3xl font-bold text-sky-500"
        >
          TRAVEL NOTE.
        </Link>

        <Link
          href="/destinations/japan/tokyo"
          className="text-sm text-slate-500 hover:text-sky-500"
        >
          ← 도쿄 여행으로 돌아가기
        </Link>

      </header>

      {/* 관광지 대표 이미지 */}

      <section
        className="relative flex h-[420px] items-center justify-center bg-cover bg-center text-white"
        style={{
          backgroundImage: `url('${place.image}')`,
        }}
      >

        <div className="absolute inset-0 bg-black/40" />

        <div className="relative z-10 px-6 text-center">

          <p className="tracking-widest">
            JAPAN · TOKYO · {place.area}
          </p>

          <h1 className="mt-4 text-5xl font-bold md:text-6xl">
            {place.name}
          </h1>

          <p className="mt-4 text-xl">
            {place.english}
          </p>

        </div>

      </section>

      {/* 관광지 소개 */}

      <section className="mx-auto max-w-6xl px-8 py-12">

        <h2 className="text-3xl font-bold">
          {place.name} 소개
        </h2>

        <p className="mt-6 leading-8 text-slate-600">
          {place.description}
        </p>

        {/* 기본 여행 정보 */}
      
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

          {/* 공식 홈페이지 */}

          <a
            href={place.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[110px] flex-col items-center justify-center gap-3 rounded-2xl bg-sky-500 p-6 text-center text-white shadow-sm transition hover:bg-sky-600"
          >
            <span className="text-2xl">
              🌐
            </span>

            <span className="font-bold">
              공식 홈페이지 ↗
            </span>
          </a>

          {/* 구글 지도에서 보기 */}

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[110px] flex-col items-center justify-center gap-3 rounded-2xl border border-sky-500 bg-white p-6 text-center text-sky-500 shadow-sm transition hover:bg-sky-100"
          >
            <span className="text-2xl">
              📍
            </span>

            <span className="font-bold">
              구글 지도에서 보기 ↗
            </span>
          </a>

        </div>

        {/* 상세 주소 */}

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">

          <h3 className="font-bold text-sky-500">
            📍 상세 주소
          </h3>

          <p className="mt-3">
            {place.address}
          </p>

        </div>

        {/* 주변 추천 관광지 */}

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">

          <h3 className="font-bold text-sky-500">
            🗺️ 주변 추천 관광지
          </h3>

          <p className="mt-2 text-xs text-slate-500">
            연결된 관광지를 클릭하면 상세 정보를 확인할 수 있습니다.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">

            {nearbyPlaces.map((item, index) =>
              item.slug ? (
                <Link
                  key={`${item.name}-${index}`}
                  href={`/destinations/japan/tokyo/${item.slug}`}
                  className="rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-500 hover:text-white"
                >
                  {item.name} →
                </Link>
              ) : (
                <span
                  key={`${item.name}-${index}`}
                  className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-500"
                >
                  {item.name}
                </span>
              )
            )}

            {nearbyPlaces.length === 0 && (
              <p className="text-sm text-slate-400">
                주변 관광지 정보를 준비하고 있습니다.
              </p>
            )}

          </div>

        </div>

        {/* 관광지 지도 */}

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
        <FavoriteButton
          placeId={`${place.country}/${place.city}/${place.slug}`}
        />

        <AddToPlanner
          placeId={`${place.country}/${place.city}/${place.slug}`}
          placeName={place.name}
        />

        <p className="mt-6 text-sm leading-relaxed text-slate-500">
          ※ 입장료와 운영시간은 방문일 및 티켓 종류에 따라
          달라질 수 있습니다. 방문 전 공식 홈페이지를
          확인해 주세요.
        </p>

      </section>
    </main>
  );
}