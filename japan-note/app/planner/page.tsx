"use client";

import { useEffect, useState, Fragment, type ReactNode } from "react";
import Link from "next/link";
import DatePicker, { registerLocale } from "react-datepicker";
import { ko } from "date-fns/locale";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";

import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";
import { attractions } from "../../data/attractions";
import PlannerMap from "../../components/PlannerMap";
import {
  getDistance,
  getWalkingDistance,
  getWalkingTime,
  getRecommendedMode,
  getTravelDistance,
  getTravelTime,
  formatDistance,
  formatTravelTime,
  getGoogleDirections,
  travelModeLabels,
  type TravelMode,
} from "../../utils/travelDistance";

registerLocale("ko", ko);
const mealTypeLabels = {
  breakfast: "🌅 아침 식사",
  lunch: "☀️ 점심 식사",
  dinner: "🌙 저녁 식사",
};

type ScheduleItem = {
  id: string;
  placeId: string;
  time: string;
  stayMinutes?: number;
  isLocked?: boolean;

  type?: "attraction" | "meal" | "hotel";

hotelId?: string;
hotelName?: string;
hotelAction?: "checkin" | "checkout";

  mealType?: "breakfast" | "lunch" | "dinner";

  restaurantName?: string;
  address?: string;
  estimatedCost?: number;
  memo?: string;

  latitude?: number;
  longitude?: number;
};

// 숙소 정보
type Accommodation = {
  id: string;
  name: string;
  address: string;
  checkInDate: string;
  checkOutDate: string;
  checkInTime: string;
  checkOutTime: string;
  totalCost: number;
  memo: string;
  latitude?: number;
  longitude?: number;
};

type Trip = {
  scheduleOrder?: Record<string, string[]>;
  travelMinutes?: Record<string, number>;
  hotelScheduleTimes?: Record<string, string>;
  title: string;
  startDate: string;
  endDate: string;
  schedule: Record<string, ScheduleItem[]>;
  travelModes?: Record<string, TravelMode>;
  accommodations?: Accommodation[];

// 여행 경비 관리
travelCosts?: Record<string, number>;
shoppingCost?: number;
otherCost?: number;
travelers?: number;
targetBudget?: number;
exchangeRate?: number;
};

const initialTrip: Trip = {
  title: "나의 도쿄 여행",
  startDate: "",
  endDate: "",
  schedule: {},
  accommodations: [],
  hotelScheduleTimes: {},

// 여행 경비 초기값
travelCosts: {},
shoppingCost: 0,
otherCost: 0,
travelers: 1,
targetBudget: 0,
exchangeRate: 9.3,
};

const getPlaceId = (
  place: (typeof attractions)[number]
) => {
  return `${place.country}/${place.city}/${place.slug}`;
};

// 드래그 가능한 일정 카드

function SortableScheduleItem({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <article
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        position: "relative",
        zIndex: isDragging ? 10 : undefined,
        opacity: isDragging ? 0.8 : 1,
      }}
      className="flex w-full min-w-0 flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow-sm lg:gap-4 lg:p-4"    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label="드래그하여 일정 순서 변경"
        title="잡고 위아래로 이동하세요"
        className="touch-none cursor-grab rounded-lg bg-slate-100 px-3 py-2 text-xl text-slate-500 active:cursor-grabbing"
      >
        ⠿
      </button>

      {children}
    </article>
  );
}

export default function PlannerPage() {
  const [trip, setTrip] = useState<Trip>(initialTrip);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedDay, setSelectedDay] = useState(1);
  // 여행 전체 경비 탭 선택 여부
const [isBudgetTab, setIsBudgetTab] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState("");
  const [visitTime, setVisitTime] = useState("09:00");
    // 식사 일정 입력 정보

    const [mealType, setMealType] = useState<
    "breakfast" | "lunch" | "dinner"
  >("lunch");
// 숙소 입력값 관리
const [hotelName, setHotelName] = useState("");
// 숙소 입력창 접기 및 펼치기
const [isHotelFormOpen, setIsHotelFormOpen] = useState(false);

const [hotelAddress, setHotelAddress] = useState("");

const [hotelCheckInDate, setHotelCheckInDate] = useState("");
const [hotelCheckOutDate, setHotelCheckOutDate] = useState("");

const [hotelCheckInTime, setHotelCheckInTime] = useState("15:00");
const [hotelCheckOutTime, setHotelCheckOutTime] = useState("11:00");

const [hotelCost, setHotelCost] = useState("");
const [hotelMemo, setHotelMemo] = useState("");

// 수정 중인 숙소 ID
const [editingHotelId, setEditingHotelId] =
  useState<string | null>(null);

// 식사 일정 입력창 펼치기 및 접기
const [isMealFormOpen, setIsMealFormOpen] = useState(false);
const [geocodedPlaces, setGeocodedPlaces] = useState<
  Record<
    string,
    {
      latitude: number;
      longitude: number;
      address: string;
      name: string;
    }
  >
>({});
  const [restaurantName, setRestaurantName] =
    useState("");

  const [mealTime, setMealTime] =
    useState("12:00");

  const [mealStayMinutes, setMealStayMinutes] =
    useState(60);

  const [mealCost, setMealCost] =
    useState("");

  const [mealAddress, setMealAddress] =
    useState("");

  const [mealMemo, setMealMemo] =
    useState("");
  // 식사 일정 수정 상태

  const [editingMealId, setEditingMealId] =
    useState<string | null>(null);

// 이동 시간 수정 상태
const [editingTravelId, setEditingTravelId] =
  useState<string | null>(null);
  const [optimizationMode, setOptimizationMode] =
  useState<"distance" | "time">("distance");
  const [pendingRecalculate, setPendingRecalculate] =
  useState(false);
// DAY별 동선 최적화 결과 저장

const [optimizationResults, setOptimizationResults] = useState<
  Record<
    string,
    {
      beforeDistance: number;
      afterDistance: number;
      beforeMinutes: number;
      afterMinutes: number;
      reduction: number;
      beforeOrder: ScheduleItem[];
      afterOrder: ScheduleItem[];
    }
  >
>({});

const [editingTravelMinutes, setEditingTravelMinutes] =
  useState("");

  const [editingMeal, setEditingMeal] =
    useState<ScheduleItem | null>(null);

  const [loaded, setLoaded] = useState(false);
  const [saveError, setSaveError] = useState(false);

  // 드래그 센서 설정

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // 저장된 데이터 불러오기

  useEffect(() => {
    try {
      const savedTrip = localStorage.getItem(
        "travel-note-trip"
      );

      const savedFavorites = localStorage.getItem(
        "travel-note-favorites"
      );

      if (savedTrip) {
        setTrip(JSON.parse(savedTrip));
      }

      if (savedFavorites) {
        const parsed = JSON.parse(savedFavorites);

        if (Array.isArray(parsed)) {
          setFavorites(parsed);
        }
      }
    } catch {
      setSaveError(true);
    }

    setLoaded(true);
  }, []);

  // 여행 일정 자동 저장

  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem(
          "travel-note-trip",
          JSON.stringify(trip)
        );

        setSaveError(false);
      } catch {
        setSaveError(true);
      }
    }
  }, [trip, loaded]);

  // 여행 일수 계산

  const dayCount =
    trip.startDate && trip.endDate
      ? Math.floor(
          (new Date(trip.endDate).getTime() -
            new Date(trip.startDate).getTime()) /
            86400000
        ) + 1
      : 0;

  const validDates =
    dayCount > 0 && dayCount <= 30;

  const days = Array.from(
    { length: validDates ? dayCount : 0 },
    (_, index) => index + 1
  );

  const favoritePlaces = attractions.filter(
    (place) => favorites.includes(getPlaceId(place))
  );

  const currentSchedule =
    trip.schedule[String(selectedDay)] || [];
 
    // 현재 선택한 DAY의 날짜 계산
const selectedDate = (() => {
  if (!trip.startDate) return "";

  const date = new Date(
    `${trip.startDate}T00:00:00`
  );

  date.setDate(
    date.getDate() + Number(selectedDay) - 1
  );

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
})();

// 선택한 DAY의 숙소 일정 생성
const hotelSchedule: ScheduleItem[] =
  (trip.accommodations || []).flatMap((hotel) => {
    const items: ScheduleItem[] = [];

    if (hotel.checkInDate === selectedDate) {
      items.push({
        id: `hotel-checkin-${hotel.id}`,
        placeId: `hotel/${hotel.id}`,
        type: "hotel",
        hotelId: hotel.id,
        hotelName: hotel.name,
        hotelAction: "checkin",
        time:
        trip.hotelScheduleTimes?.[`hotel-checkin-${hotel.id}`] ??
        hotel.checkInTime,
        stayMinutes: 30,
        address: hotel.address,
        latitude: hotel.latitude,
        longitude: hotel.longitude,
      });
    }

    if (hotel.checkOutDate === selectedDate) {
      items.push({
        id: `hotel-checkout-${hotel.id}`,
        placeId: `hotel/${hotel.id}`,
        type: "hotel",
        hotelId: hotel.id,
        hotelName: hotel.name,
        hotelAction: "checkout",
        time:
        trip.hotelScheduleTimes?.[`hotel-checkout-${hotel.id}`] ??
        hotel.checkOutTime,
        stayMinutes: 15,
        address: hotel.address,
        latitude: hotel.latitude,
        longitude: hotel.longitude,
      });
    }

    return items;
  });

  // 기존 일정과 숙소 일정 합치기
  const displaySchedule: ScheduleItem[] = [
    ...currentSchedule,
  ];
  
  [...hotelSchedule]
    .sort((a, b) => a.time.localeCompare(b.time))
    .forEach((hotel) => {
      const insertIndex = displaySchedule.findIndex(
        (item) => item.time > hotel.time
      );
  
      if (insertIndex === -1) {
        displaySchedule.push(hotel);
      } else {
        displaySchedule.splice(insertIndex, 0, hotel);
      }
    });
  
  // 저장된 일정 순서 불러오기
  const savedOrder =
    trip.scheduleOrder?.[String(selectedDay)] || [];
  
  if (savedOrder.length > 0) {
    const orderMap = new Map(
      savedOrder.map((id, index) => [id, index])
    );
  
    displaySchedule.sort((a, b) => {
      const aIndex =
        orderMap.get(a.id) ?? Number.MAX_SAFE_INTEGER;
  
      const bIndex =
        orderMap.get(b.id) ?? Number.MAX_SAFE_INTEGER;
  
      return aIndex - bIndex;
    });
  }

  // 이동수단 변경 및 자동 저장

  const changeTravelMode = (
    segmentId: string,
    mode: TravelMode
  ) => {
    setTrip((previous) => {
      const updatedMinutes = {
        ...previous.travelMinutes,
      };
  
      delete updatedMinutes[segmentId];
  
      return {
        ...previous,
  
        travelModes: {
          ...previous.travelModes,
          [segmentId]: mode,
        },
  
        travelMinutes: updatedMinutes,
      };
    });
  
    setPendingRecalculate(true);
  };

// 일정 고정 및 해제
const toggleScheduleLock = (itemId: string) => {
  setTrip((previous) => ({
    ...previous,

    schedule: {
      ...previous.schedule,

      [selectedDay]: (
        previous.schedule[selectedDay] ?? []
      ).map((item) =>
        item.id === itemId
          ? {
              ...item,
              isLocked: !item.isLocked,
            }
          : item
      ),
    },
  }));
};

  // 이동 시간 직접 입력 및 자동 저장
  const changeTravelMinutes = (
    segmentId: string,
    minutes: number
  ) => {
    setTrip((previous) => ({
      ...previous,
      travelMinutes: {
        ...previous.travelMinutes,
        [segmentId]: Math.max(
          0,
          Math.round(minutes)
        ),
      },
    }));
  
    setPendingRecalculate(true);
  };
// 수동 이동 시간 삭제 및 자동 계산 복원
const resetTravelMinutes = (segmentId: string) => {
  setTrip((previous) => {
    const updatedMinutes = {
      ...previous.travelMinutes,
    };

    delete updatedMinutes[segmentId];

    return {
      ...previous,
      travelMinutes: updatedMinutes,
    };
  });

  setEditingTravelId(null);
  setPendingRecalculate(true);
}; (segmentId: string) => {
  setTrip((previous) => {
    const updatedMinutes = {
      ...previous.travelMinutes,
    };

    delete updatedMinutes[segmentId];

    return {
      ...previous,
      travelMinutes: updatedMinutes,
    };
  });

  setEditingTravelId(null);
};

  // 관광지 간 이동 거리 및 시간 계산
  // 일정별 구글 지도 검색 위치

  // 장소명 및 주소를 위도·경도로 자동 변환
const geocodeAddress = async (
  name: string,
  address: string
) => {
  try {

    // 주소가 없는 경우 자동 좌표 검색 방지
    if (!address?.trim()) return null;
  
    const query = [name?.trim(), address.trim()]
      .filter(Boolean)
      .join(" ");
  
    if (!query.trim()) return null;

    const response = await fetch(
      "https://nominatim.openstreetmap.org/search?" +
        new URLSearchParams({
  q: query,
  format: "json",
  limit: "1",
  countrycodes: "jp",
  addressdetails: "1",
  "accept-language": "ja,en,ko",
})
    );

    if (!response.ok) return null;

    const results = await response.json();

    if (!results.length) return null;

    const latitude = Number(results[0].lat);
    const longitude = Number(results[0].lon);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude)
    ) {
      return null;
    }

    return {
      latitude,
      longitude,
    };
  } catch {
    return null;
  }
};

const getScheduleLocation = (item: ScheduleItem) => {
  if (item.type === "hotel") {
    return [
      item.hotelName,
      item.address,
    ].filter(Boolean).join(", ");
  }

  if (item.type === "meal") {
      return [
        item.restaurantName,
        item.address,
      ].filter(Boolean).join(", ");
    }

    const place = attractions.find(
      (place) => getPlaceId(place) === item.placeId
    );

    if (!place) return "";

    return `${place.latitude},${place.longitude}`;
  };

  // 주소 기반 구글 지도 길찾기

  const getScheduleDirections = (
    index: number,
    mode: TravelMode
  ) => {
    const from = displaySchedule[index];
    const to = displaySchedule[index + 1];

    if (!from || !to) return "";

    const origin = getScheduleLocation(from);
    const destination = getScheduleLocation(to);

    if (!origin || !destination) return "";

    return (
      "https://www.google.com/maps/dir/?api=1" +
      `&origin=${encodeURIComponent(origin)}` +
      `&destination=${encodeURIComponent(destination)}` +
      `&travelmode=${mode}`
    );
  };
  const geocodeTargets = JSON.stringify(
    displaySchedule
      .filter(
        (item) =>
          item.type === "meal" || item.type === "hotel"
      )
      .map((item) => ({
        id: item.id,
        address: item.address || "",
        name: item.hotelName || item.restaurantName || "",
      }))
  );
  
  useEffect(() => {
    const controller = new AbortController();
  
    const loadCoordinates = async () => {
      const targets = JSON.parse(geocodeTargets) as {
        id: string;
        address: string;
        name: string;
      }[];
  
  
      for (const item of targets) {
        // 주소가 없는 장소는 검색하지 않음
        if (!item.address?.trim()) continue;
      
        // 이미 검색한 장소는 중복 검색하지 않음
        if (geocodedPlaces[item.id]) continue;
      
        // 이전 검색 요청이 취소되었는지 확인
        if (controller.signal.aborted) return;
      
        try {
          const cleanAddress = (item.address || "")
          .replace(/〒\s*\d{3}-\d{4}/g, "")
          .replace(/\d{3}-\d{4}/g, "")
          .replace(/일본/g, "")
          .replace(/Japan/gi, "")
          .replace(/\bB\d+F\b/gi, "")
          .replace(/\s+/g, " ")
          .trim();
        
          const searchQueries = item.address?.trim()
          ? [
              `${item.name} ${item.address}`,
              item.address,
              cleanAddress,
              `${item.name} ${
                item.address.match(/東京都|大阪府|京都府|北海道|.{2,3}県/)?.[0] || ""
              } Japan`,
            ]
          : [];
          
          let data: { lat: string; lon: string }[] = [];
          
          for (const query of [...new Set(searchQueries)]) {
            if (!query?.trim()) continue;
            if (controller.signal.aborted) break;
          
            const response = await fetch(
              "https://nominatim.openstreetmap.org/search?" +
                new URLSearchParams({
                  format: "json",
                  limit: "1",
                  countrycodes: "jp",
                  addressdetails: "1",
                  q: query,
                  "accept-language": "ja,en,ko",
                }),
              { signal: controller.signal }
            );
          
            if (response.ok) {
              data = await response.json();
            
            } else {
              console.warn("좌표 검색 실패", {
                name: item.name,
                query,
                status: response.status,
              });
            }
          
            await new Promise((resolve) =>
              setTimeout(resolve, 1100)
            );
          
            if (data.length > 0) break;
          }
  
          if (data.length > 0 && !controller.signal.aborted) {
            const latitude = Number(data[0].lat);
            const longitude = Number(data[0].lon);
  
            if (
              Number.isFinite(latitude) &&
              Number.isFinite(longitude)
            ) {
              setGeocodedPlaces((previous) => {
                if (controller.signal.aborted) return previous;
              
                return {
                  ...previous,
                  [item.id]: {
                    latitude,
                    longitude,
                    address: item.address.trim(),
                    name: item.name.trim(),
                  },
                };
              });
            }
          }
        } catch {
          if (controller.signal.aborted) return;
        } finally {
          await new Promise((resolve) =>
            setTimeout(resolve, 1100)
          );
        }
  
        if (controller.signal.aborted) return;
      }
    };
  
    void loadCoordinates();
  
    return () => controller.abort();
  }, [geocodeTargets]);

  const schedulePlaces = displaySchedule.map((item) => {
    if (item.type === "meal" || item.type === "hotel") {
      const cached = geocodedPlaces[item.id];

  // 주소가 있는 경우에만 자동 검색 좌표 사용
  const validCached =
  item.address?.trim() &&
  cached?.address === item.address.trim() &&
  cached?.name ===
    (item.hotelName || item.restaurantName || "").trim()
    ? cached
    : undefined;

// 일본 국내 좌표 유효성 검증
const isValidCoordinate = (
  lat: unknown,
  lng: unknown
) => {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= 20 &&
    lat <= 46 &&
    lng >= 122 &&
    lng <= 154
  );
};

// 기존 저장 좌표 검증
const hasValidSaved = isValidCoordinate(
  item.latitude,
  item.longitude
);

// 자동 검색 좌표 검증
const hasValidCached = isValidCoordinate(
  validCached?.latitude,
  validCached?.longitude
);

// 유효한 좌표만 적용
const latitude = hasValidSaved
  ? Number(item.latitude)
  : hasValidCached
    ? Number(validCached?.latitude)
    : NaN;

const longitude = hasValidSaved
  ? Number(item.longitude)
  : hasValidCached
    ? Number(validCached?.longitude)
    : NaN;

if (!isValidCoordinate(latitude, longitude)) {
  return undefined;
}
  
      return {
        name: item.hotelName || item.restaurantName || "",
        latitude,
        longitude,
      };
    }
  
    return attractions.find(
      (place) => getPlaceId(place) === item.placeId
    );
  });

  const travelSegments = schedulePlaces
    .slice(0, -1)
    .map((from, index) => {
      const to = schedulePlaces[index + 1];

      if (!from || !to) return null;

      const segmentId =
      `${displaySchedule[index].id}-${displaySchedule[index + 1].id}`;

      const directDistance = getDistance(
        from.latitude,
        from.longitude,
        to.latitude,
        to.longitude
      );
      
      // 비정상적인 이동 거리 계산 방지
      if (
        !Number.isFinite(directDistance) ||
        directDistance < 0 ||
        directDistance > 3000
      ) {
        return null;
      }
      
      const recommendedMode =
        getRecommendedMode(directDistance);

      const mode =
        trip.travelModes?.[segmentId] ??
        recommendedMode;

      const distance = getTravelDistance(
        directDistance,
        mode
      );

      // 기본 자동 계산 시간
const autoMinutes = getTravelTime(
  distance,
  mode
);

// 수동 수정 시간이 있으면 우선 적용
const minutes =
  trip.travelMinutes?.[segmentId] ??
  autoMinutes;

      return {
        segmentId,
        mode,
        recommendedMode,
        distance,
        minutes,
        autoMinutes,
        directions: getGoogleDirections(
          from.latitude,
          from.longitude,
          to.latitude,
          to.longitude,
          mode
        ),
      };
    });
    useEffect(() => {
      if (!pendingRecalculate) return;
    
      recalculateScheduleTimes();
    }, [pendingRecalculate]);
  // 하루 총 이동 거리

// 일정 방문 시간 자동 재계산
const recalculateScheduleTimes = () => {
  if (displaySchedule.length === 0) return;

  let nextTime = timeToMinutes(
    displaySchedule[0].time
  );

  if (!Number.isFinite(nextTime)) return;

  const updatedTimes: Record<string, string> = {};

  for (let i = 0; i < displaySchedule.length; i++) {
    const item = displaySchedule[i];
  
    // 고정 일정의 예약 시간 유지
    if (item.isLocked === true) {
      const lockedTime = timeToMinutes(item.time);
  
      if (Number.isFinite(lockedTime)) {
        updatedTimes[item.id] = item.time;
        nextTime = Math.max(nextTime, lockedTime);
      } else {
        alert("고정 일정의 방문 시간을 확인해 주세요.");
        setPendingRecalculate(false);
        return;
      }
    } else {
      updatedTimes[item.id] = formatClockTime(nextTime);
    }

    if (i < displaySchedule.length - 1) {
      const nextItem = displaySchedule[i + 1];
    
      const segmentId = `${item.id}-${nextItem.id}`;
    
      const segment = travelSegments[i];
    
      const travelMinutes =
        trip.travelMinutes?.[segmentId] ??
        segment?.minutes;
    
      if (
        typeof travelMinutes !== "number" ||
        !Number.isFinite(travelMinutes) ||
        travelMinutes < 0
      ) {
        alert(
          `${i + 1}번 → ${i + 2}번 일정의 이동 시간을 입력해 주세요.`
        );
        return;
      }
    
      nextTime +=
        (item.stayMinutes ?? 60) +
        travelMinutes;
    }
  }

  if (nextTime >= 1440) {
    alert("일정이 자정을 넘어갑니다.");
    return;
  }

  setTrip((previous) => {
    const hotelScheduleTimes = {
      ...previous.hotelScheduleTimes,
    };

    displaySchedule.forEach((item) => {
      if (item.type === "hotel") {
        hotelScheduleTimes[item.id] =
          updatedTimes[item.id];
      }
    });

    return {
      ...previous,
      hotelScheduleTimes,
      schedule: {
        ...previous.schedule,
        [selectedDay]: (
          previous.schedule[selectedDay] || []
        ).map((item) => ({
          ...item,
          time: updatedTimes[item.id] ?? item.time,
        })),
      },
    };
  });

  setPendingRecalculate(false);
};

  const totalDistance = travelSegments.reduce(
    (sum, segment) =>
      sum + (segment?.distance ?? 0),
    0
  );

  // 하루 예상 교통비
