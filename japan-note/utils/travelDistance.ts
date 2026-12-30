// 이동수단 종류

export type TravelMode =
  | "walking"
  | "transit"
  | "driving";

// 이동수단별 이름

export const travelModeLabels: Record<
  TravelMode,
  string
> = {
  walking: "🚶 도보",
  transit: "🚃 대중교통",
  driving: "🚕 자동차",
};

// 두 관광지 사이의 직선거리 계산

export function getDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;

  const toRad = (value: number) =>
    (value * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const c =
    2 * Math.atan2(
      Math.sqrt(a),
      Math.sqrt(Math.max(0, 1 - a))
    );

  return R * c;
}

// 예상 도보 이동 거리

export function getWalkingDistance(
  distance: number
): number {
  return distance * 1.3;
}

// 예상 도보 이동 시간

export function getWalkingTime(
  distance: number
): number {
  return Math.ceil(
    (distance / 4.5) * 60
  );
}

// 이동수단 자동 추천

export function getRecommendedMode(
  distance: number
): TravelMode {
  if (distance <= 1.5) {
    return "walking";
  }

  return "transit";
}

// 이동수단별 예상 이동 거리

export function getTravelDistance(
  distance: number,
  mode: TravelMode
): number {
  switch (mode) {
    case "walking":
      return distance * 1.3;

    case "transit":
      return distance * 1.4;

    case "driving":
      return distance * 1.35;

    default:
      return distance;
  }
}

// 이동수단별 예상 이동 시간

export function getTravelTime(
  distance: number,
  mode: TravelMode
): number {
  if (distance <= 0) return 0;

  switch (mode) {
    case "walking":
      return Math.ceil(
        (distance / 4.5) * 60
      );

    case "transit":
      return Math.ceil(
        (distance / 25) * 60 + 15
      );

    case "driving":
      return Math.ceil(
        (distance / 25) * 60 + 5
      );

    default:
      return 0;
  }
}

// 거리 표시 형식

export function formatDistance(
    distance: number | undefined | null
  ): string {
    if (
      typeof distance !== "number" ||
      !Number.isFinite(distance)
    ) {
      return "거리 계산 중";
    }
  
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
  
    return `${distance.toFixed(1)}km`;
  }

// 이동 시간 표시 형식

export function formatTravelTime(
    minutes: number | undefined | null
  ): string {
    if (
      typeof minutes !== "number" ||
      !Number.isFinite(minutes)
    ) {
      return "시간 계산 중";
    }
  
    if (minutes < 60) {
      return `${minutes}분`;
    }
  
    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;
  
    return remaining === 0
      ? `${hours}시간`
      : `${hours}시간 ${remaining}분`;
  }

// 구글 지도 이동 경로 링크

export function getGoogleDirections(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  mode: TravelMode = "walking"
): string {
  return (
    `https://www.google.com/maps/dir/?api=1` +
    `&origin=${lat1},${lon1}` +
    `&destination=${lat2},${lon2}` +
    `&travelmode=${mode}`
  );
}