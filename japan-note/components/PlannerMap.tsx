
"use client";

import dynamic from "next/dynamic";
import { attractions } from "../data/attractions";

const TravelMap = dynamic(
  () => import("./TravelMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[450px] items-center justify-center rounded-2xl bg-white text-slate-400">
        지도를 불러오고 있습니다...
      </div>
    ),
  }
);

type ScheduleItem = {
  id: string;
  placeId: string;
  time: string;
};

type PlannerMapProps = {
  selectedDay: number;
  schedule: ScheduleItem[];
};

export default function PlannerMap({
  selectedDay,
  schedule,
}: PlannerMapProps) {

  const places = schedule.flatMap((item) => {
    const place = attractions.find(
      (attraction) =>
        `${attraction.country}/${attraction.city}/${attraction.slug}` ===
        item.placeId
    );

    if (!place) return [];

    return [
      {
        name: place.name,
        latitude: place.latitude,
        longitude: place.longitude,
        area: place.area,
        time: item.time,
      },
    ];
  });

  const getCoordinates = (
    place: (typeof places)[number]
  ) => {
    return `${place.latitude},${place.longitude}`;
  };

  const getGoogleMapsUrl = () => {
    if (places.length === 0) return "";

    if (places.length === 1) {
      return (
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(getCoordinates(places[0]))
      );
    }

    const origin = getCoordinates(places[0]);

    const destination = getCoordinates(
      places[places.length - 1]
    );

    const waypoints = places
      .slice(1, -1)
      .map(getCoordinates)
      .join("|");

    return (
      "https://www.google.com/maps/dir/?api=1" +
      "&origin=" +
      encodeURIComponent(origin) +
      "&destination=" +
      encodeURIComponent(destination) +
      (waypoints
        ? "&waypoints=" + encodeURIComponent(waypoints)
        : "") +
      "&travelmode=walking"
    );
  };

  return (
    <section className="mt-12">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-2xl font-bold">
            🗺️ DAY {selectedDay} 여행 동선
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            방문 관광지 {places.length}곳
          </p>
        </div>

        {places.length > 0 && (
          <a
            href={getGoogleMapsUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white hover:bg-sky-600"
          >
            구글 지도에서 확인하기 →
          </a>
        )}

      </div>

      <div className="mt-6">
        <TravelMap places={places} />
      </div>

      {places.length > 0 && (
        <div className="mt-6 space-y-3">

          {places.map((place, index) => (
            <div
              key={index}
              className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm"
            >

              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-500 font-bold text-white">
                {index + 1}
              </span>

              <span className="font-bold text-sky-600">
                {place.time}
              </span>

              <div className="flex-1">
                <p className="font-bold">
                  {place.name}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {place.area}
                </p>
              </div>

              <a
                href={
                  "https://www.google.com/maps/search/?api=1&query=" +
                  encodeURIComponent(
                    getCoordinates(place)
                  )
                }
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-bold text-sky-500"
              >
                위치 보기 →
              </a>

            </div>
          ))}

        </div>
      )}

      <p className="mt-4 text-xs leading-relaxed text-slate-400">
        ※ 지도에 표시된 점선은 관광지 간 직선 연결이며,
        실제 이동 경로와 다를 수 있습니다.
        정확한 도보 경로 및 대중교통 정보는 구글 지도에서
        확인해 주세요.
      </p>

    </section>
  );
}
