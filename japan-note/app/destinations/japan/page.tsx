
import Link from "next/link";

const cities = [
  {
    name: "도쿄",
    english: "TOKYO",
    image: "/tokyo-tower.jpg",
    description: "일본의 수도, 쇼핑과 문화의 중심",
    tags: ["쇼핑", "관광", "캐릭터"],
    href: "/destinations/japan/tokyo",
    available: true,
  },
  {
    name: "오사카",
    english: "OSAKA",
    image: "/osaka.jpg",
    description: "먹거리와 즐길 거리가 가득한 도시",
    tags: ["맛집", "쇼핑", "테마파크"],
    href: "/destinations/japan/osaka",
    available: false,
  },
  {
    name: "교토",
    english: "KYOTO",
    image: "/kyoto.jpg",
    description: "일본의 전통과 역사를 만나는 도시",
    tags: ["전통", "사찰", "풍경"],
    href: "/destinations/japan/kyoto",
    available: false,
  },
  {
    name: "후쿠오카",
    english: "FUKUOKA",
    image: "/fukuoka.jpg",
    description: "맛있는 음식과 여유로운 여행",
    tags: ["맛집", "쇼핑", "근교여행"],
    href: "/destinations/japan/fukuoka",
    available: false,
  },
  {
    name: "삿포로",
    english: "SAPPORO",
    image: "/sapporo.jpg",
    description: "아름다운 자연과 설경의 도시",
    tags: ["자연", "겨울", "온천"],
    href: "/destinations/japan/sapporo",
    available: false,
  },
  {
    name: "나고야",
    english: "NAGOYA",
    image: "/nagoya.jpg",
    description: "역사와 산업, 지브리의 매력",
    tags: ["지브리", "역사", "근교여행"],
    href: "/destinations/japan/nagoya",
    available: false,
  },
];

export default function JapanPage() {
  return (
    <main className="min-h-screen bg-sky-50 text-slate-800">

      <header className="flex flex-wrap items-center justify-between gap-6 bg-white px-8 py-6">

        <Link
          href="/"
          className="text-3xl font-bold text-sky-500"
        >
          TRAVEL NOTE.
        </Link>

        <nav className="flex flex-wrap items-center gap-5">

          <Link
            href="/destinations"
            className="hover:text-sky-500"
          >
            국가별 여행
          </Link>

          <Link
            href="/my-note"
            className="hover:text-sky-500"
          >
            ♡ 나의 여행 노트
          </Link>

          <Link
            href="/planner"
            className="rounded-xl bg-sky-500 px-5 py-3 font-bold text-white"
          >
            여행 플래너
          </Link>

        </nav>

      </header>

      <section
        className="relative flex h-[350px] items-center justify-center bg-slate-500 bg-cover bg-center text-white"
        style={{
          backgroundImage: "url('/japan.jpg')",
        }}
      >

        <div className="absolute inset-0 bg-black/40" />

        <div className="relative z-10 text-center">

          <p className="tracking-widest">
            DISCOVER JAPAN
          </p>

          <h1 className="mt-4 text-6xl font-bold">
            🇯🇵 일본
          </h1>

          <p className="mt-4 text-xl">
            도시마다 새로운 매력을 발견하는 여행
          </p>

        </div>

      </section>

      <section className="mx-auto max-w-6xl px-8 py-12">

        <p className="text-sm text-slate-500">

          <Link href="/">홈</Link>
          {" > "}
          <Link href="/destinations">국가별 여행</Link>
          {" > 일본"}

        </p>

        <h2 className="mt-8 text-3xl font-bold">
          일본 인기 여행 도시
        </h2>

        <p className="mt-4 text-slate-500">
          여행하고 싶은 도시를 선택해 보세요.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {cities.map((city) => {

            const card = (
              <>
                <div
                  className="relative h-56 bg-slate-300 bg-cover bg-center"
                  style={{
                    backgroundImage: `url('${city.image}')`,
                  }}
                >

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

                  <div className="absolute bottom-5 left-5 text-white">

                    <p className="text-sm tracking-widest">
                      {city.english}
                    </p>

                    <h3 className="mt-2 text-3xl font-bold">
                      {city.name}
                    </h3>

                  </div>

                  {!city.available && (
                    <span className="absolute right-4 top-4 rounded-full bg-white px-3 py-2 text-xs font-bold text-slate-500">
                      준비 중
                    </span>
                  )}

                </div>

                <div className="p-5">

                  <p className="text-sm text-slate-600">
                    {city.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">

                    {city.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-sky-50 px-3 py-1 text-xs text-sky-600"
                      >
                        #{tag}
                      </span>
                    ))}

                  </div>

                  <p className="mt-5 font-bold text-sky-500">
                    {city.available
                      ? "여행 정보 보기 →"
                      : "여행 정보 준비 중"}
                  </p>

                </div>
              </>
            );

            return city.available ? (
              <Link
                key={city.name}
                href={city.href}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {card}
              </Link>
            ) : (
              <article
                key={city.name}
                className="overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                {card}
              </article>
            );

          })}

        </div>

      </section>

      <footer className="bg-white py-10 text-center text-sm text-slate-500">
        © TRAVEL NOTE. All rights reserved.
      </footer>

    </main>
  );
}
