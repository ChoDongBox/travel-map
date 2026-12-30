import Link from "next/link";

export default function TokyoPage() {
  return (
    <main className="min-h-screen bg-sky-50 text-slate-800">

<header className="bg-white px-8 py-6">
  <Link href="/" className="text-3xl font-bold text-sky-500">
    TRAVEL NOTE.
  </Link>

  <Link
    href="/"
    className="ml-6 text-sm text-gray-500 hover:text-sky-500"
  >
    ← 홈으로 돌아가기
  </Link>
</header>

      <section
        className="relative flex h-[400px] items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: "url('/tokyo.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/40" />

        <div className="relative text-center text-white">
          <p className="text-lg tracking-widest">
            JAPAN · TOKYO
          </p>

          <h1 className="mt-4 text-6xl font-bold">
            도쿄
          </h1>

          <p className="mt-4 text-xl">
            전통과 현대가 공존하는 도시
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-8 py-12">
        <h2 className="text-3xl font-bold">
          도쿄 여행 가이드
        </h2>

        <p className="mt-4 text-gray-600">
          도쿄의 인기 관광지와 맛집, 쇼핑 명소를 만나보세요.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {["관광지", "맛집", "쇼핑", "온천·휴양"].map((item) =>
              item === "관광지" ? (
                <a
                  key={item}
                  href="#attractions"
                  className="rounded-2xl bg-white p-8 text-center font-bold shadow transition hover:bg-sky-500 hover:text-white"
                >
                  {item}
                </a>
              ) : (
                <div
                  key={item}
                  className="rounded-2xl bg-white p-8 text-center font-bold shadow"
                >
                  {item}
                </div>
              )
            )}
          </div>

        
      </section>
      <section id="attractions" className="mx-auto max-w-6xl px-8 py-12">
  <h2 className="text-3xl font-bold">
    도쿄 인기 관광지
  </h2>

  <p className="mt-4 text-gray-600">
    도쿄에서 꼭 방문해야 할 명소를 만나보세요.
  </p>

  <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {[
      {
        name: "도쿄 타워",
        english: "Tokyo Tower",
        area: "미나토구",
        description: "도쿄를 대표하는 전망 명소",
      },
      {
        name: "도쿄 스카이트리",
        english: "Tokyo Skytree",
        area: "스미다구",
        description: "도쿄의 아름다운 전망과 야경",
      },
      {
        name: "센소지",
        english: "Sensoji Temple",
        area: "다이토구",
        description: "일본의 전통과 역사를 만나는 사찰",
      },
      {
        name: "시부야 스카이",
        english: "Shibuya Sky",
        area: "시부야구",
        description: "도심을 한눈에 바라보는 전망대",
      },
      {
        name: "지브리 미술관",
        english: "Ghibli Museum",
        area: "미타카시",
        description: "지브리 애니메이션의 세계",
      },
      {
        name: "포켓파크 칸토",
        english: "PokéPark KANTO",
        area: "이나기시",
        description: "포켓몬의 세계를 체험하는 테마파크",
      },
    ].map((place) => (
      <article
        key={place.english}
        className="overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-lg"
      >
        <div className="flex h-44 items-center justify-center bg-sky-100 text-5xl">
          📍
        </div>

        <div className="p-5">
          <span className="text-sm text-sky-500">
            {place.area}
          </span>

          <h3 className="mt-2 text-xl font-bold">
            {place.name}
          </h3>

          <p className="text-sm text-gray-400">
            {place.english}
          </p>

          <p className="mt-3 text-sm text-gray-600">
            {place.description}
          </p>
        </div>
      </article>
    ))}
  </div>
</section>
    </main>
  );
}