const totalDayTravelCost = displaySchedule
.slice(0, -1)
.reduce((sum, item, index) => {
  const nextItem = displaySchedule[index + 1];

  const segmentId =
    `${item.id}-${nextItem.id}`;

  return (
    sum + (trip.travelCosts?.[segmentId] ?? 0)
  );
}, 0);

// 이동 구간별 교통비 저장
const updateTravelCost = (
segmentId: string,
cost: number
) => {
if (!Number.isFinite(cost) || cost < 0) return;

setTrip((previous) => ({
  ...previous,
  travelCosts: {
    ...previous.travelCosts,
    [segmentId]: cost,
  },
}));
};

  // 하루 총 이동 시간

  // 일정 사이의 실제 적용 이동 시간
const getAppliedTravelMinutes = (
  fromId: string,
  toId: string
) => {
  const segmentId = `${fromId}-${toId}`;

  const segment = travelSegments.find(
    (segment) => segment?.segmentId === segmentId
  );

  return (
    trip.travelMinutes?.[segmentId] ??
    segment?.minutes ??
    0
  );
};
// 이동 시간 설정 여부 확인
const hasTravelMinutes = (
  fromId: string,
  toId: string
) => {
  const segmentId = `${fromId}-${toId}`;

  const manualMinutes =
    trip.travelMinutes?.[segmentId];

  const segment = travelSegments.find(
    (segment) => segment?.segmentId === segmentId
  );

// 이동 시간이 미설정된 구간 확인
const hasMissingTravelTime = () => {
  return displaySchedule
    .slice(0, -1)
    .some((item, index) => {
      return !hasTravelMinutes(
        item.id,
        displaySchedule[index + 1].id
      );
    });
};

  return (
    typeof manualMinutes === "number" ||
    typeof segment?.minutes === "number"
  );
};

// 하루 총 이동 시간
const totalTravelTime = displaySchedule
  .slice(0, -1)
  .reduce((sum, item, index) => {
    return sum + getAppliedTravelMinutes(
      item.id,
      displaySchedule[index + 1].id
    );
  }, 0);
    // 방문 시간을 분 단위로 변환

    const timeToMinutes = (time: string) => {
      if (!time) return NaN;
  
      const [hours, minutes] = time
        .split(":")
        .map(Number);
  
      return hours * 60 + minutes;
    };
    // 분 단위 시간을 시:분 형식으로 변환

    const formatClockTime = (minutes: number) => {
      if (!Number.isFinite(minutes)) {
        return "-";
      }
  
      const total = Math.floor(minutes);
      const days = Math.floor(total / 1440);
      const hours = Math.floor((total % 1440) / 60);
      const mins = total % 60;
  
      const time =
        `${String(hours).padStart(2, "0")}:` +
        `${String(mins).padStart(2, "0")}`;
  
      return days > 0
        ? `+${days}일 ${time}`
        : time;
    };

    // 방문 시간 오류 감지
  
    const timeWarnings = displaySchedule.map(
      (item, index) => {
        if (index === 0) return null;
    
        const previous = displaySchedule[index - 1];
    
        const previousTime =
          timeToMinutes(previous.time);
    
        const currentTime =
          timeToMinutes(item.time);
    
        const segmentId =
          `${previous.id}-${item.id}`;
    
        const travelTime =
          trip.travelMinutes?.[segmentId] ??
          travelSegments[index - 1]?.minutes;
    
        if (
          !Number.isFinite(previousTime) ||
          !Number.isFinite(currentTime)
        ) {
          return "방문 시간을 입력해 주세요.";
        }
    
           
        if (
          typeof travelTime !== "number" ||
          !Number.isFinite(travelTime) ||
          travelTime < 0
        ) {
          return "이전 일정에서의 이동 시간을 입력해 주세요.";
        }
    
        const stayMinutes =
          previous.stayMinutes ?? 60;
    
        const requiredTime =
          stayMinutes + travelTime;
    
        const availableTime =
          currentTime - previousTime;
    
        const shortage =
          requiredTime - availableTime;
    
          if (shortage > 0) {
            const expectedArrival =
              previousTime + stayMinutes + travelTime;
          
            return (
              `일정 시간 충돌 | ` +
              `설정 시간: ${formatClockTime(currentTime)} | ` +
              `예상 도착: ${formatClockTime(expectedArrival)} | ` +
 `초과 시간: ${formatTravelTime(shortage)}`
  );
}

return null;
}
);

   // 하루 총 관람 시간
// 하루 일정 간 여유 시간 및 부족 시간 계산
const dailyTimeAnalysis = displaySchedule.reduce(
  (result, item, index) => {
    const nextItem = displaySchedule[index + 1];

    if (!nextItem) return result;

    const segment = travelSegments[index];

    const segmentId = `${item.id}-${nextItem.id}`;

    const travelMinutes =
      segment?.minutes ??
      trip.travelMinutes?.[segmentId];

    if (
      typeof travelMinutes !== "number" ||
      !Number.isFinite(travelMinutes) ||
      travelMinutes < 0
    ) {
      return result;
    }

    const stayMinutes =
      item.stayMinutes ??
      (item.type === "hotel"
        ? item.hotelAction === "checkout"
          ? 15
          : 30
        : 60);

    const arrivalMinutes =
      timeToMinutes(item.time) +
      stayMinutes +
      travelMinutes;

    const spareMinutes =
      timeToMinutes(nextItem.time) - arrivalMinutes;

    if (!Number.isFinite(spareMinutes)) {
      return result;
    }

    if (spareMinutes > 0) {
      result.spare += spareMinutes;
    } else if (spareMinutes < 0) {
      result.shortage += Math.abs(spareMinutes);
    }

    return result;
  },
  { spare: 0, shortage: 0 }
);

const totalSpareTime = dailyTimeAnalysis.spare;
const totalShortageTime = dailyTimeAnalysis.shortage;

     // 하루 식사 일정 통계

  const mealSchedules = currentSchedule.filter(
    (item) => item.type === "meal"
  );

  const totalMealCount = mealSchedules.length;
  // 실제 관광지 방문 횟수

  const totalAttractionCount = currentSchedule.filter(
    (item) =>
      !item.type || item.type === "attraction"
  ).length;

  // 실제 관광지 관람 시간

  const totalAttractionTime = currentSchedule
    .filter(
      (item) =>
        !item.type || item.type === "attraction"
    )
    .reduce(
      (sum, item) =>
        sum + (item.stayMinutes ?? 60),
      0
    );
  const totalMealTime = mealSchedules.reduce(
    (sum, item) =>
      sum + (item.stayMinutes ?? 60),
    0
  );
// 하루 숙소 일정 통계
const totalHotelCount = hotelSchedule.length;

const totalHotelTime = hotelSchedule.reduce(
  (sum, item) => sum + (item.stayMinutes ?? 0),
  0
);

  const totalMealCost = mealSchedules.reduce(
    (sum, item) =>
      sum + (item.estimatedCost ?? 0),
    0
  );


// 여행 전체 일정
const allTripSchedules = Object.values(
  trip.schedule ?? {}
).flat();

// 여행 전체 식사 일정
const allTripMeals = allTripSchedules.filter(
  (item) => item.type === "meal"
);

// 여행 전체 식사 횟수
const tripMealCount = allTripMeals.length;

// 여행 전체 예상 식비
const tripMealCost = allTripMeals.reduce(
  (sum, item) => sum + (item.estimatedCost ?? 0),
  0
);

  const totalStayTime = displaySchedule.reduce(
    (sum, item) =>
      sum + (item.stayMinutes ?? 60),
    0
  );  

  // 여행 전체 관광지 일정
const allTripAttractions = allTripSchedules.filter(
  (item) =>
    !item.type || item.type === "attraction"
);

// 여행 전체 관광지 방문 횟수
const tripAttractionCount = allTripAttractions.length;

// 여행 전체 관광지 입장료
const tripAttractionCost = allTripAttractions.reduce(
  (sum, item) => sum + (item.estimatedCost ?? 0),
  0
);

// 여행 전체 숙박비
const tripHotelCost = (trip.accommodations ?? [])
  .reduce(
    (sum, hotel) => sum + (hotel.totalCost ?? 0),
    0
  );

// 여행 전체 쇼핑비
const tripShoppingCost = trip.shoppingCost ?? 0;

// 여행 전체 기타 경비
const tripOtherCost = trip.otherCost ?? 0;

// 여행 전체 교통비
const tripTransportCost = days.reduce(
  (total, day) => {
    const items = getPrintSchedule(day);

    const dayCost = items
      .slice(0, -1)
      .reduce((sum, item, index) => {
        const nextItem = items[index + 1];

        const segmentId =
          `${item.id}-${nextItem.id}`;

        return sum +
          (trip.travelCosts?.[segmentId] ?? 0);
      }, 0);

    return total + dayCost;
  },
  0
);

// 여행 전체 예상 경비
const tripEstimatedCost =
  tripAttractionCost +
  tripMealCost +
  tripTransportCost +
  tripHotelCost +
  tripShoppingCost +
  tripOtherCost;

  // 여행 인원
const travelerCount = Math.max(
  1,
  trip.travelers ?? 1
);

// 1인당 예상 여행 경비
const costPerPerson =
  tripEstimatedCost / travelerCount;



// 엔화 → 원화 환산
const exchangeRate = trip.exchangeRate ?? 9.3;

const convertToKRW = (yen: number) => {
  return Math.round(yen * exchangeRate);
};

// 목표 여행 예산 (원화)
const targetBudget = trip.targetBudget ?? 0;

// 전체 예상 경비 (원화)
const budgetSpentKRW = convertToKRW(tripEstimatedCost);

// 잔여 예산
const remainingBudget =
  targetBudget - budgetSpentKRW;

// 예산 사용률
const budgetUsageRate =
  targetBudget > 0
    ? (budgetSpentKRW / targetBudget) * 100
    : 0;


 
// 하루 관광지 입장료
const dayAttractionCost = displaySchedule
  .filter(
    (item) =>
      !item.type || item.type === "attraction"
  )
  .reduce(
    (sum, item) => sum + (item.estimatedCost ?? 0),
    0
  );

// 하루 교통비
const dayTransportCost = displaySchedule
  .slice(0, -1)
  .reduce((sum, item, index) => {
    const nextItem = displaySchedule[index + 1];
    const segmentId = `${item.id}-${nextItem.id}`;

    return sum + (trip.travelCosts?.[segmentId] ?? 0);
  }, 0);

// 하루 숙박비 (체크인 날짜 기준)
const dayHotelCost = (trip.accommodations ?? [])
  .filter((hotel) => hotel.checkInDate === selectedDate)
  .reduce(
    (sum, hotel) => sum + (hotel.totalCost ?? 0),
    0
  );

// 하루 총 예상 경비
const dayEstimatedCost =
  totalMealCost +
  dayAttractionCost +
  dayTransportCost +
  dayHotelCost;

  // 하루 여행 시작 및 종료 시간

  const firstItem = displaySchedule[0];

const lastItem =
  displaySchedule[displaySchedule.length - 1];

// 하루 여행 시작 시간
const dayStartTime = displaySchedule.length > 0
  ? Math.min(
      ...displaySchedule.map(
        (item) => timeToMinutes(item.time)
      )
    )
  : 0;

// 하루 여행 종료 예정 시간
const dayEndTime = displaySchedule.length > 0
  ? Math.max(
      ...displaySchedule.map(
        (item) =>
          timeToMinutes(item.time) +
          (item.stayMinutes ?? 60)
      )
    )
  : 0;

  // 하루 전체 일정 소요 시간

  const totalDayTime = Math.max(
    0,
    dayEndTime - dayStartTime
  );

  // 하루 여유 시간

  const freeTime = Math.max(
    0,
    totalDayTime -
      totalAttractionTime -
      totalMealTime -
      totalHotelTime -
      totalTravelTime
  );

  const hasTimeWarnings = timeWarnings.some(
    (warning) => warning !== null
  );

  // 하루 일정 시간 자동 배치

  const hasMissingTravelTime = () => {
    return displaySchedule
      .slice(0, -1)
      .some((item, index) => {
        const nextItem = displaySchedule[index + 1];
  
        return !hasTravelMinutes(item.id, nextItem.id);
      });
  };
  

  // 이동 동선 최적화
  const optimizeRoute = () => {
    if (displaySchedule.length < 3) {
      alert("최적화할 일정이 부족합니다.");
      return;
    }

    const items = [...displaySchedule];

    const placeMap = new Map(
      displaySchedule.map((item, index) => [
        item.id,
        schedulePlaces[index],
      ])
    );

    // 좌표가 없는 일정 확인
    const missingPlaces = items.filter(
      (item) => !placeMap.get(item.id)
    );

    if (missingPlaces.length > 0) {
      const names = missingPlaces.map(
        (item) =>
          item.hotelName ||
          item.restaurantName ||
          item.placeId ||
          item.id
      );

      alert(
        "다음 장소의 좌표가 확인되지 않았습니다.\n\n" +
          names.join("\n")
      );

      return;
    }

    // 두 장소 사이의 직선거리
    const distanceBetween = (
      a: ScheduleItem,
      b: ScheduleItem
    ) => {
      const from = placeMap.get(a.id);
      const to = placeMap.get(b.id);

      if (!from || !to) return Infinity;

      return getDistance(
        from.latitude,
        from.longitude,
        to.latitude,
        to.longitude
      );
    };

    // 구간별 이동 정보 계산
    const getSegmentInfo = (
      a: ScheduleItem,
      b: ScheduleItem
    ) => {
      const segmentId = `${a.id}-${b.id}`;

      const directDistance = distanceBetween(a, b);

      const mode =
        trip.travelModes?.[segmentId] ??
        getRecommendedMode(directDistance);

      const distance = getTravelDistance(
        directDistance,
        mode
      );

      const minutes =
        trip.travelMinutes?.[segmentId] ??
        getTravelTime(distance, mode);

      return { distance, minutes };
    };

    // 전체 이동 거리 계산
    const calculateDistance = (
      route: ScheduleItem[]
    ) => {
      return route.slice(0, -1).reduce(
        (sum, item, index) =>
          sum +
          getSegmentInfo(
            item,
            route[index + 1]
          ).distance,
        0
      );
    };

    // 전체 이동 시간 계산
    const calculateRouteMinutes = (
      route: ScheduleItem[]
    ) => {
      return route.slice(0, -1).reduce(
        (sum, item, index) =>
          sum +
          getSegmentInfo(
            item,
            route[index + 1]
          ).minutes,
        0
      );
    };

    // 일정별 체류 시간
    const getStayMinutes = (
      item: ScheduleItem
    ) => {
      return (
        item.stayMinutes ??
        (item.type === "hotel"
          ? item.hotelAction === "checkout"
            ? 15
            : 30
          : 60)
      );
    };

    // 고정 일정 시간 충돌 계산
    const evaluateRoute = (
      route: ScheduleItem[]
    ) => {
      let currentTime = timeToMinutes(
        route[0].time
      );

      if (!Number.isFinite(currentTime)) {
        currentTime = 9 * 60;
      }

      let conflictCount = 0;
      let shortageMinutes = 0;

      for (let i = 0; i < route.length; i++) {
        const item = route[i];
        const nextItem = route[i + 1];

        const scheduledTime = timeToMinutes(
          item.time
        );

        if (item.isLocked === true) {
          if (!Number.isFinite(scheduledTime)) {
            return {
              conflictCount: Infinity,
              shortageMinutes: Infinity,
              distance: Infinity,
              minutes: Infinity,
            };
          }

          if (currentTime > scheduledTime) {
            conflictCount += 1;

            shortageMinutes +=
              currentTime - scheduledTime;
          }

          currentTime = Math.max(
            currentTime,
            scheduledTime
          );
        } else if (
          item.type === "hotel" &&
          Number.isFinite(scheduledTime)
        ) {
          currentTime = Math.max(
            currentTime,
            scheduledTime
          );
        }

        currentTime += getStayMinutes(item);

        if (nextItem) {
          currentTime += getSegmentInfo(
            item,
            nextItem
          ).minutes;
        }

        if (!Number.isFinite(currentTime)) {
          return {
            conflictCount: Infinity,
            shortageMinutes: Infinity,
            distance: Infinity,
            minutes: Infinity,
          };
        }
      }

      // 자정을 넘어가는 일정 확인
      if (currentTime >= 1440) {
        conflictCount += 1;
        shortageMinutes += currentTime - 1439;
      }

      return {
        conflictCount,
        shortageMinutes,
        distance: calculateDistance(route),
        minutes: calculateRouteMinutes(route),
      };
    };

    // 최적화 우선순위 비교
    const isBetterRoute = (
      candidate: ReturnType<typeof evaluateRoute>,
      current: ReturnType<typeof evaluateRoute>
    ) => {
      // 1순위: 시간 충돌 횟수 감소
      if (
        candidate.conflictCount !==
        current.conflictCount
      ) {
        return (
          candidate.conflictCount <
          current.conflictCount
        );
      }

      // 2순위: 부족 시간 감소
      if (
        candidate.shortageMinutes !==
        current.shortageMinutes
      ) {
        return (
          candidate.shortageMinutes <
          current.shortageMinutes
        );
      }

      // 3순위: 거리 또는 시간 개선
      return optimizationMode === "distance"
        ? candidate.distance <
            current.distance - 0.000001
        : candidate.minutes < current.minutes;
    };

    const beforeResult = evaluateRoute(items);

    if (!Number.isFinite(beforeResult.distance)) {
      alert("일정 정보를 확인해 주세요.");
      return;
    }

    let optimized = [...items];
    let bestResult = beforeResult;

    // 이동 가능한 일정 위치 확인
    // 첫 일정, 숙소, 고정 일정 제외
    const movableIndexes = items
    .map((item, index) =>
      index !== 0 &&
      item.type !== "hotel"
        ? index
        : -1
    )
    .filter((index) => index !== -1);

    let improved = true;
    let iteration = 0;

    // 반복 횟수 제한으로 과도한 연산 방지
    while (improved && iteration < 200) {
      improved = false;
      iteration += 1;

      for (
        let i = 0;
        i < movableIndexes.length;
        i++
      ) {
        for (
          let j = 0;
          j < movableIndexes.length;
          j++
        ) {
          if (i === j) continue;

          const movableItems =
            movableIndexes.map(
              (index) => optimized[index]
            );

          const [movedItem] =
            movableItems.splice(i, 1);

          movableItems.splice(j, 0, movedItem);

          const candidate = [...optimized];

          movableIndexes.forEach(
            (index, position) => {
              candidate[index] =
                movableItems[position];
            }
          );

          const candidateResult =
            evaluateRoute(candidate);

          if (
            isBetterRoute(
              candidateResult,
              bestResult
            )
          ) {
            optimized = candidate;
            bestResult = candidateResult;
            improved = true;
          }
        }
      }
    }

    const beforeDistance =
      beforeResult.distance;

    const afterDistance =
      bestResult.distance;

    const beforeMinutes =
      beforeResult.minutes;

    const afterMinutes =
      bestResult.minutes;

    const isImproved = isBetterRoute(
      bestResult,
      beforeResult
    );

    if (!isImproved) {
      alert(
        "현재 조건에서 더 개선된 일정을 찾지 못했습니다.\n\n" +
          "고정 일정, 체류 시간 또는 이동 시간을 확인해 주세요."
      );

      return;
    }

    const reduction =
      beforeDistance > 0
        ? ((beforeDistance - afterDistance) /
            beforeDistance) *
          100
        : 0;

    // 최적화 결과 확인
    const confirmed = window.confirm(
      "이동 동선 최적화 결과\n\n" +
        `최적화 기준: ${
          optimizationMode === "distance"
            ? "시간 충돌 해결 후 최단 거리"
            : "시간 충돌 해결 후 최단 시간"
        }\n\n` +
        "[일정 시간 충돌]\n" +
        `기존 충돌: ${beforeResult.conflictCount}건\n` +
        `개선 충돌: ${bestResult.conflictCount}건\n` +
        `기존 부족 시간: ${formatTravelTime(
          beforeResult.shortageMinutes
        )}\n` +
        `개선 부족 시간: ${formatTravelTime(
          bestResult.shortageMinutes
        )}\n\n` +
        "[이동 거리 및 시간]\n" +
        `기존 거리: ${beforeDistance.toFixed(1)}km\n` +
        `개선 거리: ${afterDistance.toFixed(1)}km\n` +
        `기존 시간: ${formatTravelTime(
          beforeMinutes
        )}\n` +
        `개선 시간: ${formatTravelTime(
          afterMinutes
        )}\n\n` +
        "방문 순서를 변경하시겠습니까?"
    );

    if (!confirmed) return;

    // 최적화 전후 결과 저장
    setOptimizationResults((previous) => ({
      ...previous,
      [String(selectedDay)]: {
        beforeDistance,
        afterDistance,
        beforeMinutes,
        afterMinutes,
        reduction,
        beforeOrder: items.map(
          (item) => ({ ...item })
        ),
        afterOrder: optimized.map(
          (item) => ({ ...item })
        ),
      },
    }));

    // 최적화된 일정 저장
    setTrip((previous) => ({
      ...previous,

      scheduleOrder: {
        ...previous.scheduleOrder,
        [String(selectedDay)]: optimized.map(
          (item) => item.id
        ),
      },

      schedule: {
        ...previous.schedule,
        [selectedDay]: optimized.filter(
          (item) => item.type !== "hotel"
        ),
      },
    }));

    setPendingRecalculate(true);
  };


