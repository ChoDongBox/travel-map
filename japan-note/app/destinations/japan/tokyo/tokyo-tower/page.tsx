import Link from "next/link";

export default function TokyoTowerPage() {
  return (
    <main className="min-h-screen bg-sky-50 text-slate-800">

      <header className="bg-white px-8 py-6">
        <Link href="/" className="text-3xl font-bold text-sky-500">
          TRAVEL NOTE.
        </Link>

        <Link
          href="/destinations/japan/tokyo"
          className="ml-6 text-sm text-gray-500"
        >
          ← 도쿄 여행으로 돌아가기
        </Link>
      </header>

      <section
        className="relative flex h-[450px] items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: "url('/tokyo.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/40" />

        <div className="relative text-center text-white">
          <p className="tracking-widest">
            JAPAN · TOKYO · MINATO
          </p>

          <h1 className="mt-4 text-6xl font-bold">
            도쿄 타워
          </h1>

          <p className="mt-4 text-xl">
            Tokyo Tower
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-8 py-12">
        <h2 className="text-3xl font-bold">
          도쿄 타워 소개
        </h2>

        <p className="mt-6 leading-8 text-gray-600">
          도쿄 타워는 1958년에 완공된 높이 333m의
          도쿄를 대표하는 랜드마크입니다.
          전망대에서 도쿄의 아름다운 도시 풍경과
          야경을 감상할 수 있습니다.
        </p>

        <h2 className="mt-12 text-2xl font-bold">
          기본 여행 정보
        </h2>

        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { title: "위치", value: "도쿄도 미나토구" },
            { title: "분류", value: "전망대 · 랜드마크" },
            { title: "높이", value: "333m" },
            { title: "추천 관람 시간", value: "약 1~2시간" },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-white p-6 shadow"
            >
              <p className="font-bold text-sky-500">
                {item.title}
              </p>
              <p className="mt-3">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          <a
            href="https://www.tokyotower.co.jp/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-sky-500 px-6 py-4 font-bold text-white"
          >
            공식 홈페이지
          </a>

          <a
            href="https://www.google.com/maps/search/?api=1&query=Tokyo+Tower"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-sky-500 bg-white px-6 py-4 font-bold text-sky-500"
          >
            구글 지도에서 보기
          </a>
        </div>
      </section>

    </main>
  );
}
