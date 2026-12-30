
"use client";

import { useEffect, useState } from "react";

type ScheduleItem = {
  id: string;
  placeId: string;
  time: string;
};

type Trip = {
  title: string;
  startDate: string;
  endDate: string;
  schedule: Record<string, ScheduleItem[]>;
};

type AddToPlannerProps = {
  placeId: string;
  placeName: string;
};

function readTrip(): Trip | null {
  const saved = localStorage.getItem("travel-note-trip");
  if (!saved) return null;
  return JSON.parse(saved);
}

function getDayCount(trip: Trip | null) {
  if (!trip?.startDate || !trip?.endDate) return 0;

  const count =
    Math.floor(
      (new Date(trip.endDate).getTime() -
        new Date(trip.startDate).getTime()) /
        86400000
    ) + 1;

  return count > 0 && count <= 30 ? count : 0;
}

export default function AddToPlanner({
  placeId,
  placeName,
}: AddToPlannerProps) {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [selectedDay, setSelectedDay] = useState(1);
  const [visitTime, setVisitTime] = useState("09:00");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    try {
      setTrip(readTrip());
    } catch {
      setMessage("여행 정보를 불러오지 못했습니다.");
    }

    setLoaded(true);
  }, []);

  const dayCount = getDayCount(trip);

  const days = Array.from(
    { length: dayCount },
    (_, index) => index + 1
  );

  const getDayDate = (day: number) => {
    if (!trip?.startDate) return "";

    const date = new Date(trip.startDate);

    date.setUTCDate(
      date.getUTCDate() + day - 1
    );

    return date.toISOString().slice(0, 10);
  };

  const addToPlanner = () => {
    setSuccess(false);

    try {
      // 기존 일정을 보호하기 위해 최신 저장 정보 확인
      const currentTrip = readTrip();

      if (
        !currentTrip ||
        selectedDay > getDayCount(currentTrip) ||
        !visitTime
      ) {
        setTrip(currentTrip);
        setSelectedDay(1);
        setMessage("여행 기간과 방문 시간을 확인해 주세요.");
        return;
      }

      const currentSchedule =
        currentTrip.schedule[String(selectedDay)] || [];

      const duplicate = currentSchedule.some(
        (item) => item.placeId === placeId
      );

      if (duplicate) {
        setMessage(
          `DAY ${selectedDay}에 이미 등록된 관광지입니다.`
        );
        return;
      }

      const newItem: ScheduleItem = {
        id: crypto.randomUUID(),
        placeId,
        time: visitTime,
      };

      const updatedTrip: Trip = {
        ...currentTrip,
        schedule: {
          ...currentTrip.schedule,
          [String(selectedDay)]: [
            ...currentSchedule,
            newItem,
          ],
        },
      };

      localStorage.setItem(
        "travel-note-trip",
        JSON.stringify(updatedTrip)
      );

      setTrip(updatedTrip);
      setSuccess(true);

      setMessage(
        `DAY ${selectedDay} · ${visitTime} ${placeName} 추가 완료!`
      );
    } catch {
      setMessage(
        "일정을 저장하지 못했습니다. 브라우저 설정을 확인해 주세요."
      );
    }
  };

  return (
    <section className="mt-8 rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">

      <h2 className="text-2xl font-bold text-slate-800">
        📅 여행 일정에 추가
      </h2>

      <p className="mt-3 text-sm text-slate-500">
        {placeName}을 나만의 여행 일정에 추가해 보세요.
      </p>

      {!loaded ? (
        <p className="mt-6 text-sm text-slate-400">
          여행 정보를 불러오고 있습니다...
        </p>
      ) : dayCount === 0 ? (
        <div className="mt-6 rounded-xl bg-sky-50 p-5">

          <p className="font-bold text-sky-700">
            여행 기간을 먼저 설정해 주세요.
          </p>

          <p className="mt-2 text-sm text-slate-500">
            여행 플래너에서 출발일과 종료일을
            설정하면 관광지를 추가할 수 있습니다.
          </p>

          <a
            href="/planner"
            className="mt-4 inline-block rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white hover:bg-sky-600"
          >
            여행 플래너 설정하기 →
          </a>

        </div>
      ) : (
        <>

          <div className="mt-6 rounded-xl bg-sky-50 p-4">

            <p className="font-bold text-sky-600">
              ✈️ {trip?.title || "나의 여행"}
            </p>

            <p className="mt-2 text-sm text-slate-500">
              {trip?.startDate} ~ {trip?.endDate}
            </p>

          </div>

          <div className="mt-6">

            <label className="text-sm font-bold">
              방문 날짜
            </label>

            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">

              {days.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => {
                    setSelectedDay(day);
                    setMessage("");
                    setSuccess(false);
                  }}
                  className={`rounded-xl border p-4 text-center transition ${
                    selectedDay === day
                      ? "border-sky-500 bg-sky-500 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-sky-50"
                  }`}
                >

                  <p className="font-bold">
                    DAY {day}
                  </p>

                  <p className="mt-1 text-xs">
                    {getDayDate(day)}
                  </p>

                </button>
              ))}

            </div>

          </div>

          <div className="mt-6">

            <label
              htmlFor="planner-visit-time"
              className="text-sm font-bold"
            >
              방문 시간
            </label>

            <input
              id="planner-visit-time"
              type="time"
              value={visitTime}
              onChange={(event) => {
                setVisitTime(event.target.value);
                setMessage("");
                setSuccess(false);
              }}
              className="mt-3 block w-full rounded-xl border border-slate-200 p-4 font-bold text-sky-600"
            />

          </div>

          <button
            type="button"
            onClick={addToPlanner}
            disabled={!visitTime}
            className="mt-6 w-full rounded-xl bg-sky-500 py-4 font-bold text-white transition hover:bg-sky-600 disabled:bg-slate-300"
          >
            ＋ 여행 일정에 추가
          </button>

          {success && (
            <a
              href="/planner"
              className="mt-4 block rounded-xl border border-sky-500 bg-white py-4 text-center font-bold text-sky-600 hover:bg-sky-50"
            >
              📅 나의 여행 일정 확인하기 →
            </a>
          )}

        </>
      )}

      {message && (
        <div
          role="status"
          className={`mt-4 rounded-xl p-4 text-center text-sm font-bold ${
            success
              ? "bg-green-50 text-green-600"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {message}
        </div>
      )}

    </section>
  );
}