// 최적화 이전 일정으로 되돌리기
const restoreOriginalRoute = () => {
  const dayKey = String(selectedDay);
  const result = optimizationResults[dayKey];

  if (!result?.beforeOrder) return;

  const confirmed = window.confirm(
    "최적화 이전 방문 순서와 시간으로 되돌리시겠습니까?"
  );

  if (!confirmed) return;

  const originalOrder = result.beforeOrder;

  const currentItems = new Map(
    displaySchedule.map((item) => [item.id, item])
  );

  if (
    originalOrder.length !== displaySchedule.length ||
    originalOrder.some(
      (item) => !currentItems.has(item.id)
    )
  ) {
    alert(
      "일정이 추가 또는 삭제되어 복원할 수 없습니다."
    );
    return;
  }

  // 방문 순서 및 방문 시간 복원
  const restored = originalOrder.map((item) => {
    const current = currentItems.get(item.id)!;

    return {
      ...current,
      time: current.isLocked === true
        ? current.time
        : item.time,
    };
  });

  setTrip((previous) => ({
    ...previous,

    scheduleOrder: {
      ...previous.scheduleOrder,
      [dayKey]: restored.map((item) => item.id),
    },

    hotelScheduleTimes: {
      ...previous.hotelScheduleTimes,
      ...Object.fromEntries(
        restored
          .filter((item) => item.type === "hotel")
          .map((item) => [item.id, item.time])
      ),
    },

    schedule: {
      ...previous.schedule,
      [selectedDay]: restored.filter(
        (item) => item.type !== "hotel"
      ),
    },
  }));

  setOptimizationResults((previous) => {
    const updated = { ...previous };
    delete updated[dayKey];
    return updated;
  });

  // 복원 직후 자동 재계산 방지
  setPendingRecalculate(false);

  alert(
    "최적화 이전 방문 순서와 시간이 복원되었습니다."
  );
};

  const autoArrangeSchedule = () => {
  if (displaySchedule.length < 2) return;

  if (hasMissingTravelTime()) {
    alert(
      "이동 시간이 미설정된 구간이 있습니다. 이동 시간을 먼저 입력해 주세요."
    );
    return;
  }
  
    let nextTime = timeToMinutes(
      displaySchedule[0].time
    );
  
    if (!Number.isFinite(nextTime)) {
      nextTime = 9 * 60;
    }
  
    const arrangedSchedule: ScheduleItem[] = [];

    for (let index = 0; index < displaySchedule.length; index++) {
      const item = displaySchedule[index];
      const nextItem = displaySchedule[index + 1];
  
// 고정 일정 시간 유지
if (item.isLocked === true) {
  const lockedTime = timeToMinutes(item.time);

  if (!Number.isFinite(lockedTime)) {
    alert("고정 일정의 방문 시간을 확인해 주세요.");
    return;
  }

  if (nextTime > lockedTime) {
    const placeName =
      item.hotelName ||
      item.restaurantName ||
      schedulePlaces[index]?.name ||
      "고정 일정";
  
    const delayedMinutes = nextTime - lockedTime;
  
    alert(
      `⚠️ 고정 일정 시간 충돌\n\n` +
      `장소: ${placeName}\n` +
      `예약 시간: ${formatClockTime(lockedTime)}\n` +
      `예상 도착 시간: ${formatClockTime(nextTime)}\n` +
      `초과 시간: ${formatTravelTime(delayedMinutes)}\n\n` +
      `이전 일정의 관람 시간, 이동 시간 또는 방문 순서를 조정해 주세요.`
    );
  
    return;
  }

  nextTime = lockedTime;
}

// 숙소 일정 처리
else if (item.type === "hotel") {
  const hotelTime = timeToMinutes(item.time);

  if (Number.isFinite(hotelTime)) {
    nextTime = Math.max(nextTime, hotelTime);
  }
}
  
const hours = Math.floor(nextTime / 60);
const minutes = nextTime % 60;

const time =
  item.isLocked === true
    ? item.time
    : `${String(hours).padStart(2, "0")}:` +
      `${String(minutes).padStart(2, "0")}`;

arrangedSchedule.push({
  ...item,
  time,
});
  
const stayMinutes =
  item.stayMinutes ??
  (item.type === "hotel"
    ? item.hotelAction === "checkout"
      ? 15
      : 30
    : 60);
  
        const segmentId = nextItem
        ? `${item.id}-${nextItem.id}`
        : "";
      
      const travelMinutes = nextItem
        ? (
            trip.travelMinutes?.[segmentId] ??
            travelSegments[index]?.minutes
          )
        : 0;
      
      if (
        typeof travelMinutes !== "number" ||
        !Number.isFinite(travelMinutes) ||
        travelMinutes < 0
      ) {
        alert(
          `${index + 1}번 → ${index + 2}번 일정의 이동 시간을 입력해 주세요.`
        );
        return;
      }
  
      nextTime += stayMinutes + travelMinutes;
    }
  
    const updatedSchedule = currentSchedule.map((item) => {
      if (item.type === "hotel") return item;
  
      return (
        arrangedSchedule.find(
          (arranged) => arranged.id === item.id
        ) ?? item
      );
    });

    const exceedsDay = updatedSchedule.some(
      (item) => timeToMinutes(item.time) >= 1440
    );

    if (exceedsDay || nextTime > 1440) {
      alert(
        "일정이 자정을 넘어갑니다. 관람 시간이나 관광지 수를 조정해 주세요."
      );
      return;
    }

    const confirmed = window.confirm(
      "현재 방문 시간을 관람 및 이동 시간에 맞춰 자동으로 변경하시겠습니까?"
    );

    if (!confirmed) return;

    setTrip((previous) => ({
      ...previous,
    
      hotelScheduleTimes: {
        ...previous.hotelScheduleTimes,
        ...Object.fromEntries(
          arrangedSchedule
          .filter(
            (item) => item.type === "hotel"
          )
            .map((item) => [item.id, item.time])
        ),
      },
    
      schedule: {
        ...previous.schedule,
        [selectedDay]: updatedSchedule,
      },
    }));

    setPendingRecalculate(false);
  alert("하루 일정 시간 자동 배치가 완료되었습니다.");
};

  // 관광지 일정 추가

  const addPlace = () => {
    if (!selectedPlace || !validDates || !visitTime) {
      return;
    }

    const newItem: ScheduleItem = {
      id: crypto.randomUUID(),
      placeId: selectedPlace,
      time: visitTime,
    };

    setTrip((previous) => ({
      ...previous,
      schedule: {
        ...previous.schedule,
        [selectedDay]: [
          ...(previous.schedule[selectedDay] || []),
          newItem,
        ],
      },
    }));

    setSelectedPlace("");
  };

    // 식사 일정 추가 및 자동 저장
// 숙소 등록 및 자동 저장

// 등록된 숙소 삭제
const removeHotel = (id: string) => {
  if (!window.confirm("등록한 숙소를 삭제하시겠습니까?")) {
    return;
  }

  setTrip((previous) => ({
    ...previous,
    accommodations: (
      previous.accommodations || []
    ).filter((hotel) => hotel.id !== id),
  }));
};
// 등록된 숙소 삭제

// 등록된 숙소 정보 불러오기
const editHotel = (hotel: Accommodation) => {
  setEditingHotelId(hotel.id);

  setHotelName(hotel.name);
  setHotelAddress(hotel.address);

  setHotelCheckInDate(hotel.checkInDate);
  setHotelCheckOutDate(hotel.checkOutDate);

  setHotelCheckInTime(hotel.checkInTime);
  setHotelCheckOutTime(hotel.checkOutTime);

  setHotelCost(String(hotel.totalCost));
  setHotelMemo(hotel.memo);

  setIsHotelFormOpen(true);
};

const addHotel = () => {
  if (
    !validDates ||
    !hotelName.trim() ||
    !hotelCheckInDate ||
    !hotelCheckOutDate ||
    !hotelCheckInTime ||
    !hotelCheckOutTime
  ) {
    alert("숙소 이름과 체크인·체크아웃 일정을 입력해주세요.");
    return;
  }

  if (hotelCheckOutDate < hotelCheckInDate) {
    alert("체크아웃 날짜를 확인해주세요.");
    return;
  }

  if (
    hotelCheckInDate < trip.startDate ||
    hotelCheckOutDate > trip.endDate
  ) {
    alert("여행 기간 내에서 숙소 일정을 선택해주세요.");
    return;
  }

  const cost = Number(hotelCost);

  if (!Number.isFinite(cost) || cost < 0) {
    alert("숙소 비용을 확인해주세요.");
    return;
  }

  // 기존 숙소 정보 확인
const previousHotel = (trip.accommodations || []).find(
  (hotel) => hotel.id === editingHotelId
);

// 숙소 이름 또는 주소 변경 여부 확인
const hotelLocationChanged =
  !!previousHotel &&
  (
    previousHotel.name.trim() !== hotelName.trim() ||
    (previousHotel.address || "").trim() !== hotelAddress.trim()
  );

// 숙소 위치 변경 시 기존 검색 좌표 삭제
if (hotelLocationChanged && editingHotelId) {
  setGeocodedPlaces((previous) => {
    const next = { ...previous };

    delete next[`hotel-checkin-${editingHotelId}`];
    delete next[`hotel-checkout-${editingHotelId}`];

    return next;
  });
}

  const newHotel: Accommodation = {
    id: editingHotelId ?? crypto.randomUUID(),
    name: hotelName.trim(),
    address: hotelAddress.trim(),
    checkInDate: hotelCheckInDate,
    checkOutDate: hotelCheckOutDate,
    checkInTime: hotelCheckInTime,
    checkOutTime: hotelCheckOutTime,
    totalCost: cost,
    memo: hotelMemo.trim(),
  };

  setTrip((previous) => ({
    ...previous,
    accommodations: editingHotelId
      ? (previous.accommodations || []).map((hotel) =>
          hotel.id === editingHotelId
            ? { ...hotel, ...newHotel }
            : hotel
        )
      : [
          ...(previous.accommodations || []),
          newHotel,
        ],
  }));

  setEditingHotelId(null);
  setHotelName("");
  setHotelAddress("");
  setHotelCheckInDate("");
  setHotelCheckOutDate("");
  setHotelCheckInTime("15:00");
  setHotelCheckOutTime("11:00");
  setHotelCost("");
  setHotelMemo("");
  setIsHotelFormOpen(false);

  alert("숙소가 등록되었습니다.");
};

const addMeal = async () => {
  if (!validDates || !restaurantName.trim() || !mealTime) {
    return;
  }

      const cost = Number(mealCost);
  
      if (!Number.isFinite(cost) || cost < 0) {
        alert("예상 식비를 확인해 주세요.");
        return;
      }
  
      // 식당 위치 자동 검색
const coordinates = await geocodeAddress(
  restaurantName.trim(),
  mealAddress.trim()
);

      const id = crypto.randomUUID();
  
      const newItem: ScheduleItem = {
        id,
        placeId: `meal/${id}`,
        type: "meal",
        mealType,
        restaurantName: restaurantName.trim(),
        time: mealTime,
        stayMinutes: mealStayMinutes,
        estimatedCost: cost,
        address: mealAddress.trim(),
        memo: mealMemo.trim(),
        latitude: coordinates?.latitude,
        longitude: coordinates?.longitude,
      };
  
      setTrip((previous) => ({
        ...previous,
        schedule: {
          ...previous.schedule,
          [selectedDay]: [
            ...(previous.schedule[selectedDay] || []),
            newItem,
          ],
        },
      }));
  
      setRestaurantName("");
      setIsMealFormOpen(false);
      setMealCost("");
      setMealAddress("");
      setMealMemo("");
  
      alert("식사 일정이 추가되었습니다.");
    };
  // 식사 일정 이동 정보 카드

