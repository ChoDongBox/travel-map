
"use client";

import dynamic from "next/dynamic";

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

type RegionPlace = {
  name: string;
  latitude: number;
  longitude: number;
  area: string;
  slug: string;
  country: string;
  city: string;
};

type RegionMapProps = {
  places: RegionPlace[];
};

export default function RegionMap({
  places,
}: RegionMapProps) {
  return (
    <TravelMap
      places={places}
      mode="region"
    />
  );
}
