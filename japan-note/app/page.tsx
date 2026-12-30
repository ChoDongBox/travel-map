import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f5f3ed] text-[#173d38]">
      <header className="bg-white px-8 py-6">
        <h1 className="text-3xl font-bold">
          TRAVEL NOTE.
        </h1>

      
<nav className="mt-6 flex flex-wrap items-center gap-6 font-medium">

  <Link href="/" className="hover:text-sky-500">
    홈
  </Link>

  <Link
    href="/destinations/japan/tokyo"
    className="hover:text-sky-500"
  >
    국가별 여행
  </Link>

  <Link
    href="/destinations/japan/tokyo#attractions"
    className="hover:text-sky-500"
  >
    관광지
  </Link>

  <Link
    href="/destinations/japan/tokyo#restaurants"
    className="hover:text-sky-500"
  >
    맛집
  </Link>

  <Link
    href="/destinations/japan/tokyo#shopping"
    className="hover:text-sky-500"
  >
    쇼핑
  </Link>

  <Link
    href="/destinations/japan/tokyo#relaxation"
    className="hover:text-sky-500"
  >
    온천·휴양
  </Link>

  <Link
    href="/planner"
    className="rounded-lg bg-sky-500 px-4 py-2 text-white hover:bg-sky-600"
  >
    여행 플래너
  </Link>

  <Link
    href="/my-note"
    className="rounded-lg bg-sky-100 px-4 py-2 text-sky-600 hover:bg-sky-200"
  >
    ♡ 나의 여행 노트
  </Link>

</nav>

      </header>
      <section className="relative flex min-h-[500px] items-center justify-center bg-[url('/hero-japan.jpg')] bg-cover bg-center">
        <div className="absolute inset-0 bg-black/40" />

        <div className="relative z-10 px-6 text-center text-white">
          <p className="mb-5 text-sm tracking-[0.3em]">
            DISCOVER YOUR NEXT JOURNEY
          </p>

          <h2 className="text-3xl font-bold md:text-5xl">
            세상의 모든 순간을 여행하다.
          </h2>

          <p className="mt-6 text-lg">
            새로운 여행지를 발견하고, 나만의 여행을 계획하세요.
          </p>
          <div className="mx-auto mt-10 flex w-full max-w-xl items-center gap-2 rounded-full bg-white p-2 shadow-lg">
            <input
              type="text"
              placeholder="어디로 여행을 떠나시나요?"
              aria-label="여행지 검색"
              className="min-w-0 flex-1 px-4 py-3 text-gray-800 outline-none"
            />

            <button
              type="button"
              className="rounded-full bg-[#23a8f2] px-6 py-3 font-bold text-white hover:bg-sky-600"
            >
              검색
            </button>
          </div>
 </div>
      </section>
      <section className="bg-[#f5f9fc] px-8 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-bold">
            인기 여행 도시
          </h2>

          <p className="mt-3 text-gray-500">
            지금 떠나고 싶은 여행지를 발견하세요.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                name: "도쿄",
                english: "Tokyo",
                description: "전통과 현대가 공존하는 도시",
              },
              {
                name: "오사카",
                english: "Osaka",
                description: "맛있는 음식과 즐거움이 가득한 도시",
              },
              {
                name: "교토",
                english: "Kyoto",
                description: "일본의 전통과 역사를 만나는 도시",
              },
              {
                name: "후쿠오카",
                english: "Fukuoka",
                description: "여유와 미식이 함께하는 도시",
              },
            ].map((city) => (
              <Link
              href={`/destinations/japan/${city.english.toLowerCase()}`}
              key={city.english}
              className="overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-lg"
            >
<img
 src={
  city.english === "Kyoto"
    ? "/kyoto.jpg"
    : `/japan_${city.english.toLowerCase()}.jpg`
}
  alt={city.name}
  className="h-44 w-full object-cover"
/>


                <div className="p-5">
                  <h3 className="text-xl font-bold">
                    {city.name}
                  </h3>
                  <p className="text-sm text-sky-500">
                    {city.english}
                  </p>
                  <p className="mt-3 text-sm text-gray-500">
                    {city.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-white px-8 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-bold">
            어디로 떠나시나요?
          </h2>

          <p className="mt-3 text-gray-500">
            국가별 여행 정보를 만나보세요.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {[
              { flag: "🇯🇵", name: "일본", en: "Japan" },
              { flag: "🇰🇷", name: "대한민국", en: "South Korea" },
              { flag: "🇹🇼", name: "대만", en: "Taiwan" },
              { flag: "🇭🇰", name: "홍콩", en: "Hong Kong" },
              { flag: "🇻🇳", name: "베트남", en: "Vietnam" },
              { flag: "🇹🇭", name: "태국", en: "Thailand" },
            ].map((country) => (
              <article
                key={country.en}
                className="rounded-2xl border border-gray-200 p-6 text-center transition hover:border-sky-400 hover:bg-sky-50"
              >
                <div className="text-5xl">
                  {country.flag}
                </div>

                <h3 className="mt-4 text-lg font-bold">
                  {country.name}
                </h3>

                <p className="text-sm text-gray-500">
                  {country.en}
                </p>

                <p className="mt-3 text-xs text-sky-500">
                  {country.en === "Japan"
                    ? "여행 정보"
                    : "준비 중"}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

    </main>
  );
}