// 관광지, 숙소, 식당 공통 이동 경로 카드
const renderTravelCard = (displayIndex: number) => {
  const item = displaySchedule[displayIndex];
  const nextItem = displaySchedule[displayIndex + 1];
  const segment = travelSegments[displayIndex];

  if (!item || !nextItem) return null;

  // 좌표가 없는 경우 주소 기반 이동 경로 표시
  if (!segment) {
    return renderAddressTravel(displayIndex);
  }

  const arrivalMinutes =
  timeToMinutes(item.time) +
  (item.stayMinutes ??
    (item.type === "hotel"
      ? item.hotelAction === "checkout"
        ? 15
        : 30
      : 60)) +
  segment.minutes;

const nextStartMinutes =
  timeToMinutes(nextItem.time);

const spareMinutes =
  nextStartMinutes - arrivalMinutes;

  return (
<div className="ml-3 border-l-2 border-dashed border-sky-300 py-2 pl-3 sm:ml-8 sm:pl-5">

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sky-100 bg-white px-4 py-3">

        {/* 이동수단 선택 */}
        <div className="flex w-full flex-wrap gap-1 xl:w-auto xl:shrink-0">
          {(
            ["walking", "transit", "driving"] as TravelMode[]
          ).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() =>
                changeTravelMode(segment.segmentId, mode)
              }
              className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                segment.mode === mode
                  ? "bg-sky-500 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-sky-100"
              }`}
            >
              {travelModeLabels[mode]}
            </button>
          ))}
        </div>

        {/* 예상 거리 및 시간 */}
        <div className="w-full min-w-0 sm:w-auto sm:flex-1 sm:basis-36">

          <p className="text-sm font-bold text-sky-700">
            {formatDistance(segment.distance)}
            {" · 약 "}
            {formatTravelTime(segment.minutes)}
          </p>

          <p className="mt-1 text-xs text-emerald-600">
            추천:{" "}
            {travelModeLabels[segment.recommendedMode]}
          </p>

        </div>

{/* 다음 일정 도착 가능 시간 */}
<div
className={`min-w-[170px] flex-1 rounded-lg px-4 py-2 xl:flex-none ${
    spareMinutes < 0
      ? "border border-amber-200 bg-amber-50"
      : "bg-sky-50"
  }`}
>
  <p className="text-xs text-slate-500">
    다음 일정 도착 가능 시간
  </p>

  <p className="mt-1 text-sm font-bold text-sky-700">
    {Number.isFinite(arrivalMinutes)
      ? formatClockTime(arrivalMinutes)
      : "계산 불가"}
  </p>

  {Number.isFinite(spareMinutes) && (
    <p
      className={`mt-1 text-xs font-bold ${
        spareMinutes < 0
          ? "text-red-600"
          : "text-emerald-600"
      }`}
    >
      {spareMinutes > 0
        ? `🕒 여유 시간 ${formatTravelTime(spareMinutes)}`
        : spareMinutes < 0
        ? `⚠️ ${formatTravelTime(Math.abs(spareMinutes))} 부족`
        : "✓ 여유 시간 없음"}
    </p>
  )}
</div>

        {/* 이동 시간 수정 버튼 */}
        <button
          type="button"
          onClick={() => {
            setEditingTravelId(segment.segmentId);
            setEditingTravelMinutes(String(segment.minutes));
          }}
          className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-sky-600 hover:bg-sky-100"
        >
          수정
        </button>

        {/* 이동 시간 수정 화면 */}
        {editingTravelId === segment.segmentId && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 p-2">

            <input
              type="number"
              min={0}
              max={1440}
              value={editingTravelMinutes}
              onChange={(event) =>
                setEditingTravelMinutes(event.target.value)
              }
              className="w-20 rounded-lg border border-sky-200 bg-white px-2 py-1 text-sm font-bold text-sky-600"
            />

            <span className="text-xs text-slate-500">
              분
            </span>

            <button
              type="button"
              onClick={() => {
                const minutes = Number(editingTravelMinutes);

                if (
                  !editingTravelMinutes.trim() ||
                  !Number.isFinite(minutes) ||
                  minutes < 0 ||
                  minutes > 1440
                ) return;

                changeTravelMinutes(
                  segment.segmentId,
                  minutes
                );

                setEditingTravelId(null);
              }}
              className="rounded-lg bg-sky-500 px-3 py-2 text-xs font-bold text-white"
            >
              저장
            </button>

            <button
              type="button"
              onClick={() => {
                resetTravelMinutes(segment.segmentId);
                setEditingTravelId(null);
              }}
              className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-600"
            >
              자동 계산
            </button>

            <button
              type="button"
              onClick={() => setEditingTravelId(null)}
              className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600"
            >
              취소
            </button>

          </div>
        )}

{/* 교통비 및 길찾기 버튼 영역 */}
<div className="flex w-full flex-wrap items-center gap-2 border-t border-sky-100 pt-3">

  {/* 이동 구간별 예상 교통비 */}
  <div className="flex shrink-0 items-center gap-1 rounded-lg border border-sky-200 bg-white px-2 py-1">

    <span className="whitespace-nowrap text-xs font-bold text-slate-500">
      교통비 ¥
    </span>

    <input
      type="number"
      min={0}
      step={1}
      placeholder="0"
      value={trip.travelCosts?.[segment.segmentId] ?? ""}
      onChange={(event) =>
        updateTravelCost(
          segment.segmentId,
          Number(event.target.value)
        )
      }
      className="w-20 rounded-md border border-slate-200 px-2 py-1 text-xs font-bold text-sky-700"
    />

  </div>

  {/* 구글 지도 길찾기 */}
  <a
    href={segment.directions}
    target="_blank"
    rel="noopener noreferrer"
    className="shrink-0 whitespace-nowrap rounded-lg border border-sky-200 px-3 py-2 text-xs font-bold text-sky-600 hover:bg-sky-50"
  >
    🗺️ 길찾기 ↗
  </a>

</div>

      </div>

    </div>
  );
};

  const renderAddressTravel = (index: number) => {
    const from = displaySchedule[index];
    const to = displaySchedule[index + 1];
    if (!from || !to) return null;

// 자동 계산된 이동 경로가 있으면
// 주소 기반 이동 경로 중복 표시 방지
if (travelSegments[index]) return null;

    if (
      from.type !== "meal" &&
      to.type !== "meal" &&
      from.type !== "hotel" &&
      to.type !== "hotel"
    ) {
      return null;
    }
  

    const segmentId = `${from.id}-${to.id}`;

    const mode =
      trip.travelModes?.[segmentId] ?? "transit";
      const manualMinutes =
      trip.travelMinutes?.[segmentId] ?? 0;
    
    const isTravelTimeSet =
      hasTravelMinutes(from.id, to.id);

      const arrivalMinutes = isTravelTimeSet
  ? timeToMinutes(from.time) +
    (from.stayMinutes ??
      (from.type === "hotel"
        ? from.hotelAction === "checkout"
          ? 15
          : 30
        : 60)) +
    manualMinutes
  : NaN;

const nextStartMinutes =
  timeToMinutes(to.time);

const spareMinutes =
  nextStartMinutes - arrivalMinutes;

    const directions = getScheduleDirections(
      index,
      mode
    );

    return (
      <div className="ml-3 border-l-2 border-dashed border-sky-300 py-2 pl-3 sm:ml-8 sm:pl-5">
    
        <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-sky-100 bg-white p-4">
    
          {/* 이동수단 선택 */}
          <div className="flex flex-wrap items-center gap-1">
            {(
              ["walking", "transit", "driving"] as const
            ).map((travelMode) => (
              <button
                key={travelMode}
                type="button"
                onClick={() =>
                  changeTravelMode(segmentId, travelMode)
                }
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold ${
                  mode === travelMode
                    ? "bg-sky-500 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {travelMode === "walking"
                  ? "🚶 도보"
                  : travelMode === "transit"
                  ? "🚃 대중교통"
                  : "🚗 자동차"}
              </button>
            ))}
          </div>
    
          {/* 이동 시간 및 도착 가능 시간 */}
          <div className="flex flex-wrap items-center gap-3">
    
            {/* 주소 기반 이동 정보 */}
            <div className="w-full min-w-0 sm:w-auto sm:flex-1 sm:basis-36">
              <p className="text-sm font-bold text-sky-700">
                주소 기반 이동 경로
              </p>
    
              <p
                className={`mt-1 text-xs font-bold ${
                  isTravelTimeSet
                    ? "text-sky-700"
                    : "text-amber-600"
                }`}
              >
                {isTravelTimeSet
                  ? `예상 이동 시간 · ${formatTravelTime(manualMinutes)}`
                  : "⚠ 이동 시간 미설정"}
              </p>
            </div>
    
            {/* 다음 일정 도착 가능 시간 */}
            <div
              className={`min-w-0 flex-1 basis-36 rounded-lg px-4 py-2 ${
                spareMinutes < 0
                  ? "border border-amber-200 bg-amber-50"
                  : "bg-sky-50"
              }`}
            >
              <p className="text-xs text-slate-500">
                다음 일정 도착 가능 시간
              </p>
    
              <p
                className={`mt-1 text-sm font-bold ${
                  timeWarnings[index]
                    ? "text-amber-700"
                    : "text-sky-700"
                }`}
              >
                {Number.isFinite(arrivalMinutes)
                  ? formatClockTime(arrivalMinutes)
                  : "계산 불가"}
              </p>
    
              {Number.isFinite(spareMinutes) && (
                <p
                  className={`mt-1 text-xs font-bold ${
                    spareMinutes < 0
                      ? "text-red-600"
                      : "text-emerald-600"
                  }`}
                >
                  {spareMinutes > 0
                    ? `🕒 여유 시간 ${formatTravelTime(spareMinutes)}`
                    : spareMinutes < 0
                    ? `⚠ ${formatTravelTime(Math.abs(spareMinutes))} 부족`
                    : "✓ 여유 시간 없음"}
                </p>
              )}
            </div>
    
            {/* 이동 시간 수정 버튼 */}
            <button
              type="button"
              onClick={() => {
                setEditingTravelId(segmentId);
                setEditingTravelMinutes(
                  isTravelTimeSet
                    ? String(manualMinutes)
                    : ""
                );
              }}
              className="shrink-0 whitespace-nowrap rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-sky-600"
            >
              수정
            </button>
    
          </div>
    
          {/* 이동 시간 수정 화면 */}
          {editingTravelId === segmentId && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 p-2">
    
              <input
                type="number"
                min={0}
                max={1440}
                value={editingTravelMinutes}
                onChange={(event) =>
                  setEditingTravelMinutes(event.target.value)
                }
                className="w-20 rounded-lg border border-sky-200 bg-white px-2 py-1 text-sm font-bold text-sky-700"
              />
    
              <span className="text-xs text-slate-500">
                분
              </span>
    
              <button
                type="button"
                onClick={() => {
                  const minutes = Number(editingTravelMinutes);
    
                  if (
                    editingTravelMinutes.trim() === "" ||
                    !Number.isFinite(minutes) ||
                    minutes < 0 ||
                    minutes > 1440
                  ) {
                    alert("이동 시간을 확인해 주세요.");
                    return;
                  }
    
                  changeTravelMinutes(segmentId, minutes);
                  setEditingTravelId(null);
                }}
                className="rounded-lg bg-sky-500 px-3 py-2 text-xs font-bold text-white"
              >
                저장
              </button>
    
              <button
                type="button"
                onClick={() => setEditingTravelId(null)}
                className="rounded-lg bg-slate-200 px-3 py-2 text-xs font-bold text-slate-600"
              >
                취소
              </button>
    
            </div>
          )}
    
          {/* 교통비 및 길찾기 */}
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
    
            {/* 교통비 입력 */}
            <div className="flex items-center gap-1 rounded-lg border border-sky-200 bg-white px-2 py-1">
    
              <span className="whitespace-nowrap text-xs font-bold text-slate-500">
                교통비 ¥
              </span>
    
              <input
                type="number"
                min={0}
                step={1}
                placeholder="0"
                value={trip.travelCosts?.[segmentId] ?? ""}
                onChange={(event) =>
                  updateTravelCost(
                    segmentId,
                    Number(event.target.value)
                  )
                }
                className="w-20 rounded-md border border-slate-200 px-2 py-1 text-xs font-bold text-sky-700"
              />
    
            </div>
    
            {/* 구글 지도 길찾기 */}
            {directions && (
              <a
                href={directions}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 whitespace-nowrap rounded-lg border border-sky-200 bg-white px-3 py-2 text-xs font-bold text-sky-600 hover:bg-sky-50"
              >
                🗺️ 길찾기 ↗
              </a>
            )}
    
          </div>
    
        </div>
    
      </div>
    );
    };

  const startEditMeal = (item: ScheduleItem) => {
    setEditingMealId(item.id);
    setEditingMeal({ ...item });
  };

  // 식사 일정 수정 취소

  const cancelEditMeal = () => {
    setEditingMealId(null);
    setEditingMeal(null);
  };

  // 식사 일정 수정 저장

  const saveEditMeal = () => {
    if (!editingMeal || !editingMealId) return;
  
    if (!editingMeal.restaurantName?.trim()) {
      alert("식당 이름을 입력해 주세요.");
      return;
    }
  
    const cost = editingMeal.estimatedCost ?? 0;
  
    if (!Number.isFinite(cost) || cost < 0) {
      alert("예상 식비를 확인해 주세요.");
      return;
    }
  
    // 기존 식당 정보 확인
    const originalMeal = (
      trip.schedule[selectedDay] || []
    ).find((item) => item.id === editingMealId);
  
    if (!originalMeal) return;
  
    // 식당 이름 또는 주소 변경 여부
    const locationChanged =
      (originalMeal.restaurantName ?? "").trim() !==
        (editingMeal.restaurantName ?? "").trim() ||
      (originalMeal.address ?? "").trim() !==
        (editingMeal.address ?? "").trim();
  
    // 위치 변경 시 기존 자동 검색 좌표 삭제
    if (locationChanged) {
      setGeocodedPlaces((previous) => {
        const next = { ...previous };
        delete next[editingMealId];
        return next;
      });
    }
  
    setTrip((previous) => ({
      ...previous,
      schedule: {
        ...previous.schedule,
        [selectedDay]: (
          previous.schedule[selectedDay] || []
        ).map((item) =>
          item.id === editingMealId
            ? {
                ...item,
                mealType: editingMeal.mealType,
                restaurantName:
                  editingMeal.restaurantName?.trim(),
                estimatedCost: cost,
                address: editingMeal.address?.trim(),
                memo: editingMeal.memo,
  
                // 위치가 변경된 경우에만 좌표 초기화
                latitude: locationChanged
                  ? undefined
                  : item.latitude,
  
                longitude: locationChanged
                  ? undefined
                  : item.longitude,
              }
            : item
        ),
      },
    }));
  
    setEditingMealId(null);
    setEditingMeal(null);
  };

// 다른 날짜로 일정 이동

const moveScheduleToDay = (
  id: string,
  targetDay: number
) => {
  if (
    targetDay === selectedDay ||
    !days.includes(targetDay)
  ) {
    return;
  }

  setTrip((previous) => {
    const sourceItems =
      previous.schedule[selectedDay] || [];

    const movingItem = sourceItems.find(
      (item) => item.id === id
    );

    if (!movingItem) return previous;

    return {
      ...previous,
      schedule: {
        ...previous.schedule,

        [selectedDay]: sourceItems.filter(
          (item) => item.id !== id
        ),

        [targetDay]: [
          ...(previous.schedule[targetDay] || []),
          movingItem,
        ],
      },
    };
  });

  cancelEditMeal();
};
  // 일정 삭제
// 숙소 등록
const addAccommodation = () => {
  if (
    !hotelName.trim() ||
    !hotelCheckInDate ||
    !hotelCheckOutDate
  ) {
    alert("숙소 이름과 체크인·체크아웃 날짜를 입력해 주세요.");
    return;
  }

  if (hotelCheckOutDate <= hotelCheckInDate) {
    alert("체크아웃 날짜는 체크인 날짜 이후여야 합니다.");
    return;
  }

  if (
    (trip.startDate && hotelCheckInDate < trip.startDate) ||
    (trip.endDate && hotelCheckOutDate > trip.endDate)
  ) {
    alert("숙박 날짜는 여행 기간 안에서 선택해 주세요.");
    return;
  }

  const cost = Number(hotelCost || 0);

  if (!Number.isFinite(cost) || cost < 0) {
    alert("숙박 비용을 올바르게 입력해 주세요.");
    return;
  }

  const newAccommodation: Accommodation = {
    id: crypto.randomUUID(),
    name: hotelName.trim(),
    address: hotelAddress.trim(),
    checkInDate: hotelCheckInDate,
    checkOutDate: hotelCheckOutDate,
    checkInTime: hotelCheckInTime,
    checkOutTime: hotelCheckOutTime,
    totalCost: cost,
    memo: hotelMemo,
  };

  setTrip((previous) => ({
    ...previous,
    accommodations: [
      ...(previous.accommodations || []),
      newAccommodation,
    ],
  }));

  setHotelName("");
  setHotelAddress("");
  setHotelCheckInDate("");
  setHotelCheckOutDate("");
  setHotelCheckInTime("15:00");
  setHotelCheckOutTime("11:00");
  setHotelCost("");
  setHotelMemo("");
};

  const removePlace = (id: string) => {
    setTrip((previous) => ({
      ...previous,
      schedule: {
        ...previous.schedule,
        [selectedDay]: (
          previous.schedule[selectedDay] || []
        ).filter((item) => item.id !== id),
      },
    }));
  };

  // 방문 시간 변경

  const changeTime = (id: string, time: string) => {
    setTrip((previous) => ({
      ...previous,
      schedule: {
        ...previous.schedule,
        [selectedDay]: (
          previous.schedule[selectedDay] || []
        ).map((item) =>
          item.id === id ? { ...item, time } : item
        ),
      },
    }));
  };

  // 여행 전체 쇼핑비 변경
const changeShoppingCost = (cost: number) => {
  setTrip((previous) => ({
    ...previous,
    shoppingCost: Math.max(0, cost),
  }));
};

// 여행 전체 기타 경비 변경
const changeOtherCost = (cost: number) => {
  setTrip((previous) => ({
    ...previous,
    otherCost: Math.max(0, cost),
  }));
};



// PDF 출력용 구간별 이동 정보
const getPrintSegment = (
  from: ScheduleItem,
  to: ScheduleItem
) => {
  const segmentId = `${from.id}-${to.id}`;

  const getLocation = (item: ScheduleItem) => {
    if (item.type === "meal" || item.type === "hotel") {
      return {
        latitude: item.latitude,
        longitude: item.longitude,
      };
    }

    return attractions.find(
      (place) => getPlaceId(place) === item.placeId
    );
  };

  const start = getLocation(from);
  const end = getLocation(to);

  const cost = trip.travelCosts?.[segmentId];
  const savedMinutes = trip.travelMinutes?.[segmentId];
  const savedMode = trip.travelModes?.[segmentId];

  if (
    typeof start?.latitude !== "number" ||
    typeof start?.longitude !== "number" ||
    typeof end?.latitude !== "number" ||
    typeof end?.longitude !== "number" ||
    !Number.isFinite(start.latitude) ||
    !Number.isFinite(start.longitude) ||
    !Number.isFinite(end.latitude) ||
    !Number.isFinite(end.longitude)
  ) {
    return {
      mode: savedMode,
      distance: undefined,
      minutes: savedMinutes,
      cost,
    };
  }

  const directDistance = getDistance(
    start.latitude,
    start.longitude,
    end.latitude,
    end.longitude
  );
  
  // 비정상적인 이동 거리 검증
  if (
    !Number.isFinite(directDistance) ||
    directDistance < 0 ||
    directDistance > 3000
  ) {
    return {
      mode: savedMode,
      distance: undefined,
      minutes: savedMinutes,
      cost,
    };
  }
  
  const mode =
    savedMode ?? getRecommendedMode(directDistance);

  const distance = getTravelDistance(
    directDistance,
    mode
  );

  const minutes =
    savedMinutes ?? getTravelTime(distance, mode);

  return {
    mode,
    distance,
    minutes,
    cost,
  };
};


// PDF 출력용 DAY별 전체 일정 생성
function getPrintSchedule(day: number): ScheduleItem[] {
  const date = getDayDate(day);

  const items: ScheduleItem[] = [
    ...(trip.schedule[String(day)] ?? []),
  ];

  const hotelItems: ScheduleItem[] = [];

  (trip.accommodations ?? []).forEach((hotel) => {

    if (hotel.checkInDate === date) {
      hotelItems.push({
        id: `hotel-checkin-${hotel.id}`,
        placeId: `hotel/${hotel.id}`,
        type: "hotel",
        hotelId: hotel.id,
        hotelName: hotel.name,
        hotelAction: "checkin",
        time:
          trip.hotelScheduleTimes?.[
            `hotel-checkin-${hotel.id}`
          ] ?? hotel.checkInTime,
        stayMinutes: 30,
        address: hotel.address,
        latitude: hotel.latitude,
        longitude: hotel.longitude,
      });
    }

    if (hotel.checkOutDate === date) {
      hotelItems.push({
        id: `hotel-checkout-${hotel.id}`,
        placeId: `hotel/${hotel.id}`,
        type: "hotel",
        hotelId: hotel.id,
        hotelName: hotel.name,
        hotelAction: "checkout",
        time:
          trip.hotelScheduleTimes?.[
            `hotel-checkout-${hotel.id}`
          ] ?? hotel.checkOutTime,
        stayMinutes: 15,
        address: hotel.address,
        latitude: hotel.latitude,
        longitude: hotel.longitude,
      });
    }

  });

  // 기존 일정에 숙소 일정 삽입
  hotelItems
    .sort((a, b) => a.time.localeCompare(b.time))
    .forEach((hotel) => {

      if (items.some((item) => item.id === hotel.id)) {
        return;
      }

      const insertIndex = items.findIndex(
        (item) => item.time > hotel.time
      );

      if (insertIndex === -1) {
        items.push(hotel);
      } else {
        items.splice(insertIndex, 0, hotel);
      }

    });

  // 사용자가 저장한 일정 순서 반영
  const savedOrder =
    trip.scheduleOrder?.[String(day)] ?? [];

  if (savedOrder.length > 0) {

    const orderMap = new Map(
      savedOrder.map((id, index) => [id, index])
    );

    items.sort((a, b) => {
      const aIndex =
        orderMap.get(a.id) ?? Number.MAX_SAFE_INTEGER;

      const bIndex =
        orderMap.get(b.id) ?? Number.MAX_SAFE_INTEGER;

      return aIndex - bIndex;
    });

  }

  return items;
}


// PDF 출력용 장소 이름
const getPrintPlaceName = (item: ScheduleItem) => {
  if (item.type === "meal") {
    return item.restaurantName || "식사";
  }

  if (item.type === "hotel") {
    const action =
      item.hotelAction === "checkout"
        ? "체크아웃"
        : "체크인";

    return `${item.hotelName || "숙소"} (${action})`;
  }

  return (
    attractions.find(
      (place) => getPlaceId(place) === item.placeId
    )?.name || "관광지"
  );
};

// 여행 일정 PDF 저장
const printTrip = () => {
  const originalTitle = document.title;

  // PDF 파일명 설정
  const safeTitle = (trip.title?.trim() || "여행 일정")
    .replace(/[\\/:*?"<>|]/g, "_");

  document.title = `TRAVEL NOTE_${safeTitle}`;

  // 인쇄 종료 후 기존 사이트 제목 복원
  window.addEventListener(
    "afterprint",
    () => {
      document.title = originalTitle;
    },
    { once: true }
  );

  window.print();
};

// 여행 일정 JSON 파일 백업
const exportTrip = () => {
  const data = JSON.stringify(trip, null, 2);

  const blob = new Blob([data], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = `${
    (trip.title || "나의 여행").replace(/[\\/:*?"<>|]/g, "_")
  }_백업.json`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
};


// 여행 일정 JSON 파일 불러오기
const importTrip = async (file: File) => {
  try {
    const text = await file.text();
    const data = JSON.parse(text);

    if (
      !data ||
      typeof data.title !== "string" ||
      typeof data.startDate !== "string" ||
      typeof data.endDate !== "string" ||
      !data.schedule ||
      typeof data.schedule !== "object" ||
      Array.isArray(data.schedule) ||
      !Object.values(data.schedule).every(
        (items) => Array.isArray(items)
      )
    ) {
      alert("올바른 여행 백업 파일이 아닙니다.");
      return;
    }

    const confirmed = window.confirm(
      "현재 여행 일정이 교체됩니다. 불러오시겠습니까?"
    );

    if (!confirmed) return;

    setTrip({
      ...initialTrip,
      ...data,
    });

    setSelectedDay(1);
    setIsBudgetTab(false);
    setPendingRecalculate(true);

    alert("여행 일정을 불러왔습니다.");
  } catch {
    alert("파일을 불러오지 못했습니다.");
  }
};


  // 관광지 관람 시간 변경 및 저장
  const changeStayMinutes = (
    id: string,
    stayMinutes: number
  ) => {
    setTrip((previous) => ({
      ...previous,
      schedule: {
        ...previous.schedule,
        [selectedDay]: (
          previous.schedule[selectedDay] || []
        ).map((item) =>
          item.id === id
            ? { ...item, stayMinutes }
            : item
        ),
      },
    }));
    setPendingRecalculate(true);
  };

  // 관광지 입장료 변경 및 저장
const changeAttractionCost = (
  id: string,
  estimatedCost: number
) => {
  if (
    !Number.isFinite(estimatedCost) ||
    estimatedCost < 0
  ) return;

  setTrip((previous) => ({
    ...previous,
    schedule: {
      ...previous.schedule,
      [selectedDay]: (
        previous.schedule[selectedDay] || []
      ).map((item) =>
        item.id === id
          ? { ...item, estimatedCost }
          : item
      ),
    },
  }));
};

  // 화살표로 일정 순서 변경

  const movePlace = (
    index: number,
    direction: number
  ) => {
    const items = [...displaySchedule];
  
    const target = index + direction;
  
    if (
      index < 0 ||
      index >= items.length ||
      target < 0 ||
      target >= items.length
    ) {
      return;
    }
  
    const reordered = arrayMove(
      items,
      index,
      target
    );
  
    setTrip((previous) => ({
      ...previous,
  
      scheduleOrder: {
        ...previous.scheduleOrder,
        [String(selectedDay)]: reordered.map(
          (item) => item.id
        ),
      },
  
      schedule: {
        ...previous.schedule,
        [selectedDay]: reordered.filter(
          (item) => item.type !== "hotel"
        ),
      },
    }));

    setPendingRecalculate(true);
  };

  // 드래그로 일정 순서 변경

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
  
    if (!over || active.id === over.id) {
      return;
    }
  
    const oldIndex = displaySchedule.findIndex(
      (item) => item.id === active.id
    );
  
    const newIndex = displaySchedule.findIndex(
      (item) => item.id === over.id
    );
  
    if (oldIndex === -1 || newIndex === -1) {
      return;
    }
  
    const reordered = arrayMove(
      displaySchedule,
      oldIndex,
      newIndex
    );
  
    setTrip((previous) => ({
      ...previous,
  
      scheduleOrder: {
        ...previous.scheduleOrder,
        [String(selectedDay)]: reordered.map(
          (item) => item.id
        ),
      },
  
      schedule: {
        ...previous.schedule,
        [selectedDay]: reordered.filter(
          (item) => item.type !== "hotel"
        ),
      },
    }));
  
    setPendingRecalculate(true);
  };


  
  // 일차별 날짜 표시

  function getDayDate(day: number): string {
    if (!trip.startDate) return "";
  
    const date = new Date(trip.startDate);
  
    if (!Number.isFinite(date.getTime())) {
      return "";
    }
  
    date.setUTCDate(
      date.getUTCDate() + day - 1
    );
  
    return date.toISOString().slice(0, 10);
  }

   // DAY별 예상 경비 계산
   const dailyBudgetList = days.map(
    (day) => {
      const items = trip.schedule[String(day)] ?? [];
    const attractionCost = items
      .filter(
        (item) =>
          !item.type || item.type === "attraction"
      )
      .reduce(
        (sum, item) => sum + (item.estimatedCost ?? 0),
        0
      );

    const mealCost = items
      .filter((item) => item.type === "meal")
      .reduce(
        (sum, item) => sum + (item.estimatedCost ?? 0),
        0
      );

      const fullSchedule = getPrintSchedule(Number(day));

      const transportCost = fullSchedule
        .slice(0, -1)
        .reduce((sum, item, index) => {
          const nextItem = fullSchedule[index + 1];
          const segmentId = `${item.id}-${nextItem.id}`;
      
          return sum + (trip.travelCosts?.[segmentId] ?? 0);
        }, 0);

    const hotelCost = (trip.accommodations ?? [])
      .filter(
        (hotel) =>
          hotel.checkInDate === getDayDate(Number(day))
      )
      .reduce(
        (sum, hotel) => sum + (hotel.totalCost ?? 0),
        0
      );

    return {
      day: Number(day),
      attractionCost,
      mealCost,
      transportCost,
      hotelCost,
      total:
        attractionCost +
        mealCost +
        transportCost +
        hotelCost,
    };
  }
).sort((a, b) => a.day - b.day);

// DAY별 최대 경비 (그래프 표시 기준)
const maxDailyBudget = Math.max(
  1,
  ...dailyBudgetList.map((item) => item.total)
);

// Excel 파일 저장
const exportTripExcel = async () => {
  try {
    const ExcelJS = await import("exceljs");

    const workbook = new ExcelJS.Workbook();

    workbook.creator = "TRAVEL NOTE";
    workbook.created = new Date();

    // 공통 헤더 디자인

// 공통 Excel 디자인
const styleHeader = (
  sheet: import("exceljs").Worksheet
) => {
  sheet.views = [
    {
      state: "frozen",
      ySplit: 1,
      showGridLines: false,
    },
  ];

  sheet.eachRow((row, rowNumber) => {
    row.height = rowNumber === 1 ? 32 : 25;

    for (
      let col = 1;
      col <= sheet.columnCount;
      col++
    ) {
      const cell = row.getCell(col);

      cell.font = {
        name: "맑은 고딕",
        size: 10,
        ...cell.font,
      };

      cell.alignment = {
        vertical: "middle",
        wrapText: true,
      };

      cell.border = {
        top: {
          style: "thin",
          color: { argb: "FFD5E1E8" },
        },
        bottom: {
          style: "thin",
          color: { argb: "FFD5E1E8" },
        },
        left: {
          style: "thin",
          color: { argb: "FFD5E1E8" },
        },
        right: {
          style: "thin",
          color: { argb: "FFD5E1E8" },
        },
      };

      if (rowNumber === 1) {
        cell.font = {
          name: "맑은 고딕",
          size: 11,
          bold: true,
          color: { argb: "FFFFFFFF" },
        };

        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF0284C7" },
        };

        cell.alignment = {
          vertical: "middle",
          horizontal: "center",
          wrapText: true,
        };
      } else {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: {
            argb:
              rowNumber % 2 === 0
                ? "FFF0F9FF"
                : "FFFFFFFF",
          },
        };
      }
    }
  });
};


    // 1. 전체 여행 요약
    const summary = workbook.addWorksheet("전체 요약");

    summary.columns = [
      { header: "항목", width: 25 },
      { header: "내용", width: 45 },
    ];

    summary.addRows([
      ["여행 제목", trip.title],
      ["출발일", trip.startDate],
      ["종료일", trip.endDate],
      ["여행 기간", `${days.length}일`],
      ["여행 인원", travelerCount],
      ["100엔 기준 환율", exchangeRate * 100],
      ["전체 예상 경비(엔)", tripEstimatedCost],
      ["전체 예상 경비(원)", convertToKRW(tripEstimatedCost)],
      ["1인당 예상 경비(원)", Math.round(
        convertToKRW(tripEstimatedCost) / travelerCount
      )],
    ]);

    styleHeader(summary);

    // 전체 요약 금액 표시
    summary.getCell("B7").numFmt = '#,##0.0"원"';
summary.getCell("B8").numFmt = '"¥"#,##0';
summary.getCell("B9").numFmt = '"₩"#,##0';
summary.getCell("B10").numFmt = '"₩"#,##0';

// 경비 관리 시트와 자동 연동
summary.getCell("B6").value = {
  formula: "'경비 관리'!B11",
};

summary.getCell("B7").value = {
  formula: "'경비 관리'!B10",
};
summary.getCell("B8").value = {
  formula: "'경비 관리'!B8",
};

summary.getCell("B9").value = {
  formula: "'경비 관리'!C8",
};

summary.getCell("B10").value = {
  formula: "'경비 관리'!C9",
};

// 주요 경비 강조
[8, 9, 10].forEach((rowNumber) => {
  summary.getRow(rowNumber).eachCell((cell) => {
    cell.font = {
      name: "맑은 고딕",
      size: 11,
      bold: true,
      color: { argb: "FF0369A1" },
    };

    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFE0F2FE" },
    };
  });
});

    // 2. DAY별 여행 일정
    for (const day of days) {
      const sheet = workbook.addWorksheet(`DAY ${day}`);

      sheet.columns = [
        { header: "시간", width: 12 },
        { header: "구분", width: 12 },
        { header: "방문 장소", width: 35 },
        { header: "주소", width: 45 },
        { header: "체류 시간(분)", width: 16 },
        { header: "예상 경비(엔)", width: 18 },
        { header: "이동수단", width: 16 },
        { header: "이동거리(km)", width: 16 },
        { header: "이동시간(분)", width: 16 },
        { header: "교통비(엔)", width: 16 },
        { header: "메모", width: 40 },
      ];

      const items = getPrintSchedule(day);

      items.forEach((item, index) => {
        const nextItem = items[index + 1];

        const segment = nextItem
          ? getPrintSegment(item, nextItem)
          : null;

        sheet.addRow([
          item.time,
          item.type === "meal"
            ? "식사"
            : item.type === "hotel"
            ? "숙소"
            : "관광",

          getPrintPlaceName(item),
          item.address ?? "",

          item.stayMinutes ??
            (item.type === "hotel"
              ? item.hotelAction === "checkout"
                ? 15
                : 30
              : 60),

          item.type === "hotel"
            ? 0
            : item.estimatedCost ?? 0,

          segment?.mode
            ? travelModeLabels[segment.mode]
            : "",

          segment?.distance ?? "",
          segment?.minutes ?? "",
          segment?.cost ?? "",
          item.memo ?? "",
        ]);
      });

      const lastRow = sheet.rowCount;

      if (lastRow >= 2) {
        sheet.addRow([
          "",
          "",
          "합계",
          "",
          "",
          { formula: `SUM(F2:F${lastRow})` },
          "",
          "",
          "",
          { formula: `SUM(J2:J${lastRow})` },
        ]);

        sheet.lastRow!.font = { bold: true };
      }

      sheet.getColumn(6).numFmt = '#,##0';
      sheet.getColumn(8).numFmt = '0.0';
      sheet.getColumn(9).numFmt = '0';
      sheet.getColumn(10).numFmt = '#,##0';

      styleHeader(sheet);
      // DAY별 상세 경비 요약
const dayBudget = dailyBudgetList.find(
  (item) => item.day === Number(day)
);

sheet.addRow([]);

const budgetTitle = sheet.addRow([
  "DAY별 예상 경비",
]);

sheet.mergeCells(
  `A${budgetTitle.number}:F${budgetTitle.number}`
);

budgetTitle.height = 28;

budgetTitle.getCell(1).font = {
  bold: true,
  color: { argb: "FFFFFFFF" },
};

budgetTitle.getCell(1).fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FF0284C7" },
};

const budgetStartRow = sheet.rowCount + 1;
const dataEndRow = Math.max(2, lastRow);

const budgetRows = [
  [
    "관광지 입장료",
    {
      formula: `SUMIF(B2:B${dataEndRow},"관광",F2:F${dataEndRow})`,
    },
  ],
  [
    "식비",
    {
      formula: `SUMIF(B2:B${dataEndRow},"식사",F2:F${dataEndRow})`,
    },
  ],
  [
    "교통비",
    {
      formula: `SUM(J2:J${dataEndRow})`,
    },
  ],
  [
    "숙박비",
    {
      formula: `SUMIF('숙소 정보'!C:C,"${getDayDate(Number(day))}",'숙소 정보'!G:G)`,
    },
  ],
  [
    "DAY 전체 경비",
    {
      formula: `SUM(F${budgetStartRow}:F${budgetStartRow + 3})`,
    },
  ],
  [
    "원화 환산",
    {
      formula: `ROUND(F${budgetStartRow + 4}*'경비 관리'!$B$10/100,0)`,
    },
  ],
];

budgetRows.forEach(([label, amount], index) => {
  const row = sheet.addRow([
    label, "", "", "", "", amount,
  ]);

  sheet.mergeCells(`A${row.number}:E${row.number}`);

  row.height = 24;

  row.getCell(6).numFmt =
    index === 5 ? '"₩"#,##0' : '"¥"#,##0';

  row.eachCell({ includeEmpty: true }, (cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: {
        argb: index >= 4 ? "FFDBEAFE" : "FFF0F9FF",
      },
    };

    cell.font = {
      bold: index >= 4,
      color: {
        argb: index >= 4 ? "FF0369A1" : "FF334155",
      },
    };
  });
});
    }

    // 3. 숙소 정보
    const hotels = workbook.addWorksheet("숙소 정보");

    hotels.columns = [
      { header: "숙소명", width: 35 },
      { header: "주소", width: 45 },
      { header: "체크인 날짜", width: 18 },
      { header: "체크인 시간", width: 16 },
      { header: "체크아웃 날짜", width: 18 },
      { header: "체크아웃 시간", width: 16 },
      { header: "숙박비(엔)", width: 18 },
    ];

    (trip.accommodations ?? []).forEach((hotel) => {
      hotels.addRow([
        hotel.name,
        hotel.address,
        hotel.checkInDate,
        trip.hotelScheduleTimes?.[
          `hotel-checkin-${hotel.id}`
        ] ?? hotel.checkInTime,
        hotel.checkOutDate,
        trip.hotelScheduleTimes?.[
          `hotel-checkout-${hotel.id}`
        ] ?? hotel.checkOutTime,
        hotel.totalCost ?? 0,
      ]);
    });

    hotels.getColumn(7).numFmt = '#,##0';

    styleHeader(hotels);

    // 4. 전체 경비 관리
    const budget = workbook.addWorksheet("경비 관리");

    budget.columns = [
      { header: "경비 항목", width: 25 },
      { header: "엔화(¥)", width: 20 },
      { header: "원화(₩)", width: 20 },
    ];

// 전체 DAY 시트의 경비 자동 합산
const sumDayExpenses = (label: string) => {
  const formulas = days.map(
    (day) =>
      `SUMIF('DAY ${day}'!A:A,"${label}",'DAY ${day}'!F:F)`
  );

  return formulas.length > 0
    ? formulas.join("+")
    : "0";
};

const expenses = [
  [
    "관광지 입장료",
    { formula: sumDayExpenses("관광지 입장료") },
  ],
  [
    "식비",
    { formula: sumDayExpenses("식비") },
  ],
  [
    "교통비",
    { formula: sumDayExpenses("교통비") },
  ],
  [
    "숙박비",
    { formula: "SUM('숙소 정보'!G:G)" },
  ],
  ["쇼핑비", tripShoppingCost],
  ["기타 경비", tripOtherCost],
] as const;

    expenses.forEach(([name, cost], index) => {
      budget.addRow([
        name,
        cost,
        {
          formula: `ROUND(B${index + 2}*$B$10/100,0)`,
        },
      ]);
    });

    budget.addRow([
      "전체 합계",
      { formula: "SUM(B2:B7)" },
      { formula: "ROUND(B8*$B$10/100,0)" },
    ]);

    budget.addRow([
      "1인당 예상 경비",
      { formula: "B8/$B$11" },
      { formula: "ROUND(C8/$B$11,0)" },
    ]);

    budget.addRow(["100엔 기준 환율", exchangeRate * 100]);
        budget.addRow(["여행 인원", travelerCount]);

    budget.getColumn(2).numFmt = '#,##0';
    budget.getColumn(3).numFmt = '#,##0';
    budget.getCell("B10").numFmt = '#,##0.0"원"';

    budget.getRow(8).font = { bold: true };
    budget.getRow(9).font = { bold: true };

    styleHeader(budget);

    // 5. Excel 파일 다운로드
    const buffer = await workbook.xlsx.writeBuffer();

    const blob = new Blob(
      [new Uint8Array(buffer)],
      {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    const fileName = (trip.title || "여행 일정")
      .replace(/[\\/:*?"<>|]/g, "_");

    link.href = url;
    link.download = `${fileName}.xlsx`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

  } catch (error) {
    console.error("Excel 저장 오류:", error);
    alert("Excel 파일 저장 중 오류가 발생했습니다.");
  }
};

  return (
    <main className="min-h-screen bg-sky-50 text-slate-800">


{/* PDF 출력 전용 화면 */}
<div className="trip-print-area">

<style>{`
  @media print {
    @page {
      @top-center {
        content: ${JSON.stringify(
          `TRAVEL NOTE_${trip.title || "나의 여행"}`
        )};
      }
    }
  }
`}</style>

  <div className="mb-6 border-b-2 border-sky-500 pb-4 text-center">

    <h1 className="text-3xl font-bold text-sky-600">
      TRAVEL NOTE
    </h1>

    <h2 className="mt-3 text-2xl font-bold">
      {trip.title}
    </h2>

    <p className="mt-2 text-slate-500">
      {trip.startDate} ~ {trip.endDate}
    </p>

    <p className="mt-1">
    여행 인원: {travelerCount}명
    </p>

  </div>

  {days.map((day) => {
    const items = getPrintSchedule(Number(day));

    const budget = dailyBudgetList.find(
      (item) => item.day === Number(day)
    );

    return (
<section key={day} className="print-day mb-6">

        <h2 className="mb-3 rounded bg-sky-100 p-3 text-lg font-bold text-sky-800">
          DAY {day} · {getDayDate(Number(day))}
        </h2>

        <table className="w-full table-fixed border-collapse text-sm">
  <colgroup>
    <col style={{ width: "11%" }} />
    <col style={{ width: "9%" }} />
    <col style={{ width: "50%" }} />
    <col style={{ width: "15%" }} />
    <col style={{ width: "15%" }} />
  </colgroup>

          <thead>
            <tr className="bg-slate-100">
              <th className="border p-2">시간</th>
              <th className="border p-2">구분</th>
              <th className="border p-2">방문 장소</th>
              <th className="border p-2">체류 시간</th>
              <th className="border p-2">예상 경비</th>
            </tr>
          </thead>

          <tbody>

            
{items.flatMap((item, index) => {

const nextItem = items[index + 1];

const segment = nextItem
  ? getPrintSegment(item, nextItem)
  : null;

return [

  <tr key={item.id}>

    <td className="border p-2 text-center">
      {item.time || "-"}
    </td>

    <td className="border p-2 text-center">
      {item.type === "meal"
        ? "식사"
        : item.type === "hotel"
        ? "숙소"
        : "관광"}
    </td>

    <td className="border p-2">

      <div className="font-bold">
        {getPrintPlaceName(item)}
      </div>

      {item.address && (
        <div className="mt-1 text-xs text-slate-500">
          {item.address}
        </div>
      )}

      {item.memo && (
        <div className="mt-1 text-xs text-slate-500">
          메모: {item.memo}
        </div>
      )}

    </td>

    <td className="border p-2 text-center">
  {item.stayMinutes ??
    (item.type === "hotel"
      ? item.hotelAction === "checkout"
        ? 15
        : 30
      : 60)}분
</td>
    <td className="border p-2 text-right">
      {item.type === "hotel"
        ? "-"
        : `¥${(item.estimatedCost ?? 0).toLocaleString()}`}
    </td>

  </tr>,

  ...(segment && nextItem
    ? [
        <tr
          key={`move-${item.id}-${nextItem.id}`}
          className="bg-sky-50"
        >
          <td
            colSpan={5}
            className="border px-4 py-2 text-xs text-slate-600"
          >

            <span className="font-bold text-sky-700">
              ↓ 이동
            </span>

            {" · "}

            {segment.mode
              ? travelModeLabels[segment.mode]
              : "이동수단 미설정"}

            {" · "}

            {segment.distance != null
              ? `${segment.distance.toFixed(1)}km`
              : "거리 미확인"}

            {" · "}

            {segment.minutes != null
              ? `${Math.round(segment.minutes)}분`
              : "시간 미확인"}

            {" · 교통비 "}

            {segment.cost != null
              ? `¥${segment.cost.toLocaleString()}`
              : "미입력"}

          </td>
        </tr>,
      ]
    : []),

];
})}


            {items.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="border p-4 text-center"
                >
                  등록된 일정이 없습니다.
                </td>
              </tr>
            )}

          </tbody>

        </table>

        <div className="mt-3 rounded border bg-slate-50 p-3">

          <p>
            관광지 입장료: ¥
            {(budget?.attractionCost ?? 0).toLocaleString()}
          </p>

          <p>
            식비: ¥
            {(budget?.mealCost ?? 0).toLocaleString()}
          </p>

          <p>
            교통비: ¥
            {(budget?.transportCost ?? 0).toLocaleString()}
          </p>

          <p>
            숙박비: ¥
            {(budget?.hotelCost ?? 0).toLocaleString()}
          </p>

          <p className="mt-2 border-t pt-2 text-right font-bold">
            DAY {day} 예상 경비: ¥
            {(budget?.total ?? 0).toLocaleString()}
          </p>

        </div>

      </section>
    );
  })}

<section className="print-budget-summary mt-6 rounded border-2 border-sky-500 p-4">

    <h2 className="mb-4 text-xl font-bold text-sky-700">
      여행 전체 예상 경비
    </h2>

    <p>
      쇼핑비: ¥{(trip.shoppingCost ?? 0).toLocaleString()}
    </p>

    <p>
      기타 경비: ¥{(trip.otherCost ?? 0).toLocaleString()}
    </p>

    <div className="mt-3 border-t pt-3">

      <p className="text-lg font-bold">
        전체 예상 경비: ¥{tripEstimatedCost.toLocaleString()}
      </p>

      <p className="mt-2 font-bold">
        원화 환산: ₩{convertToKRW(tripEstimatedCost).toLocaleString()}
      </p>

      <p className="mt-2">
        1인당 예상 경비: ₩
        {Math.round(
          convertToKRW(tripEstimatedCost) /
          travelerCount
        ).toLocaleString()}
      </p>

    </div>

  </section>

  <p className="mt-6 text-center text-xs text-slate-400">
    TRAVEL NOTE · 나만의 여행 플래너
  </p>

</div>


      {/* 상단 메뉴 */}

      <header className="flex flex-wrap items-center justify-between gap-4 bg-white px-8 py-6">

        <Link
          href="/"
          className="text-3xl font-bold text-sky-500"
        >
          TRAVEL NOTE.
        </Link>

        <Link
          href="/my-note"
          className="rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white"
        >
          ← 나의 여행 노트
        </Link>

      </header>

      <section className="mx-auto max-w-6xl px-6 py-12">

        <p className="font-bold tracking-widest text-sky-500">
          TRAVEL PLANNER
        </p>

        <h1 className="mt-4 text-4xl font-bold">
          여행 일정 플래너
        </h1>

        <p className="mt-4 text-slate-600">
          가고 싶은 관광지를 모아 나만의 여행을 만들어 보세요.
        </p>

        {/* 여행 기본 정보 */}

        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">

          <h2 className="text-xl font-bold">
            ✈️ 여행 기본 정보
          </h2>

          <label className="mt-6 block text-sm font-bold">
            여행 제목
          </label>

          <input
            value={trip.title}
            onChange={(event) =>
              setTrip((previous) => ({
                ...previous,
                title: event.target.value,
              }))
            }
            placeholder="예: 2027 도쿄 여행"
            className="mt-2 w-full rounded-xl border border-slate-200 p-4 outline-none focus:border-sky-500"
          />

          <div className="mt-6 grid gap-4 sm:grid-cols-2">

            <label className="text-sm font-bold">
              출발일

              <DatePicker
  locale="ko"
selectsStart
selected={
  trip.startDate
    ? new Date(`${trip.startDate}T00:00:00`)
    : null
}

  onChange={(date: Date | null) => {
    setTrip((previous) => ({
      ...previous,
      startDate: date
        ? `${date.getFullYear()}-${String(
            date.getMonth() + 1
          ).padStart(2, "0")}-${String(
            date.getDate()
          ).padStart(2, "0")}`
        : "",
    }));

    setSelectedDay(1);
  }}
  dateFormat="yyyy-MM-dd"
  dateFormatCalendar="yyyy년 M월"
startDate={
  trip.startDate
    ? new Date(`${trip.startDate}T00:00:00`)
    : undefined
}
endDate={
  trip.endDate
    ? new Date(`${trip.endDate}T00:00:00`)
    : undefined
}
  placeholderText="출발일 선택"
  calendarClassName="travel-calendar"
  wrapperClassName="w-full"
  className="mt-2 block w-full cursor-pointer rounded-xl border border-slate-200 p-4"
/>

            </label>

            <label className="text-sm font-bold">
              종료일

              <DatePicker
locale="ko"
selectsEnd
selected={
  trip.endDate
    ? new Date(`${trip.endDate}T00:00:00`)
    : null
}
 
  minDate={
    trip.startDate
      ? new Date(`${trip.startDate}T00:00:00`)
      : undefined
  }
  onChange={(date: Date | null) => {
    setTrip((previous) => ({
      ...previous,
      endDate: date
        ? `${date.getFullYear()}-${String(
            date.getMonth() + 1
          ).padStart(2, "0")}-${String(
            date.getDate()
          ).padStart(2, "0")}`
        : "",
    }));

    setSelectedDay(1);
  }}
  dateFormat="yyyy-MM-dd"
  dateFormatCalendar="yyyy년 M월"
startDate={
  trip.startDate
    ? new Date(`${trip.startDate}T00:00:00`)
    : undefined
}
endDate={
  trip.endDate
    ? new Date(`${trip.endDate}T00:00:00`)
    : undefined
}
  placeholderText="종료일 선택"
  calendarClassName="travel-calendar"
  wrapperClassName="w-full"
  className="mt-2 block w-full cursor-pointer rounded-xl border border-slate-200 p-4"
/>

            </label>

          </div>

          {validDates && (
            <p className="mt-5 font-bold text-sky-500">
              📅 {dayCount - 1}박 {dayCount}일 여행
            </p>
          )}

          {trip.startDate &&
            trip.endDate &&
            !validDates && (
              <p className="mt-5 text-sm text-red-500">
                여행 기간은 1일 이상 30일 이하로 설정해 주세요.
              </p>
            )}

        </div>

        {/* 일차별 여행 일정 */}

        {validDates && (
          <div className="mt-12">

            <h2 className="text-3xl font-bold">
              {trip.title || "나의 여행"}
            </h2>

            <p className="mt-2 text-slate-500">
              {trip.startDate} ~ {trip.endDate}
            </p>


{/* 여행 데이터 관리 */}
<div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

  <h3 className="text-sm font-bold text-slate-700">
    📁 여행 데이터 관리
  </h3>

  <p className="mt-1 text-xs text-slate-400">
    여행 일정 및 경비 정보를 파일로 저장하거나 불러옵니다.
  </p>

  <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3 [&>*]:text-center [&>*]:whitespace-nowrap [&>*]:!px-2 [&>*]:!text-xs sm:[&>*]:!px-4 sm:[&>*]:!text-sm">
  <button
  type="button"
  onClick={printTrip}
  className="rounded-xl bg-red-100 px-4 py-3 text-sm font-bold text-red-700 transition hover:bg-red-200"
>
  📄 PDF 저장
</button>

<button
  type="button"
  onClick={exportTripExcel}
  className="rounded-xl bg-green-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-green-700"
>
  📊 Excel 저장
</button>

    <button
      type="button"
      onClick={exportTrip}
      className="rounded-xl bg-sky-100 px-4 py-3 text-sm font-bold text-sky-700 transition hover:bg-sky-200"
    >
      📥 여행 일정 백업
    </button>

    <label className="cursor-pointer rounded-xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-200">

      📤 여행 일정 불러오기

      <input
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";

          if (file) {
            await importTrip(file);
          }
        }}
      />

    </label>

  </div>

  <p className="mt-3 text-xs text-slate-400">
    ※ 불러오기 시 기존 여행 일정이 교체됩니다.
  </p>

</div>

            {/* DAY 버튼 */}


<div className="mt-6 flex flex-wrap gap-3">

  {days.map((day) => (
    <button
      key={day}
      type="button"
      onClick={() => {
        setSelectedDay(day);
        setIsBudgetTab(false);
      }}
      className={`rounded-xl px-5 py-3 text-sm font-bold transition ${
        !isBudgetTab && selectedDay === day
          ? "bg-sky-500 text-white"
          : "bg-white text-slate-600 hover:bg-sky-100"
      }`}
    >
      DAY {day}
    </button>
  ))}

  {/* 여행 전체 예상 경비 버튼 */}
  <button
    type="button"
    onClick={() => setIsBudgetTab(true)}
    className={`rounded-xl px-5 py-3 text-sm font-bold transition ${
      isBudgetTab
        ? "bg-emerald-500 text-white"
        : "bg-white text-emerald-700 hover:bg-emerald-100"
    }`}
  >
    💰 예상 여행 총 경비
  </button>

</div>            
            
{/* 여행 전체 예상 경비 화면 */}
{isBudgetTab && (
  <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">

    <h3 className="text-xl font-bold text-slate-700">
      💰 여행 전체 예상 경비
    </h3>

    <p className="mt-1 text-sm text-slate-500">
      전체 여행 기간 · {days.length}일
    </p>

{/* 환율 설정 */}
<div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">

  <div>
    <p className="text-sm font-bold text-slate-700">
      💱 적용 환율
    </p>

    <p className="mt-1 text-xs text-slate-400">
      100엔 기준 원화 환율을 직접 입력합니다.
    </p>
  </div>

  <div className="flex items-center gap-2">

    <span className="text-sm font-bold text-slate-600">
      ¥100 =
    </span>

    <input
      type="number"
      min={1}
      step={0.1}
      value={Math.round(exchangeRate * 1000) / 10}
      onChange={(e) => {
        const value = Number(e.target.value);

        if (!Number.isFinite(value) || value <= 0) return;

        setTrip((previous) => ({
          ...previous,
          exchangeRate: value / 100,
        }));
      }}
      className="w-28 rounded-lg border border-slate-200 bg-white px-3 py-2 text-right font-bold text-slate-700"
    />

    <span className="text-sm font-bold text-slate-600">
      원
    </span>

  </div>

</div>

{/* 여행 인원 설정 */}
<div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">

  <div>
    <p className="text-sm font-bold text-slate-700">
      👥 여행 인원
    </p>

    <p className="mt-1 text-xs text-slate-400">
      여행 인원에 따른 1인당 예상 경비를 계산합니다.
    </p>
  </div>

  <div className="flex items-center gap-3">

    <button
      type="button"
      disabled={travelerCount <= 1}
      onClick={() =>
        setTrip((previous) => ({
          ...previous,
          travelers: Math.max(
            1,
            (previous.travelers ?? 1) - 1
          ),
        }))
      }
      className="h-9 w-9 rounded-lg border border-slate-200 bg-white font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30"
    >
      −
    </button>

    <span className="min-w-12 text-center text-lg font-bold text-slate-700">
      {travelerCount}명
    </span>

    <button
      type="button"
      onClick={() =>
        setTrip((previous) => ({
          ...previous,
          travelers: (previous.travelers ?? 1) + 1,
        }))
      }
      className="h-9 w-9 rounded-lg border border-slate-200 bg-white font-bold text-slate-600 hover:bg-slate-100"
    >
      +
    </button>

  </div>
</div>

{/* 총 예상 경비 및 1인당 경비 */}
<div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">

  {/* 전체 여행 경비 */}
  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">

    <p className="text-sm font-bold text-emerald-700">
      총 예상 여행 경비
    </p>

    <p className="mt-2 text-4xl font-bold text-emerald-600">
      ¥{tripEstimatedCost.toLocaleString()}
    </p>

    <p className="mt-2 text-xl font-bold text-emerald-700">
      약 ₩{convertToKRW(tripEstimatedCost).toLocaleString()}
    </p>

    <p className="mt-2 text-xs text-emerald-600">
      적용 환율 · 100엔당{" "}
      {(exchangeRate * 100).toLocaleString("ko-KR", {
        maximumFractionDigits: 2,
      })}원
    </p>

  </div>

  {/* 1인당 예상 경비 */}
  <div className="rounded-2xl border border-sky-200 bg-sky-50 p-6">

    <p className="text-sm font-bold text-sky-700">
      1인당 예상 여행 경비
    </p>

    <p className="mt-2 text-4xl font-bold text-sky-600">
      ¥{Math.round(costPerPerson).toLocaleString()}
    </p>

    <p className="mt-2 text-xl font-bold text-sky-700">
      약 ₩{Math.round(convertToKRW(tripEstimatedCost) / travelerCount).toLocaleString()}
    </p>

    <p className="mt-2 text-xs text-sky-600">
      전체 여행 경비 ÷ {travelerCount}명
    </p>

  </div>

</div>    

{/* 목표 여행 예산 관리 */}
<div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-5">

  <div className="flex flex-wrap items-center justify-between gap-3">

    <div>
      <h3 className="text-lg font-bold text-slate-700">
        💰 목표 여행 예산
      </h3>

      <p className="mt-1 text-xs text-slate-400">
        전체 여행 인원 기준 원화 예산을 설정합니다.
      </p>
    </div>

    <div className="flex items-center gap-2">
      <span className="font-bold text-slate-600">
        ₩
      </span>

      <input
        type="number"
        min={0}
        step={10000}
        value={targetBudget || ""}
        placeholder="목표 예산 입력"
        onChange={(e) =>
          setTrip((previous) => ({
            ...previous,
            targetBudget: Math.max(
              0,
              Number(e.target.value) || 0
            ),
          }))
        }
        className="w-40 rounded-lg border border-slate-200 bg-white px-3 py-2 text-right font-bold text-slate-700 outline-none focus:ring-2 focus:ring-sky-200"
      />
    </div>

  </div>

  {targetBudget > 0 && (
    <>

      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">

        <div className="rounded-xl bg-white p-4">
          <p className="text-xs font-bold text-slate-500">
            목표 예산
          </p>

          <p className="mt-2 text-xl font-bold text-slate-700">
            ₩{targetBudget.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl bg-white p-4">
          <p className="text-xs font-bold text-slate-500">
            예상 지출
          </p>

          <p className="mt-2 text-xl font-bold text-sky-600">
            ₩{budgetSpentKRW.toLocaleString()}
          </p>
        </div>

        <div
          className={`rounded-xl p-4 ${
            remainingBudget >= 0
              ? "bg-emerald-50"
              : "bg-red-50"
          }`}
        >
          <p className="text-xs font-bold text-slate-500">
            {remainingBudget >= 0
              ? "잔여 예산"
              : "초과 예산"}
          </p>

          <p
            className={`mt-2 text-xl font-bold ${
              remainingBudget >= 0
                ? "text-emerald-600"
                : "text-red-600"
            }`}
          >
            ₩{Math.abs(remainingBudget).toLocaleString()}
          </p>
        </div>

      </div>

      {/* 예산 사용률 */}
      <div className="mt-5">

        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-slate-600">
            예산 사용률
          </p>

          <p
            className={`text-sm font-bold ${
              budgetUsageRate > 100
                ? "text-red-600"
                : "text-emerald-600"
            }`}
          >
            {budgetUsageRate.toFixed(1)}%
          </p>
        </div>

        <div className="mt-2 h-4 overflow-hidden rounded-full bg-slate-200">

          <div
            className={`h-full rounded-full transition-all duration-300 ${
              budgetUsageRate > 100
                ? "bg-red-500"
                : "bg-emerald-500"
            }`}
            style={{
              width: `${Math.min(100, budgetUsageRate)}%`,
            }}
          />

        </div>

        <p
          className={`mt-3 text-xs font-bold ${
            remainingBudget >= 0
              ? "text-emerald-600"
              : "text-red-600"
          }`}
        >
          {remainingBudget >= 0
            ? "✓ 설정한 여행 예산 범위 이내입니다."
            : "⚠ 설정한 여행 예산을 초과했습니다."}
        </p>

      </div>

    </>
  )}

</div>

    {/* 항목별 경비 */}
    <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">

      {[
        {
          label: "🎫 관광지 입장료",
          cost: tripAttractionCost,
          color: "bg-sky-50 text-sky-700",
        },
        {
          label: "🍴 식비",
          cost: tripMealCost,
          color: "bg-orange-50 text-orange-600",
        },
        {
          label: "🚉 교통비",
          cost: tripTransportCost,
          color: "bg-cyan-50 text-cyan-700",
        },
        {
          label: "🏨 숙박비",
          cost: tripHotelCost,
          color: "bg-indigo-50 text-indigo-600",
        },
        {
          label: "🛍️ 쇼핑비",
          cost: tripShoppingCost,
          color: "bg-pink-50 text-pink-600",
        },
        {
          label: "💳 기타 경비",
          cost: tripOtherCost,
          color: "bg-slate-100 text-slate-600",
        },
      ].map((item) => (
        <div
          key={item.label}
          className={`rounded-xl p-4 ${item.color}`}
        >
          <p className="text-sm font-bold">
            {item.label}
          </p>

          {item.label.includes("쇼핑비") ||
item.label.includes("기타 경비") ? (
  <div className="mt-2 flex items-center gap-2">
    <span className="text-2xl font-bold">¥</span>

    <input
      type="number"
      min={0}
      step={1}
      value={item.cost || ""}
      placeholder="0"
      onChange={(e) => {
        const cost = Math.max(
          0,
          Number(e.target.value) || 0
        );

        if (item.label.includes("쇼핑비")) {
          changeShoppingCost(cost);
        } else {
          changeOtherCost(cost);
        }
      }}
      className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xl font-bold outline-none focus:border-sky-400"
    />
  </div>
) : (
  <p className="mt-2 text-2xl font-bold">
    ¥{item.cost.toLocaleString()}
  </p>
)}

<p className="mt-1 text-sm font-semibold opacity-80">
  약 ₩{convertToKRW(item.cost).toLocaleString()}
</p>

<p className="mt-1 text-xs opacity-70">
  전체 경비의{" "}
            {tripEstimatedCost > 0
              ? (
                  (item.cost / tripEstimatedCost) *
                  100
                ).toFixed(1)
              : "0.0"}
            %
          </p>
        </div>
      ))}

    </div>

{/* 여행 경비 구성 도넛 그래프 */}
{(() => {
  const budgetItems = [
    {
      label: "관광지 입장료",
      cost: tripAttractionCost,
      color: "#0ea5e9",
    },
    {
      label: "식비",
      cost: tripMealCost,
      color: "#f97316",
    },
    {
      label: "교통비",
      cost: tripTransportCost,
      color: "#06b6d4",
    },
    {
      label: "숙박비",
      cost: tripHotelCost,
      color: "#6366f1",
    },
    {
      label: "쇼핑비",
      cost: tripShoppingCost,
      color: "#ec4899",
    },
    {
      label: "기타 경비",
      cost: tripOtherCost,
      color: "#94a3b8",
    },
  ];

  let accumulated = 0;

  const gradient = budgetItems
    .map((item) => {
      const start = accumulated;

      const percentage =
        tripEstimatedCost > 0
          ? (item.cost / tripEstimatedCost) * 100
          : 0;

      accumulated += percentage;

      return `${item.color} ${start}% ${accumulated}%`;
    })
    .join(", ");

  return (
    <div className="mt-8 border-t border-slate-100 pt-6">

      <h3 className="text-lg font-bold text-slate-700">
        📊 여행 경비 구성
      </h3>

      <p className="mt-1 text-xs text-slate-400">
        항목별 예상 지출 비중을 확인합니다.
      </p>

      <div className="mt-6 grid items-center gap-8 md:grid-cols-2">

        {/* 도넛 그래프 */}
        <div className="flex justify-center">

          <div
            className="relative flex h-56 w-56 items-center justify-center rounded-full"
            style={{
              background:
                tripEstimatedCost > 0
                  ? `conic-gradient(${gradient})`
                  : "#e2e8f0",
            }}
          >

            <div className="flex h-40 w-40 flex-col items-center justify-center rounded-full bg-white shadow-sm">

              <p className="text-xs font-bold text-slate-400">
                총 예상 경비
              </p>

              <p className="mt-2 text-2xl font-bold text-emerald-600">
                ¥{tripEstimatedCost.toLocaleString()}
              </p>

            </div>

          </div>

        </div>

        {/* 항목별 범례 */}
        <div className="space-y-3">

          {budgetItems.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3"
            >

              <div className="flex items-center gap-3">

                <span
                  className="h-3 w-3 rounded-full"
                  style={{
                    backgroundColor: item.color,
                  }}
                />

                <span className="text-sm font-bold text-slate-600">
                  {item.label}
                </span>

              </div>

              <div className="text-right">

                <p className="text-sm font-bold text-slate-700">
                  ¥{item.cost.toLocaleString()}
                </p>

                <p className="text-xs text-slate-400">
                  {tripEstimatedCost > 0
                    ? (
                        (item.cost / tripEstimatedCost) *
                        100
                      ).toFixed(1)
                    : "0.0"}
                  %
                </p>

              </div>

            </div>
          ))}

        </div>

      </div>

    </div>
  );
})()}

{/* DAY별 예상 경비 비교 */}
<div className="mt-8 border-t border-slate-100 pt-6">

  <h3 className="text-lg font-bold text-slate-700">
    📊 DAY별 예상 경비 비교
  </h3>

  <p className="mt-1 text-xs text-slate-400">
    날짜별 예상 지출 금액을 비교합니다.
  </p>

  {/* 날짜별 막대그래프 */}
  <div className="mt-5 space-y-4">

    {dailyBudgetList.map((budget) => (
      <div
        key={budget.day}
        className="flex items-center gap-4"
      >
        <span className="w-16 shrink-0 text-sm font-bold text-slate-600">
          DAY {budget.day}
        </span>

        <div className="h-7 flex-1 overflow-hidden rounded-lg bg-slate-100">
          <div
            className="h-full rounded-lg bg-sky-500 transition-all duration-300"
            style={{
              width: `${(budget.total / maxDailyBudget) * 100}%`,
            }}
          />
        </div>

        <span className="w-24 shrink-0 text-right text-sm font-bold text-sky-700">
          ¥{budget.total.toLocaleString()}
        </span>
      </div>
    ))}

  </div>

  {/* 날짜별 상세 경비 비교표 */}
  <div className="mt-8 overflow-x-auto">

    <h3 className="mb-4 text-base font-bold text-slate-700">
      📋 일자별 상세 경비
    </h3>

    <table className="w-full whitespace-nowrap text-sm">

      <thead className="bg-slate-100 text-slate-600">
        <tr>
          <th className="p-3 text-left">구분</th>
          <th className="p-3 text-right">입장료</th>
          <th className="p-3 text-right">식비</th>
          <th className="p-3 text-right">교통비</th>
          <th className="p-3 text-right">숙박비</th>
          <th className="p-3 text-right">합계</th>
        </tr>
      </thead>

      <tbody>
        {dailyBudgetList.map((budget) => (
          <tr
            key={budget.day}
            className="border-b border-slate-100 hover:bg-sky-50"
          >
            <td className="p-3 font-bold">
              DAY {budget.day}
            </td>

            <td className="p-3 text-right">
              ¥{budget.attractionCost.toLocaleString()}
            </td>

            <td className="p-3 text-right">
              ¥{budget.mealCost.toLocaleString()}
            </td>

            <td className="p-3 text-right">
              ¥{budget.transportCost.toLocaleString()}
            </td>

            <td className="p-3 text-right">
              ¥{budget.hotelCost.toLocaleString()}
            </td>

            <td className="p-3 text-right font-bold text-emerald-600">
              ¥{budget.total.toLocaleString()}
            </td>
          </tr>
        ))}
      </tbody>

    </table>

  </div>

  <p className="mt-4 text-xs text-slate-400">
    ※ 숙박비는 체크인 날짜 기준으로 집계되며,
    여행 전체 쇼핑비 및 기타 경비는 일자별 합계에서 제외됩니다.
  </p>

</div>

  </div>
)}

{!isBudgetTab && (
  <>

            {/* 하루 여행 일정 요약 */}

{currentSchedule.length > 0 && (
  <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">

    <h3 className="text-lg font-bold text-slate-700">
      📊 DAY {selectedDay} 일정 요약
    </h3>

    <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">

{/* 관광지 일정 */}
<div className="rounded-xl border border-sky-100 bg-sky-50 p-4">
  <p className="text-xs font-bold text-slate-500">
    📍 관광지 일정
  </p>

  <p className="mt-2 text-base font-bold text-sky-600 sm:text-2xl">
    {totalAttractionCount}곳 · {formatTravelTime(totalAttractionTime)}
  </p>

  <p className="mt-1 text-xs text-slate-500">
    관광지 방문 및 관람 시간
  </p>
</div>

{/* 총 식사 시간 */}
<div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
  <p className="text-xs font-bold text-slate-500">
    🍴 총 식사 시간
  </p>

  <p className="mt-2 text-base font-bold text-orange-600 sm:text-2xl">
    {formatTravelTime(totalMealTime)}
  </p>

  <p className="mt-1 text-xs text-slate-500">
    식사 {totalMealCount}회
  </p>
</div>

{/* 총 숙소 일정 시간 */}
<div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
  <p className="text-xs font-bold text-slate-500">
    🏨 총 숙소 일정
  </p>
  <p className="mt-2 text-base font-bold text-indigo-600 sm:text-2xl">
    {formatTravelTime(totalHotelTime)}
  </p>
  <p className="mt-1 text-xs text-slate-500">
    체크인·체크아웃 {totalHotelCount}회
  </p>
</div>

{/* 총 이동 시간 */}
<div className="rounded-xl border border-sky-100 bg-sky-50 p-4">
  <p className="text-xs font-bold text-slate-500">
    🚃 총 이동 시간
  </p>
  <p className="mt-2 text-base font-bold text-sky-600 sm:text-2xl">
    {formatTravelTime(totalTravelTime)}
  </p>
  <p className="mt-1 text-xs text-slate-500">
    예상 이동 시간
  </p>
</div>

{/* 총 여유 시간 */}
<div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
  <p className="text-xs font-bold text-slate-500">
    ⏳ 총 여유 시간
  </p>

  <p className="mt-2 text-base font-bold text-emerald-600 sm:text-2xl">
    {formatTravelTime(totalSpareTime)}
  </p>

  <p className="mt-1 text-xs text-slate-500">
    일정 사이 여유 시간 합계
  </p>
</div>

{/* 총 부족 시간 */}
<div
  className={`rounded-xl border p-4 ${
    totalShortageTime > 0
      ? "border-red-200 bg-red-50"
      : "border-slate-200 bg-slate-50"
  }`}
>
  <p className="text-xs font-bold text-slate-500">
    ⚠️ 총 부족 시간
  </p>

  <p
className={`mt-2 text-base font-bold sm:text-2xl ${
      totalShortageTime > 0
        ? "text-red-600"
        : "text-slate-500"
    }`}
  >
    {totalShortageTime > 0
      ? formatTravelTime(totalShortageTime)
      : "없음"}
  </p>

  <p className="mt-1 text-xs text-slate-500">
    일정 사이 부족 시간 합계
  </p>
</div>

</div>

    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-4">

      <div>
        <p className="text-xs text-slate-500">
          여행 시작
        </p>
        <p className="mt-1 text-xl font-bold text-slate-700">
          {formatClockTime(dayStartTime)}
        </p>
      </div>

      <span className="text-xl text-slate-400">
        →
      </span>

      <div>
        <p className="text-xs text-slate-500">
          여행 종료 예정
        </p>
        <p className="mt-1 text-xl font-bold text-sky-600">
          {formatClockTime(dayEndTime)}
        </p>
      </div>

      <div>
        <p className="text-xs text-slate-500">
          전체 소요 시간
        </p>
        <p className="mt-1 text-xl font-bold text-slate-700">
          {hasTimeWarnings
            ? "일정 확인 필요"
            : formatTravelTime(totalDayTime)}
        </p>
      </div>

    </div>

  </div>
)}

{/* 하루 총 이동 정보 */}

{currentSchedule.length > 1 && (
  <div className="mt-6 grid grid-cols-2 gap-4">

    <div className="rounded-2xl bg-white p-5 shadow-sm">

      <p className="text-sm font-bold text-slate-500">
      📍 총 예상 이동 거리
      </p>

      <p className="mt-2 text-base font-bold text-sky-600 sm:text-2xl">
        {formatDistance(totalDistance)}
      </p>

    </div>

    <div className="rounded-2xl bg-white p-5 shadow-sm">

      <p className="text-sm font-bold text-slate-500">
      🚆 총 예상 이동 시간
      </p>

      <p className="mt-2 text-2xl font-bold text-sky-600">
        {formatTravelTime(totalTravelTime)}
      </p>

    </div>

    <p className="col-span-2 text-xs text-slate-400">
  ※ 직선거리와 선택한 교통수단을 기반으로 계산한
  예상 이동 거리 및 시간입니다.
  실제 이동 경로 및 교통 상황과 차이가 있을 수 있습니다.
</p>

  </div>
)}
{displaySchedule.length > 1 && (
  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-white p-4">

    <div>
      <p className="text-sm font-bold text-slate-700">
        ✨ 여행 일정 자동 배치
      </p>

      <p className="mt-1 text-xs text-slate-500">
        첫 관광지 방문 시간을 기준으로
        관람 및 이동 시간을 자동 계산합니다.
      </p>
    </div>

    <button
  type="button"
  onClick={autoArrangeSchedule}
  className={`rounded-xl px-5 py-3 text-sm font-bold text-white transition ${
    pendingRecalculate
      ? "bg-amber-500 hover:bg-amber-600"
      : "bg-sky-500 hover:bg-sky-600"
  }`}
>
  {pendingRecalculate
    ? "⚠️ 일정 시간 재계산 필요"
    : "✨ 일정 시간 자동 배치"}
</button>
<div className="flex flex-wrap items-center gap-2">
  <div className="flex rounded-xl bg-slate-100 p-1">
    <button
      type="button"
      onClick={() => setOptimizationMode("distance")}
      className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
        optimizationMode === "distance"
          ? "bg-white text-emerald-700 shadow-sm"
          : "text-slate-500 hover:text-slate-700"
      }`}
    >
      📍 최단 거리
    </button>

    <button
      type="button"
      onClick={() => setOptimizationMode("time")}
      className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
        optimizationMode === "time"
          ? "bg-white text-emerald-700 shadow-sm"
          : "text-slate-500 hover:text-slate-700"
      }`}
    >
      ⏱️ 최단 시간
    </button>
  </div>

  <button
  type="button"
  onClick={optimizeRoute}
  disabled={schedulePlaces.some((place) => !place)}
  className={`rounded-xl px-5 py-3 text-sm font-bold text-white transition ${
    schedulePlaces.some((place) => !place)
      ? "cursor-not-allowed bg-slate-400"
      : "bg-emerald-500 hover:bg-emerald-600"
  }`}
>
  {schedulePlaces.some((place) => !place)
    ? "⏳ 좌표 확인 필요"
    : "🗺️ 이동 동선 최적화"}
</button>

</div>

  </div>
)}
{/* 이동 동선 최적화 결과 */}
{optimizationResults[String(selectedDay)] && (() => {
  const result = optimizationResults[String(selectedDay)];

  return (
    <div className="mt-5 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">

<div className="flex flex-wrap items-center justify-between gap-3">
  <h3 className="text-lg font-bold text-emerald-700">
    🗺️ 이동 동선 최적화 결과
  </h3>

  <button
    type="button"
    onClick={restoreOriginalRoute}
    className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-200"
  >
    ↩ 최적화 이전으로 되돌리기
  </button>
</div>

      <p className="mt-1 text-xs text-slate-500">
        방문 순서 변경에 따른 예상 이동 거리 및 시간 비교
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">

        <div className="rounded-xl bg-slate-100 p-4">
          <p className="text-sm font-bold text-slate-500">
            최적화 이전
          </p>

          <p className="mt-2 text-xl font-bold text-slate-700">
            {result.beforeDistance.toFixed(1)}km
          </p>

          <p className="mt-1 text-sm text-slate-500">
            {formatTravelTime(result.beforeMinutes)}
          </p>
        </div>

        <div className="rounded-xl bg-emerald-50 p-4">
          <p className="text-sm font-bold text-emerald-600">
            최적화 이후
          </p>

          <p className="mt-2 text-xl font-bold text-emerald-700">
            {result.afterDistance.toFixed(1)}km
          </p>

          <p className="mt-1 text-sm text-emerald-600">
            {formatTravelTime(result.afterMinutes)}
          </p>
        </div>

      </div>

      <div className="mt-3 grid grid-cols-3 gap-3">

        <div className="rounded-xl bg-emerald-50 p-3">
          <p className="text-xs text-slate-500">
            이동 거리 절감
          </p>
          <p className="mt-1 text-lg font-bold text-emerald-700">
            {(result.beforeDistance - result.afterDistance).toFixed(1)}km
          </p>
        </div>

        <div className="rounded-xl bg-sky-50 p-3">
          <p className="text-xs text-slate-500">
            이동 시간 변화
          </p>
          <p className="mt-1 text-lg font-bold text-sky-700">
            {Math.abs(result.beforeMinutes - result.afterMinutes)}분
            {result.beforeMinutes >= result.afterMinutes ? " 감소" : " 증가"}
          </p>
        </div>

        <div className="rounded-xl bg-violet-50 p-3">
          <p className="text-xs text-slate-500">
            거리 절감률
          </p>
          <p className="mt-1 text-lg font-bold text-violet-700">
            {result.reduction.toFixed(1)}%
          </p>
        </div>

      </div>

      <p className="mt-3 text-xs text-slate-400">
        ※ 예상 이동 거리 및 시간으로 실제 교통 상황과 차이가 있을 수 있습니다.
      </p>

    </div>
  );
})()}

{/* 하루 식사 일정 요약 */}
{totalMealCount > 0 && (
  <details
    key={`meal-summary-${selectedDay}`}
    className="group mt-5 rounded-2xl bg-white p-5 shadow-sm"
  >
<summary className="flex cursor-pointer list-none items-center justify-between rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-sky-300 [&::-webkit-details-marker]:hidden">
      <h3 className="text-lg font-bold text-slate-700">
        🍽️ DAY {selectedDay} 식사 일정 요약
      </h3>

      <span className="text-sm text-slate-400 transition-transform duration-200 group-open:rotate-180">
        ▼
      </span>
    </summary>

    <div className="mt-4 grid grid-cols-3 gap-3">

      <div className="rounded-xl bg-orange-50 p-4">
        <p className="text-xs font-bold text-slate-500">
          식사 횟수
        </p>
        <p className="mt-2 text-xl font-bold text-orange-600">
          {totalMealCount}회
        </p>
      </div>

      <div className="rounded-xl bg-orange-50 p-4">
        <p className="text-xs font-bold text-slate-500">
          총 식사 시간
        </p>
        <p className="mt-2 text-xl font-bold text-orange-600">
          {formatTravelTime(totalMealTime)}
        </p>
      </div>

      <div className="rounded-xl bg-orange-50 p-4">
        <p className="text-xs font-bold text-slate-500">
          총 예상 식비
        </p>
        <p className="mt-2 text-xl font-bold text-orange-600">
          ¥{totalMealCost.toLocaleString()}
        </p>
      </div>

    </div>
  </details>
)}
{/* 하루 예상 여행 경비 요약 */}
<details
  key={`cost-summary-${selectedDay}`}
  className="group mt-3 rounded-2xl bg-white p-5 shadow-sm"
>
  <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-sky-300 [&::-webkit-details-marker]:hidden">

    <h3 className="text-lg font-bold text-slate-700">
      💰 DAY {selectedDay} 예상 여행 경비 요약
    </h3>

    <span className="text-sm text-slate-400 transition-transform duration-200 group-open:rotate-180">
      ▼
    </span>

  </summary>

  <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">

    <div className="rounded-xl bg-orange-50 p-4">
      <p className="text-xs font-bold text-slate-500">
        예상 식비
      </p>
      <p className="mt-2 text-xl font-bold text-orange-600">
        ¥{totalMealCost.toLocaleString()}
      </p>
    </div>

    <div className="rounded-xl bg-sky-50 p-4">
      <p className="text-xs font-bold text-slate-500">
        관광지 입장료
      </p>
      <p className="mt-2 text-xl font-bold text-sky-600">
        ¥{dayAttractionCost.toLocaleString()}
      </p>
    </div>

    <div className="rounded-xl bg-emerald-50 p-4">
      <p className="text-xs font-bold text-slate-500">
        예상 교통비
      </p>
      <p className="mt-2 text-xl font-bold text-emerald-600">
        ¥{dayTransportCost.toLocaleString()}
      </p>
    </div>

    <div className="rounded-xl bg-indigo-50 p-4">
      <p className="text-xs font-bold text-slate-500">
        숙박비
      </p>
      <p className="mt-2 text-xl font-bold text-indigo-600">
        ¥{dayHotelCost.toLocaleString()}
      </p>
    </div>

  </div>

  <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 p-4">

    <p className="text-sm font-bold text-slate-700">
      DAY {selectedDay} 총 예상 경비
    </p>

    <p className="text-2xl font-bold text-sky-600">
      ¥{dayEstimatedCost.toLocaleString()}
    </p>

  </div>
</details>
            {/* 드래그 안내 */}

            {currentSchedule.length > 1 && (
              <div className="mt-5 rounded-xl bg-sky-100 px-4 py-3 text-sm text-sky-700">
                ⠿ 왼쪽 손잡이를 잡고 위아래로 이동하여
                여행 순서를 변경해 보세요.
              </div>
            )}

            {/* 등록된 일정 */}

            <div className="mt-6 space-y-4">

              {currentSchedule.length === 0 && (
                <div className="rounded-2xl bg-white p-12 text-center text-slate-400 shadow-sm">
                  아직 등록된 일정이 없습니다.
                </div>
              )}


              <DndContext
                id="planner-sortable"
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >

<SortableContext
  items={displaySchedule.map(
    (item) => item.id
  )}
  strategy={verticalListSortingStrategy}
>

                  {displaySchedule.map((item, displayIndex) => {
  const index = currentSchedule.findIndex(
    (scheduleItem) => scheduleItem.id === item.id
  );
                    const place = attractions.find(
                      (attraction) =>
                        getPlaceId(attraction) ===
                        item.placeId
                    );
                    // 숙소 체크인 및 체크아웃 일정 카드
                    if (item.type === "hotel") {
                      return (
                        <Fragment key={item.id}>
                          <SortableScheduleItem id={item.id}>
                          <div className="contents">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-600">
        {displayIndex + 1}
        </span>

        <input
  type="time"
  value={item.time}
  onChange={(event) => {
    const newTime = event.target.value;

    if (!newTime) return;

    setTrip((previous) => ({
      ...previous,
      hotelScheduleTimes: {
        ...previous.hotelScheduleTimes,
        [item.id]: newTime,
      },
    }));
  }}
  className="rounded-lg border border-sky-200 bg-white px-2 py-2 text-sm font-bold text-sky-600"
/>  

<div className="flex w-full min-w-0 items-start gap-3">
<div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-3xl lg:h-24 lg:w-24">          🏨
        </div>

        <div className="min-w-0 flex-1">

          <span className="rounded-full bg-sky-200 px-3 py-1 text-xs font-bold text-sky-700">
            {item.hotelAction === "checkin"
              ? "체크인"
              : "체크아웃"}
          </span>

          <h4 className="mt-2 font-bold text-slate-800">
            {item.hotelName}
          </h4>

          <p className="mt-1 text-sm text-slate-500">
            {item.address}
          </p>

          <p className="mt-1 text-sm text-sky-600">
            예상 소요 시간: {item.stayMinutes}분
            </p>

</div>
</div>
<div className="flex w-full flex-wrap items-center gap-2"></div>
<a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${item.hotelName} ${item.address || ""}`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg bg-white px-3 py-2 text-sm font-bold text-sky-600"
        >
          📍 지도 보기 ↗
        </a>
        <div className="flex gap-2">
  <button
    type="button"
    disabled={displayIndex === 0}
    onClick={() => movePlace(displayIndex, -1)}
    className="rounded-lg bg-white px-3 py-2 disabled:opacity-30"
  >
    ↑
  </button>

  <button
    type="button"
    disabled={
      displayIndex === displaySchedule.length - 1
    }
    onClick={() => movePlace(displayIndex, 1)}
    className="rounded-lg bg-white px-3 py-2 disabled:opacity-30"
  >
    ↓
  </button>
  </div>
</div>
</SortableScheduleItem>

        {timeWarnings[displayIndex] && (
  <div className="ml-8 mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3">

    <p className="text-sm font-bold text-amber-700">
      ⚠️ {item.isLocked ? "고정 일정 시간 충돌" : "일정 시간 확인 필요"}
    </p>

    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
      {timeWarnings[displayIndex]
        ?.split(" | ")
        .filter((part) => part !== "일정 시간 충돌")
        .map((part, index) => (
          <div
            key={index}
            className="rounded-lg bg-white/80 px-3 py-2"
          >
            <p className="text-xs text-slate-500">
              {part.includes(": ")
                ? part.split(": ")[0]
                : "확인 사항"}
            </p>

            <p className={`mt-1 text-sm font-bold ${
              part.startsWith("초과 시간")
                ? "text-red-600"
                : "text-slate-700"
            }`}>
              {part.includes(": ")
                ? part.split(": ").slice(1).join(": ")
                : part}
            </p>
          </div>
        ))}
    </div>

    <p className="mt-2 text-xs text-amber-700">
      이전 일정의 체류 시간, 이동 시간 또는 방문 순서를 조정해 주세요.
    </p>

  </div>
)}

{renderTravelCard(displayIndex)}

</Fragment>
);
}
                    if (item.type === "meal") {
                      return (
                        <Fragment key={item.id}>
                          
                          <SortableScheduleItem id={item.id}>
                    
                            {/* 방문 순서 */}
                    
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-600">
                            {displayIndex + 1}                            </span>
                    
                            {/* 방문 시간 */}
                    
                            <input
                              type="time"
                              value={item.time}
                              onChange={(event) =>
                                changeTime(item.id, event.target.value)
                              }
                              className="rounded-lg border border-slate-200 p-2 font-bold text-sky-600"
                            />
                    
                    <div className="flex w-full min-w-0 items-start gap-3 xl:w-auto xl:flex-1">

{/* 식사 아이콘 */}
                    
                            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-4xl">
                              🍽️
                            </div>
                    
{/* 식사 정보 */}

<div className="min-w-0 flex-1">
                    
                              <p className="text-xs font-bold text-orange-500">
                                {mealTypeLabels[item.mealType ?? "lunch"]}
                              </p>
                    
                              <p className="mt-1 text-lg font-bold text-slate-800">
                                {item.restaurantName}
                              </p>
                    
                              {item.address && (
                                <p className="mt-1 text-sm text-slate-500">
                                  📍 {item.address}
                                </p>
                              )}
                    
                              <p className="mt-1 text-sm font-bold text-orange-500">
                                예상 식비: ¥{(item.estimatedCost ?? 0).toLocaleString()}
                              </p>
                    {/* 식당 구글 지도 연결 */}

{(item.restaurantName || item.address) && (
  <a
    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      [
        item.restaurantName,
        item.address,
      ].filter(Boolean).join(", ")
    )}`}
    target="_blank"
    rel="noopener noreferrer"
    className="mt-2 inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-sky-600 hover:bg-sky-100"
  >
    🗺️ 구글 지도 보기 ↗
  </a>
)}

                              {/* 식사 소요 시간 */}
                    
                              <div className="mt-3 flex flex-wrap items-center gap-2">
                    
                                <span className="text-xs text-slate-500">
                                  식사 시간
                                </span>
                    
                                <select
                                  value={item.stayMinutes ?? 60}
                                  onChange={(event) =>
                                    changeStayMinutes(
                                      item.id,
                                      Number(event.target.value)
                                    )
                                  }
                                  className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-bold text-sky-700"
                                >
                                  <option value={15}>15분</option>
                                  <option value={30}>30분</option>
                                  <option value={45}>45분</option>
                                  <option value={60}>1시간</option>
                                  <option value={90}>1시간 30분</option>
                                  <option value={120}>2시간</option>
                                  <option value={180}>3시간</option>
                                </select>
                    
                                <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">
                                  식사 종료 예정:{" "}
                                  {formatClockTime(
                                    timeToMinutes(item.time) +
                                      (item.stayMinutes ?? 60)
                                  )}
                                </span>
                    
                              </div>



{/* 식사 일정 수정 화면 */}

{editingMealId === item.id && editingMeal && (
  <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-4">

    <h4 className="font-bold text-orange-600">
      ✏️ 식사 일정 수정
    </h4>

    {/* 식사 구분 */}

    <div className="mt-3 flex gap-2">
      {(
        ["breakfast", "lunch", "dinner"] as const
      ).map((type) => (
        <button
          key={type}
          type="button"
          onClick={() =>
            setEditingMeal({
              ...editingMeal,
              mealType: type,
            })
          }
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold ${
            editingMeal.mealType === type
              ? "bg-orange-500 text-white"
              : "bg-white text-slate-600"
          }`}
        >
          {type === "breakfast"
            ? "아침"
            : type === "lunch"
              ? "점심"
              : "저녁"}
        </button>
      ))}
    </div>

    {/* 식당 이름 */}

    <label className="mt-4 block text-xs font-bold text-slate-600">
      식당 이름
    </label>

    <input
      type="text"
      value={editingMeal.restaurantName ?? ""}
      onChange={(event) =>
        setEditingMeal({
          ...editingMeal,
          restaurantName: event.target.value,
        })
      }
      className="mt-1 w-full rounded-lg border border-orange-200 bg-white p-3"
    />

    {/* 예상 식비 */}

    <label className="mt-3 block text-xs font-bold text-slate-600">
      예상 식비 (엔)
    </label>

    <input
      type="number"
      min={0}
      value={editingMeal.estimatedCost ?? 0}
      onChange={(event) =>
        setEditingMeal({
          ...editingMeal,
          estimatedCost: Number(event.target.value),
        })
      }
      className="mt-1 w-full rounded-lg border border-orange-200 bg-white p-3"
    />

    {/* 식당 위치 */}

    <label className="mt-3 block text-xs font-bold text-slate-600">
      식당 위치
    </label>

    <input
      type="text"
      value={editingMeal.address ?? ""}
      onChange={(event) =>
        setEditingMeal({
          ...editingMeal,
          address: event.target.value,
        })
      }
      placeholder="식당 주소 또는 지역명"
      className="mt-1 w-full rounded-lg border border-orange-200 bg-white p-3"
    />

    {/* 메모 */}

    <label className="mt-3 block text-xs font-bold text-slate-600">
      메모
    </label>

    <textarea
      value={editingMeal.memo ?? ""}
      onChange={(event) =>
        setEditingMeal({
          ...editingMeal,
          memo: event.target.value,
        })
      }
      rows={3}
      className="mt-1 w-full rounded-lg border border-orange-200 bg-white p-3"
    />

    {/* 저장 및 취소 */}

    <div className="mt-4 flex gap-2">

      <button
        type="button"
        onClick={cancelEditMeal}
        className="flex-1 rounded-lg bg-white px-4 py-3 text-sm font-bold text-slate-600"
      >
        취소
      </button>

      <button
        type="button"
        onClick={saveEditMeal}
        className="flex-1 rounded-lg bg-orange-500 px-4 py-3 text-sm font-bold text-white hover:bg-orange-600"
      >
        변경사항 저장
      </button>

    </div>

  </div>
)}
                              {/* 식사 메모 */}
                    
                              {item.memo && (
                                <div className="mt-3 whitespace-pre-wrap rounded-lg bg-orange-50 p-3 text-xs text-slate-600">
                                  📝 {item.memo}
                                </div>
)}

