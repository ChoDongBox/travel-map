'use client';

import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    kakao: any;
  }
}

export default function Home() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [infoText, setInfoText] = useState<string>('지도 및 데이터를 불러오는 중입니다...');

  useEffect(() => {
    const appKey = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;
    if (!appKey) {
      setInfoText('에러: .env.local 파일에서 NEXT_PUBLIC_KAKAO_MAP_KEY를 찾을 수 없습니다.');
      return;
    }

    // 카카오 스크립트 동적 생성
    const script = document.createElement('script');
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${appKey}&autoload=false&libraries=services`;
    script.async = true;

    script.onload = () => {
      window.kakao.maps.load(() => {
        if (!mapRef.current) return;

        const options = {
          center: new window.kakao.maps.LatLng(37.5665, 126.9780), // 서울 중심 좌표
          level: 8,
        };
        const map = new window.kakao.maps.Map(mapRef.current, options);

        // GeoJSON 파일 요청
        fetch('/hangjeongdong.geojson')
          .then((res) => {
            if (!res.ok) throw new Error('public/hangjeongdong.geojson 파일을 찾을 수 없습니다.');
            return res.json();
          })
          .then((geojson) => {
            console.log('GeoJSON 로드 성공:', geojson);
            setInfoText(''); // 안내 문구 제거 (지도 표시 준비 완료)

            const infowindow = new window.kakao.maps.InfoWindow({ removable: true });
            const bounds = new window.kakao.maps.LatLngBounds();

            geojson.features.forEach((feature: any) => {
              const geometry = feature.geometry;
              const properties = feature.properties;

              const makePath = (coordinates: any) => {
                return coordinates.map((coord: any) => {
                  const latLng = new window.kakao.maps.LatLng(coord[1], coord[0]);
                  bounds.extend(latLng);
                  return latLng;
                });
              };

              let paths: any[] = [];
              if (geometry.type === 'Polygon') {
                paths = [makePath(geometry.coordinates[0])];
              } else if (geometry.type === 'MultiPolygon') {
                paths = geometry.coordinates.map((coord: any) => makePath(coord[0]));
              }

              const polygon = new window.kakao.maps.Polygon({
                path: paths,
                strokeWeight: 1.5,
                strokeColor: '#004c80',
                strokeOpacity: 0.8,
                fillColor: '#007acc',
                fillOpacity: 0.3,
              });

              polygon.setMap(map);

              // 마우스 호버 효과
              window.kakao.maps.event.addListener(polygon, 'mouseover', () => {
                polygon.setOptions({ fillColor: '#ff4d4f', fillOpacity: 0.6 });
              });

              window.kakao.maps.event.addListener(polygon, 'mouseout', () => {
                polygon.setOptions({ fillColor: '#007acc', fillOpacity: 0.3 });
              });

              // 클릭 시 행정동 이름 팝업
              window.kakao.maps.event.addListener(polygon, 'click', (mouseEvent: any) => {
                const content = `<div style="padding:8px 12px;font-size:13px;font-weight:bold;color:#333;">${properties.adm_nm || '행정동'}</div>`;
                infowindow.setContent(content);
                infowindow.setPosition(mouseEvent.latLng);
                infowindow.open(map, polygon);
              });
            });

            // 모든 행정동 구역이 다 담기도록 지도 화면 범위 자동 맞춤
            if (!bounds.isEmpty()) {
              map.setBounds(bounds);
            }
          })
          .catch((err) => {
            console.error(err);
            setInfoText(`GeoJSON 오류: ${err.message}`);
          });
      });
    };

    script.onerror = () => {
      setInfoText('에러: 카카오 지도 SDK 스크립트를 불러오지 못했습니다.');
    };

    document.head.appendChild(script);
  }, []);

  return (
    <main style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      {infoText && (
        <div style={{
          position: 'absolute',
          top: 20,
          left: 20,
          zIndex: 999,
          background: 'rgba(0,0,0,0.75)',
          color: 'white',
          padding: '10px 16px',
          borderRadius: '8px',
          fontSize: '14px',
          fontWeight: 'bold'
        }}>
          {infoText}
        </div>
      )}
      <div 
        ref={mapRef} 
        style={{ width: '100%', height: '100%', minHeight: '100vh', backgroundColor: '#e5e7eb' }} 
      />
    </main>
  );
}