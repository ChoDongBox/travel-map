
"use client";

import { useEffect, useMemo } from "react";


import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

type MapPlace = {
  name: string;
  latitude: number;
  longitude: number;
  time?: string;
  area: string;
  slug?: string;
  country?: string;
  city?: string;
};

type TravelMapProps = {
  places: MapPlace[];
  mode?: "planner" | "region";
};

function FitMap({ places }: TravelMapProps) {
  const map = useMap();

  useEffect(() => {
    if (places.length === 0) return;

    const frame = requestAnimationFrame(() => {
      map.invalidateSize();

      if (places.length === 1) {
        map.setView(
          [places[0].latitude, places[0].longitude],
          15
        );
        return;
      }

      const bounds = L.latLngBounds(
        places.map(
          (place) =>
            [
              place.latitude,
              place.longitude,
            ] as [number, number]
        )
      );

      map.fitBounds(bounds, {
        padding: [50, 50],
        maxZoom: 15,
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [places, map]);

  return null;
}

export default function TravelMap({
  places,
  mode = "planner",
}: TravelMapProps) {

  // 유효한 좌표만 지도에 표시

  const validPlaces = useMemo(
    () =>
      places.filter(
        (place) =>
          Number.isFinite(place.latitude) &&
          Number.isFinite(place.longitude) &&
          Math.abs(place.latitude) <= 90 &&
          Math.abs(place.longitude) <= 180 &&
          !(place.latitude === 0 && place.longitude === 0)
      ),
    [places]
  );

  const positions: [number, number][] =
    validPlaces.map((place) => [
      place.latitude,
      place.longitude,
    ]);

  // 여행 플래너 번호 마커

  const createNumberIcon = (number: number) =>
    L.divIcon({
      className: "travel-map-marker",
      html: `
        <div style="
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #0ea5e9;
          color: white;
          border: 3px solid white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 15px;
          font-weight: bold;
          box-shadow: 0 2px 6px #0004;
        ">
          ${number}
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
      popupAnchor: [0, -17],
    });

  // 지역별 관광지 위치 마커

  const createRegionIcon = () =>
    L.divIcon({
      className: "travel-map-marker",
      html: `
        <div style="
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #0ea5e9;
          color: white;
          border: 3px solid white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 17px;
          box-shadow: 0 2px 6px #0004;
        ">
          📍
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
      popupAnchor: [0, -17],
    });

  // 등록된 관광지가 없는 경우

  if (validPlaces.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center text-slate-400">
        {mode === "region"
          ? "등록된 관광지 위치 정보를 준비하고 있습니다."
          : "관광지를 추가하면 지도에 표시됩니다."}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm">

      <MapContainer
        key={`${mode}-${positions
          .map((p) => p.join(","))
          .join("|")}`}
        center={positions[0]}
        zoom={13}
        scrollWheelZoom={false}
        style={{
          height: "450px",
          width: "100%",
          zIndex: 0,
        }}
      >

        {/* 지도 배경 */}

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* 지도 범위 자동 설정 */}

        <FitMap places={validPlaces} />

        {/* 관광지 마커 */}

        {validPlaces.map((place, index) => (
          <Marker
            key={`${place.slug || place.name}-${index}`}
            position={[
              place.latitude,
              place.longitude,
            ]}
            icon={
              mode === "planner"
                ? createNumberIcon(index + 1)
                : createRegionIcon()
            }
          >

            <Popup>
              <div className="min-w-[180px]">

                <strong className="text-base font-bold text-slate-800">
                  {mode === "planner" && `${index + 1}. `}
                  {place.name}
                </strong>

                <p className="mt-2 text-sm text-slate-500">
                  📍 {place.area}
                </p>

                {/* 여행 플래너 방문 시간 */}

                {mode === "planner" && place.time && (
                  <p className="text-sm">
                    방문 시간: {place.time}
                  </p>
                )}

                {/* 관광지 상세 페이지 연결 */}

                {mode === "region" && place.slug && (
  <a
    href={`/destinations/${place.country || "japan"}/${place.city || "tokyo"}/${place.slug}`}
    className="mt-3 block rounded-lg bg-sky-500 px-4 py-3 text-center text-sm font-bold !text-white hover:bg-sky-600"
  >
    자세히 보기 →
  </a>
)}

              </div>
            </Popup>

          </Marker>
        ))}

        {/* 여행 플래너에서만 이동 점선 표시 */}

        {mode === "planner" && positions.length > 1 && (
          <Polyline
            positions={positions}
            pathOptions={{
              color: "#0ea5e9",
              weight: 4,
              dashArray: "8 8",
            }}
          />
        )}

      </MapContainer>

    </div>
  );
}