</div>
</div>

{/* 순서 변경 및 삭제 */}

<div className="flex flex-wrap gap-2">
                            <button
  type="button"
  onClick={() => toggleScheduleLock(item.id)}
  className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
    item.isLocked
      ? "bg-amber-100 text-amber-700 hover:bg-amber-200"
      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
  }`}
  title="일정 고정 및 해제"
>
  {item.isLocked ? "🔒 고정" : "🔓 미고정"}
</button>
                    <button
  type="button"
  onClick={() => startEditMeal(item)}
  className="rounded-lg bg-sky-50 px-3 py-2 text-sm font-bold text-sky-600 hover:bg-sky-100"
>
  수정
</button>
                              <button
                                type="button"
                                disabled={displayIndex === 0}
                                onClick={() => movePlace(displayIndex, -1)}
                                className="rounded-lg bg-slate-100 px-3 py-2 disabled:opacity-30"
                              >
                                ↑
                              </button>
                    
                              <button
                                type="button"
                                disabled={
                                  index === currentSchedule.length - 1
                                }
                                onClick={() => movePlace(displayIndex, 1)}
                                className="rounded-lg bg-slate-100 px-3 py-2 disabled:opacity-30"
                              >
                                ↓
                              </button>
                        
                              <select
  value={selectedDay}
  onChange={(event) =>
    moveScheduleToDay(
      item.id,
      Number(event.target.value)
    )
  }
  className="cursor-pointer rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-medium text-sky-700"
  aria-label="방문 날짜 변경"
>
  {days.map((day) => (
    <option key={day} value={day}>
      DAY {day}
    </option>
  ))}
</select>

                              <button
                                type="button"
                                onClick={() => removePlace(item.id)}
                                className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-500"
                              >
                                삭제
                              </button>
                    
                            </div>
                    
                          </SortableScheduleItem>
                    
                          {timeWarnings[displayIndex] && (
  <div className="ml-8 mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3">

    <p className="text-sm font-bold text-amber-700">
      ⚠️ {item.isLocked ? "고정 일정 시간 충돌" : "일정 시간 확인 필요"}
    </p>

    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
      {timeWarnings[displayIndex]
        ?.split(" | ")
        .filter((part) => part !== "일정 시간 충돌")
        .map((part, index) => (
          <div
            key={index}
            className="rounded-lg bg-white/80 px-3 py-2"
          >
            <p className="text-xs text-slate-500">
              {part.includes(": ")
                ? part.split(": ")[0]
                : "확인 사항"}
            </p>

            <p className={`mt-1 text-sm font-bold ${
              part.startsWith("초과 시간")
                ? "text-red-600"
                : "text-slate-700"
            }`}>
              {part.includes(": ")
                ? part.split(": ").slice(1).join(": ")
                : part}
            </p>
          </div>
        ))}
    </div>

    <p className="mt-2 text-xs text-amber-700">
      이전 일정의 체류 시간, 이동 시간 또는 방문 순서를 조정해 주세요.
    </p>

  </div>
)}
{renderTravelCard(displayIndex)}
                        </Fragment>
                      );
                    }

                    if (!place) return null;

                    return (
                      <Fragment key={item.id}>
                        <SortableScheduleItem
                          id={item.id}
                        >

                        {/* 방문 순서 */}

                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-600">
                        {displayIndex + 1}                        </span>

                        {/* 방문 시간 */}

                        <input
                          type="time"
                          value={item.time}
                          onChange={(event) =>
                            changeTime(
                              item.id,
                              event.target.value
                            )
                          }
                          className="rounded-lg border border-slate-200 p-2 font-bold text-sky-600"
                        />
{/* 방문 날짜 변경 */}
<select
  value={selectedDay}
  onChange={(event) =>
    moveScheduleToDay(
      item.id,
      Number(event.target.value)
    )
  }
  className="cursor-pointer rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-bold text-sky-700"
  aria-label="방문 날짜 변경"
>
  {days.map((day) => (
    <option key={day} value={day}>
      DAY {day}
    </option>
  ))}
</select>
<div className="flex w-full min-w-0 items-start gap-3 xl:w-auto xl:flex-1">
                        {/* 관광지 사진 */}

                        <img
                          src={place.image}
                          alt={place.name}
className="h-20 w-20 shrink-0 rounded-xl object-cover lg:h-24 lg:w-24"
                        />

                        {/* 관광지 정보 */}

                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/destinations/${place.country}/${place.city}/${place.slug}`}
                            className="text-lg font-bold hover:text-sky-500"
                          >
                            {place.name}
                          </Link>

                          <p className="mt-2 text-sm text-slate-500">
                            {place.area}
                          </p>

                          <p className="mt-1 text-sm text-sky-500">
                            추천 관람: {place.duration}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center gap-2">

