
import Link from "next/link";

const countries = [
  {
    name: "일본",
    english: "JAPAN",
    flag: "🇯🇵",
    image: "/japan.jpg",
    description: "전통과 현대가 공존하는 매력적인 여행지",
    href: "/destinations/japan",
    available: true,
  },
  {
    name: "대만",
    english: "TAIWAN",
    flag: "🇹🇼",
    image: "/taiwan.jpg",
    description: "맛있는 음식과 아름다운 골목 여행",
    href: "/destinations/taiwan",
    available: false,
  },
  {
    name: "홍콩",
    english: "HONG KONG",
    flag: "🇭🇰",
    image: "/hongkong.jpg",
    description: "화려한 야경과 도시의 매력",
    href: "/destinations/hongkong",
    available: false,
  },
  {
    name: "베트남",
    english: "VIETNAM",
    flag: "🇻🇳",
    image: "/vietnam.jpg",
    description: "아름다운 자연과 여유로운 휴양",
    href: "/destinations/vietnam",
    available: false,
  },
  {
    name: "한국",
    english: "KOREA",
    flag: "🇰🇷",
    image: "/korea.jpg",
    description: "아름다운 사계절과 특별한 국내 여행",
    href: "/destinations/korea",
    available: false,
  },
  {
    name: "이탈리아",
    english: "ITALY",
    flag: "🇮🇹",
    image: "/italy.jpg",
    description: "예술과 역사, 낭만이 가득한 여행",
    href: "/destinations/italy",
    available: false,
  },
];

export default function DestinationsPage() {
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

          <Link href="/" className="hover:text-sky-500">
            홈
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

      <section className="mx-auto max-w-6xl px-8 py-16">

        <p className="font-bold tracking-widest text-sky-500">
          EXPLORE THE WORLD
        </p>

        <h1 className="mt-4 text-4xl font-bold">
          어디로 여행을 떠나시나요?
        </h1>

        <p className="mt-4 text-slate-500">
          국가별 인기 여행지와 특별한 여행 정보를 만나보세요.
        </p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {countries.map((country) => {

            const card = (
              <>
                <div
                  className="relative h-64 bg-slate-300 bg-cover bg-center"
                  style={{
                    backgroundImage: `url('${country.image}')`,
                  }}
                >

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

                  <div className="absolute bottom-6 left-6 text-white">

                    <p className="text-sm tracking-widest">
                      {country.english}
                    </p>

                    <h2 className="mt-2 text-3xl font-bold">
                      {country.flag} {country.name}
                    </h2>

                  </div>

                  {!country.available && (
                    <span className="absolute right-4 top-4 rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-500">
                      준비 중
                    </span>
                  )}

                </div>

                <div className="p-6">

                  <p className="text-slate-600">
                    {country.description}
                  </p>

                  <p className="mt-4 font-bold text-sky-500">
                    {country.available
                      ? "여행지 둘러보기 →"
                      : "여행 정보 준비 중"}
                  </p>

                </div>
              </>
            );

            return country.available ? (
              <Link
                key={country.name}
                href={country.href}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {card}
              </Link>
            ) : (
              <article
                key={country.name}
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