<span className="text-xs font-bold text-slate-500">
  관람 시간
</span>

<select
  value={item.stayMinutes ?? 60}
  onChange={(event) =>
    changeStayMinutes(
      item.id,
      Number(event.target.value)
    )
  }
  className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-bold text-sky-700"
>
  <option value={15}>15분</option>
  <option value={30}>30분</option>
  <option value={45}>45분</option>
  <option value={60}>1시간</option>
  <option value={90}>1시간 30분</option>
  <option value={120}>2시간</option>
  <option value={150}>2시간 30분</option>
  <option value={180}>3시간</option>
  <option value={240}>4시간</option>
  <option value={300}>5시간</option>
  <option value={360}>6시간</option>
  <option value={480}>8시간</option>
</select>
<span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">
  관람 종료 예정:{" "}
  {formatClockTime(
    timeToMinutes(item.time) +
      (item.stayMinutes ?? 60)
  )}
</span>

</div>
{/* 관광지 입장료 입력 */}
{(!item.type || item.type === "attraction") && (
  <div className="mt-2 flex flex-wrap items-center gap-2">

    <span className="text-xs font-bold text-slate-500">
      입장료
    </span>

    <input
      type="number"
      min={0}
      step={1}
      value={item.estimatedCost ?? ""}
      placeholder="0"
      onChange={(e) =>
        changeAttractionCost(
          item.id,
          Number(e.target.value)
        )
      }
      className="w-28 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-bold text-sky-700 outline-none focus:border-sky-400"
    />

    <span className="text-xs font-bold text-slate-500">
      엔
      </span>

</div>
)}
</div>
</div>

{/* 순서 변경 및 삭제 버튼 */}

<div className="flex gap-2">

                        <button
  type="button"
  onClick={() => toggleScheduleLock(item.id)}
  className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
    item.isLocked
      ? "bg-amber-100 text-amber-700 hover:bg-amber-200"
      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
  }`}
  title="일정 고정 및 해제"
>
  {item.isLocked ? "🔒 고정" : "🔓 미고정"}
</button>

                          <button
                            type="button"
                            disabled={displayIndex === 0}
                            onClick={() =>
                              movePlace(displayIndex, -1)
                            }
                            aria-label="일정 위로 이동"
                            className="rounded-lg bg-slate-100 px-3 py-2 disabled:opacity-30"
                          >
                            ↑
                          </button>

                          <button
                            type="button"
                            disabled={
                              index ===
                              currentSchedule.length - 1
                            }
                            onClick={() =>
                              movePlace(displayIndex, 1)
                            }
                            aria-label="일정 아래로 이동"
                            className="rounded-lg bg-slate-100 px-3 py-2 disabled:opacity-30"
                          >
                            ↓
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              removePlace(item.id)
                            }
                            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-500"
                          >
                            삭제
                          </button>

                        </div>

                        </SortableScheduleItem>
                        {timeWarnings[displayIndex] && (
  <div className="ml-8 mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3">

    <p className="text-sm font-bold text-amber-700">
      ⚠️ {item.isLocked ? "고정 일정 시간 충돌" : "일정 시간 확인 필요"}
    </p>

    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
      {timeWarnings[displayIndex]
        ?.split(" | ")
        .filter((part) => part !== "일정 시간 충돌")
        .map((part, index) => (
          <div
            key={index}
            className="rounded-lg bg-white/80 px-3 py-2"
          >
            <p className="text-xs text-slate-500">
              {part.includes(": ")
                ? part.split(": ")[0]
                : "확인 사항"}
            </p>

            <p className={`mt-1 text-sm font-bold ${
              part.startsWith("초과 시간")
                ? "text-red-600"
                : "text-slate-700"
            }`}>
              {part.includes(": ")
                ? part.split(": ").slice(1).join(": ")
                : part}
            </p>
          </div>
        ))}
    </div>

    <p className="mt-2 text-xs text-amber-700">
      이전 일정의 체류 시간, 이동 시간 또는 방문 순서를 조정해 주세요.
    </p>

  </div>
)}

 

{renderTravelCard(displayIndex)}

</Fragment>
    );
  })}
</SortableContext>

              </DndContext>

            </div>
                      {/* 관광지 추가 */}

                      <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">

<h3 className="text-xl font-bold">
  ＋ 관광지 추가하기
</h3>

<p className="mt-2 text-sm text-slate-500">
  즐겨찾기에 저장한 관광지를 일정에 추가하세요.
</p>

{favoritePlaces.length === 0 ? (
  <Link
    href="/destinations/japan/tokyo"
    className="mt-6 inline-block rounded-xl bg-sky-500 px-5 py-3 font-bold text-white"
  >
    관광지 찾아보기
  </Link>
) : (
  <div className="mt-6 flex flex-wrap gap-3">

    <select
      value={selectedPlace}
      onChange={(event) =>
        setSelectedPlace(
          event.target.value
        )
      }
      aria-label="추가할 관광지"
      className="min-w-0 flex-1 rounded-xl border border-slate-200 p-4"
    >

      <option value="">
        관광지를 선택하세요
      </option>

      {favoritePlaces.map((place) => (
        <option
          key={getPlaceId(place)}
          value={getPlaceId(place)}
        >
          {place.name}
        </option>
      ))}

    </select>

    <input
      type="time"
      value={visitTime}
      onChange={(event) =>
        setVisitTime(event.target.value)
      }
      aria-label="방문 시간"
      className="rounded-xl border border-slate-200 p-4"
    />

    <button
      type="button"
      disabled={
        !selectedPlace || !visitTime
      }
      onClick={addPlace}
      className="rounded-xl bg-sky-500 px-6 py-4 font-bold text-white hover:bg-sky-600 disabled:bg-slate-300"
    >
      ＋ 추가
    </button>

  </div>
)}

</div>

 

{/* 식사 일정 추가 */}

<div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">

<div className="flex items-center justify-between">
  <h3 className="text-xl font-bold">
    🍽️ 식사 일정 추가하기
  </h3>

  <button
    type="button"
    onClick={() => setIsMealFormOpen(!isMealFormOpen)}
    className="rounded-lg bg-sky-50 px-4 py-2 text-sm font-bold text-sky-600 hover:bg-sky-100"
  >
    {isMealFormOpen ? "접기 ▲" : "펼치기 ▼"}
  </button>
</div>

  <p className="mt-2 text-sm text-slate-500">
    여행 중 방문할 식당과 식사 일정을 등록하세요.
  </p>

  {/* 식사 구분 */}

  <div className="mt-5 flex flex-wrap gap-2">

    {(
      ["breakfast", "lunch", "dinner"] as const
    ).map((type) => (
      <button
        key={type}
        type="button"
        onClick={() => {
          setMealType(type);
          setIsMealFormOpen(true);
          
          setMealTime(
            type === "breakfast"
              ? "08:00"
              : type === "lunch"
                ? "12:00"
                : "18:00"
          );
        }}
        className={`flex-1 rounded-xl px-4 py-3 text-sm font-bold transition ${
          mealType === type
            ? "bg-sky-500 text-white"
            : "bg-slate-100 text-slate-600 hover:bg-sky-100"
        }`}
      >
        {type === "breakfast"
          ? "🌅 아침"
          : type === "lunch"
            ? "☀️ 점심"
            : "🌙 저녁"}
      </button>
    ))}

  </div>

  {/* 식당 이름 */}

  <div className="mt-5">

    <label className="text-sm font-bold text-slate-600">
      식당 이름
    </label>

    <input
      type="text"
      value={restaurantName}
      onChange={(event) => {
        setRestaurantName(event.target.value);
        setIsMealFormOpen(true);
      }}
      placeholder="예: 이치란 라멘 시부야점"
      className="mt-2 w-full rounded-xl border border-slate-200 p-3"
    />

  </div>

  {/* 방문 시간 및 식사 시간 */}
  {isMealFormOpen && (
  <>

  <div className="mt-4 grid grid-cols-2 gap-4">

    <div>
      <label className="text-sm font-bold text-slate-600">
        방문 시간
      </label>

      <input
        type="time"
        value={mealTime}
        onChange={(event) =>
          setMealTime(event.target.value)
        }
        className="mt-2 w-full rounded-xl border border-slate-200 p-3"
      />
    </div>

    <div>
      <label className="text-sm font-bold text-slate-600">
        식사 소요 시간
      </label>

      <select
        value={mealStayMinutes}
        onChange={(event) =>
          setMealStayMinutes(Number(event.target.value))
        }
        className="mt-2 w-full rounded-xl border border-slate-200 p-3"
      >
        <option value={15}>15분</option>
        <option value={30}>30분</option>
        <option value={45}>45분</option>
        <option value={60}>1시간</option>
        <option value={90}>1시간 30분</option>
        <option value={120}>2시간</option>
        <option value={180}>3시간</option>
      </select>
    </div>

  </div>

  {/* 예상 식비 */}

  <div className="mt-4">

    <label className="text-sm font-bold text-slate-600">
      예상 식비 (엔)
    </label>

    <input
      type="number"
      min={0}
      value={mealCost}
      onChange={(event) =>
        setMealCost(event.target.value)
      }
      placeholder="예: 2000"
      className="mt-2 w-full rounded-xl border border-slate-200 p-3"
    />

  </div>

{/* 식당 위치 */}

<div className="mt-4">

  <label className="text-sm font-bold text-slate-600">
    식당 위치
  </label>

  <div className="mt-2 flex flex-wrap gap-2">

    <input
      type="text"
      value={mealAddress}
      onChange={(event) =>
        setMealAddress(event.target.value)
      }
      placeholder="식당 주소 또는 지역명"
      className="min-w-0 flex-1 rounded-xl border border-slate-200 p-3"
    />

    <button
      type="button"
      disabled={
        !restaurantName.trim() &&
        !mealAddress.trim()
      }
      onClick={() => {
        const query = [
          restaurantName.trim(),
          mealAddress.trim(),
        ].filter(Boolean).join(", ");

        window.open(
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
          "_blank",
          "noopener,noreferrer"
        );
      }}
      className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-bold text-sky-600 hover:bg-sky-100 disabled:opacity-40"
    >
      🗺️ 지도 검색 ↗
    </button>

  </div>

  <p className="mt-2 text-xs text-slate-400">
    식당 이름과 주소를 입력하면 구글 지도에서
    해당 장소를 검색할 수 있습니다.
  </p>

</div>

  {/* 식사 메모 */}

  <div className="mt-4">

    <label className="text-sm font-bold text-slate-600">
      메모
    </label>

    <textarea
      value={mealMemo}
      onChange={(event) =>
        setMealMemo(event.target.value)
      }
      placeholder="추천 메뉴, 예약 여부, 웨이팅 등"
      rows={3}
      className="mt-2 w-full rounded-xl border border-slate-200 p-3"
    />

  </div>

  {/* 식사 일정 등록 버튼 */}

  <button
    type="button"
    disabled={
      !restaurantName.trim() ||
      !mealTime
    }
    onClick={addMeal}
    className="mt-5 w-full rounded-xl bg-sky-500 px-5 py-4 font-bold text-white transition hover:bg-sky-600 disabled:bg-slate-300"
  >
    ＋ 식사 일정 추가
  </button>
  </>
)}
</div>
{/* 등록된 숙소 목록 */}

{(trip.accommodations || []).length > 0 && (
  <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">

    <div className="flex items-center justify-between">
      <h3 className="text-xl font-bold">
        🏨 등록된 숙소
      </h3>

      <span className="text-sm font-bold text-sky-600">
        {trip.accommodations?.length || 0}개 숙소
      </span>
    </div>

    <div className="mt-5 space-y-4">

      {(trip.accommodations || []).map((hotel) => {
        const nights = Math.round(
          (
            new Date(hotel.checkOutDate).getTime() -
            new Date(hotel.checkInDate).getTime()
          ) / 86400000
        );

        return (
          <div
            key={hotel.id}
            className="rounded-xl border border-sky-100 p-5"
          >
            <h4 className="text-lg font-bold">
              🏨 {hotel.name}
            </h4>

            <p className="mt-1 text-sm text-slate-500">
              {hotel.address}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">

              <div className="rounded-xl bg-sky-50 p-4">
                <p className="text-xs text-slate-500">
                  체크인
                </p>
                <p className="mt-1 font-bold">
                  {hotel.checkInDate}
                </p>
                <p className="text-sm text-sky-600">
                  {hotel.checkInTime}
                </p>
              </div>

              <div className="rounded-xl bg-sky-50 p-4">
                <p className="text-xs text-slate-500">
                  체크아웃
                </p>
                <p className="mt-1 font-bold">
                  {hotel.checkOutDate}
                </p>
                <p className="text-sm text-sky-600">
                  {hotel.checkOutTime}
                </p>
              </div>

            </div>

            <div className="mt-4 flex items-center justify-between">

              <span className="font-bold text-sky-600">
                {nights}박 {nights + 1}일
              </span>

              <span className="font-bold text-slate-800">
                ¥{hotel.totalCost.toLocaleString()}
              </span>

            </div>
{/* 숙소 관리 버튼 */}
<div className="mt-4 flex flex-wrap justify-end gap-2">

  <a
    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${hotel.name} ${hotel.address}`.trim()
    )}`}
    target="_blank"
    rel="noopener noreferrer"
    className="rounded-lg bg-sky-50 px-4 py-2 text-sm font-bold text-sky-600 hover:bg-sky-100"
  >
    🗺️ 지도 검색 ↗
  </a>

  <button
  type="button"
  onClick={() => editHotel(hotel)}
  className="rounded-lg bg-sky-100 px-3 py-2 text-sm font-bold text-sky-600 hover:bg-sky-200"
>
  수정
</button>


  <button
    type="button"
    onClick={() => removeHotel(hotel.id)}
    className="rounded-lg bg-red-50 px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-100"
  >
    삭제
  </button>

</div>
            {hotel.memo && (
              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                📝 {hotel.memo}
              </div>
            )}

          </div>
        );
      })}

    </div>
  </div>
)}
           {/* 숙소 일정 추가 */}
          
           <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
  <div className="flex items-center justify-between">
    <h3 className="text-xl font-bold">
      🏨 숙소 일정 추가하기
    </h3>

    <button
      type="button"
      onClick={() => setIsHotelFormOpen(!isHotelFormOpen)}
      className="rounded-lg bg-sky-50 px-4 py-2 text-sm font-bold text-sky-600 hover:bg-sky-100"
    >
      {isHotelFormOpen ? "접기 ▲" : "펼치기 ▼"}
    </button>
  </div>

  <p className="mt-2 text-sm text-slate-500">
    여행 중 머무를 숙소와 체크인·체크아웃 일정을 등록하세요.
  </p>


  {isHotelFormOpen && (
  <div className="mt-5 space-y-4">

    {/* 숙소 이름 */}
    <div>
      <label className="text-sm font-bold text-slate-600">
        숙소 이름
      </label>

      <input
        type="text"
        value={hotelName}
        onChange={(event) =>
          setHotelName(event.target.value)
        }
        placeholder="예: 신주쿠 그레이서리 호텔"
        className="mt-2 w-full rounded-xl border border-slate-200 p-3"
      />
    </div>

    {/* 숙소 위치 */}
    <div>
      <label className="text-sm font-bold text-slate-600">
        숙소 위치
      </label>

      <div className="mt-2 flex gap-2">
        <input
          type="text"
          value={hotelAddress}
          onChange={(event) =>
            setHotelAddress(event.target.value)
          }
          placeholder="숙소 주소 또는 지역명"
          className="min-w-0 flex-1 rounded-xl border border-slate-200 p-3"
        />

        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${hotelName} ${hotelAddress}`.trim()
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center rounded-xl bg-sky-50 px-4 text-sm font-bold text-sky-600"
        >
          지도 검색 ↗
        </a>
      </div>
    </div>

    {/* 체크인 및 체크아웃 날짜 */}
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

      <div>
        <label className="text-sm font-bold text-slate-600">
          체크인 날짜
        </label>

        <DatePicker
  locale="ko"
  selected={
    hotelCheckInDate
      ? new Date(`${hotelCheckInDate}T00:00:00`)
      : null
  }
  onChange={(date: Date | null) => {
    setHotelCheckInDate(
      date
        ? `${date.getFullYear()}-${String(
            date.getMonth() + 1
          ).padStart(2, "0")}-${String(
            date.getDate()
          ).padStart(2, "0")}`
        : ""
    );
  }}
  dateFormat="yyyy-MM-dd"
  dateFormatCalendar="yyyy년 M월"
  placeholderText="체크인 날짜 선택"
  calendarClassName="travel-calendar"
wrapperClassName="w-full"
  minDate={
    trip.startDate
      ? new Date(`${trip.startDate}T00:00:00`)
      : undefined
  }
  maxDate={
    trip.endDate
      ? new Date(`${trip.endDate}T00:00:00`)
      : undefined
  }
  selectsStart
  startDate={
    hotelCheckInDate
      ? new Date(`${hotelCheckInDate}T00:00:00`)
      : undefined
  }
  endDate={
    hotelCheckOutDate
      ? new Date(`${hotelCheckOutDate}T00:00:00`)
      : undefined
  }
  className="mt-2 w-full rounded-xl border border-slate-200 p-3"
/>
      </div>

      <div>
        <label className="text-sm font-bold text-slate-600">
          체크아웃 날짜
        </label>

        <DatePicker
  locale="ko"
  selected={
    hotelCheckOutDate
      ? new Date(`${hotelCheckOutDate}T00:00:00`)
      : null
  }
  onChange={(date: Date | null) => {
    setHotelCheckOutDate(
      date
        ? `${date.getFullYear()}-${String(
            date.getMonth() + 1
          ).padStart(2, "0")}-${String(
            date.getDate()
          ).padStart(2, "0")}`
        : ""
    );
  }}
  dateFormat="yyyy-MM-dd"
  dateFormatCalendar="yyyy년 M월"
  placeholderText="체크아웃 날짜 선택"
  calendarClassName="travel-calendar"
  minDate={
    hotelCheckInDate || trip.startDate
      ? new Date(
          `${hotelCheckInDate || trip.startDate}T00:00:00`
        )
      : undefined
  }
  maxDate={
    trip.endDate
      ? new Date(`${trip.endDate}T00:00:00`)
      : undefined
  }
  selectsEnd
  startDate={
    hotelCheckInDate
      ? new Date(`${hotelCheckInDate}T00:00:00`)
      : undefined
  }
  endDate={
    hotelCheckOutDate
      ? new Date(`${hotelCheckOutDate}T00:00:00`)
      : undefined
  }
  wrapperClassName="w-full"
  className="mt-2 w-full rounded-xl border border-slate-200 p-3"
/>
      </div>

    </div>

    {/* 체크인 및 체크아웃 시간 */}
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

      <div>
        <label className="text-sm font-bold text-slate-600">
          체크인 시간
        </label>

        <input
          type="time"
          value={hotelCheckInTime}
          onChange={(event) =>
            setHotelCheckInTime(event.target.value)
          }
          className="mt-2 w-full rounded-xl border border-slate-200 p-3"
        />
      </div>

      <div>
        <label className="text-sm font-bold text-slate-600">
          체크아웃 시간
        </label>

        <input
          type="time"
          value={hotelCheckOutTime}
          onChange={(event) =>
            setHotelCheckOutTime(event.target.value)
          }
          className="mt-2 w-full rounded-xl border border-slate-200 p-3"
        />
      </div>

    </div>

    {/* 숙박 비용 */}
    <div>
      <label className="text-sm font-bold text-slate-600">
        총 숙박 비용 (엔)
      </label>

      <input
        type="number"
        min={0}
        value={hotelCost}
        onChange={(event) =>
          setHotelCost(event.target.value)
        }
        placeholder="예: 45000"
        className="mt-2 w-full rounded-xl border border-slate-200 p-3"
      />
    </div>

    {/* 숙소 메모 */}
    <div>
      <label className="text-sm font-bold text-slate-600">
        메모
      </label>

      <textarea
        value={hotelMemo}
        onChange={(event) =>
          setHotelMemo(event.target.value)
        }
        placeholder="예약번호, 조식 여부, 짐 보관 등"
        rows={3}
        className="mt-2 w-full rounded-xl border border-slate-200 p-3"
      />
    </div>

    {/* 숙소 추가 버튼 */}
    <button
      type="button"
      onClick={addHotel}
      disabled={
        !validDates ||
        !hotelName.trim() ||
        !hotelCheckInDate ||
        !hotelCheckOutDate
      }
      className="w-full rounded-xl bg-sky-500 py-4 font-bold text-white transition hover:bg-sky-600 disabled:bg-slate-300"
    >
{editingHotelId ? "✓ 숙소 수정 완료" : "+ 숙소 일정 추가"}
</button>

{editingHotelId && (
  <button
    type="button"
    onClick={() => {
      setEditingHotelId(null);
      setHotelName("");
      setHotelAddress("");
      setHotelCheckInDate("");
      setHotelCheckOutDate("");
      setHotelCheckInTime("15:00");
      setHotelCheckOutTime("11:00");
      setHotelCost("");
      setHotelMemo("");
      setIsHotelFormOpen(false);
    }}
    className="mt-2 w-full rounded-xl bg-slate-100 py-3 font-bold text-slate-600 hover:bg-slate-200"
  >
    수정 취소
  </button>
)}

</div>
  )}
</div>

</>
)}

            </div>
          )}

{/* 여행 동선 지도 */}

{validDates && !isBudgetTab && (
  <PlannerMap
    selectedDay={selectedDay}
    schedule={currentSchedule}
  />
)}


        {/* 자동 저장 안내 */}

        <div className="mt-10 rounded-xl bg-sky-100 p-4 text-center text-sm text-sky-700">

          {!loaded
            ? "여행 정보를 불러오고 있습니다."
            : saveError
              ? "저장하지 못했습니다. 브라우저 설정을 확인해 주세요."
              : "✓ 여행 일정은 이 브라우저에 자동 저장됩니다."}

        </div>

      </section>

      <footer className="mt-12 bg-white py-10 text-center text-sm text-slate-500">
        © TRAVEL NOTE. All rights reserved.
      </footer>

    </main>
  );
}