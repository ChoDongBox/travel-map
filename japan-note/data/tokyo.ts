
type TokyoPlace = {
    slug: string;
    name: string;
    english: string;
    area: string;
    category: string;
    image: string;
    description: string;
    station: string;
    latitude: number;
    longitude: number;
  };
  
  const places: TokyoPlace[] = [
    // =========================
    // 시부야
    // =========================
    {
      slug: "shibuya-crossing",
      name: "시부야 스크램블 교차로",
      english: "Shibuya Scramble Crossing",
      area: "시부야구 시부야",
      category: "거리 · 랜드마크",
      image: "/japan_tokyo_shibuya-crossing.jpg",
      description: "수많은 사람들이 동시에 횡단하는 도쿄의 대표적인 교차로입니다.",
      station: "시부야역",
      latitude: 35.6595,
      longitude: 139.7005,
    },
    {
      slug: "hachiko",
      name: "하치코 동상",
      english: "Hachiko Statue",
      area: "시부야구 시부야",
      category: "동상 · 랜드마크",
      image: "/japan_tokyo_hachiko.jpg",
      description: "충견 하치코를 기념하는 동상으로 시부야의 대표적인 만남의 장소입니다.",
      station: "시부야역",
      latitude: 35.6591,
      longitude: 139.7006,
    },
    {
      slug: "shibuya-parco",
      name: "시부야 파르코",
      english: "Shibuya PARCO",
      area: "시부야구 시부야",
      category: "쇼핑 · 캐릭터",
      image: "/japan_tokyo_shibuya-parco.jpg",
      description: "포켓몬센터, 닌텐도 도쿄 등 다양한 캐릭터 매장과 패션 브랜드가 입점한 복합 쇼핑몰입니다.",
      station: "시부야역",
      latitude: 35.6621,
      longitude: 139.6988,
    },
    {
      slug: "miyashita-park",
      name: "미야시타 파크",
      english: "MIYASHITA PARK",
      area: "시부야구 시부야",
      category: "공원 · 쇼핑",
      image: "/japan_tokyo_miyashita-park.jpg",
      description: "쇼핑몰과 음식점, 옥상 공원이 결합된 시부야의 복합문화공간입니다.",
      station: "시부야역",
      latitude: 35.6623,
      longitude: 139.7014,
    },
  
    // =========================
    // 아키하바라
    // =========================
    {
      slug: "akihabara-electric-town",
      name: "아키하바라 전자상가",
      english: "Akihabara Electric Town",
      area: "치요다구 아키하바라",
      category: "전자상가 · 애니메이션",
      image: "/japan_tokyo_akihabara-electric-town.jpg",
      description: "전자제품과 게임, 애니메이션 관련 상품을 만나볼 수 있는 대표적인 상업지역입니다.",
      station: "아키하바라역",
      latitude: 35.6985,
      longitude: 139.7710,
    },
    {
      slug: "radio-kaikan",
      name: "아키하바라 라디오회관",
      english: "Akihabara Radio Kaikan",
      area: "치요다구 아키하바라",
      category: "피규어 · 캐릭터",
      image: "/japan_tokyo_radio-kaikan.jpg",
      description: "피규어와 트레이딩 카드, 애니메이션 굿즈 전문 매장이 모여 있는 건물입니다.",
      station: "아키하바라역",
      latitude: 35.6983,
      longitude: 139.7712,
    },
    {
      slug: "mandarake",
      name: "만다라케 콤플렉스",
      english: "Mandarake Complex",
      area: "치요다구 아키하바라",
      category: "애니메이션 · 피규어",
      image: "/japan_tokyo_mandarake.jpg",
      description: "중고 만화책과 희귀 피규어, 다양한 캐릭터 상품을 판매하는 전문점입니다.",
      station: "아키하바라역",
      latitude: 35.7000,
      longitude: 139.7700,
    },
    {
      slug: "kanda-myojin",
      name: "간다묘진",
      english: "Kanda Myojin Shrine",
      area: "치요다구 아키하바라",
      category: "신사 · 역사 · 문화",
      image: "/japan_tokyo_kanda-myojin.jpg",
      description: "오랜 역사를 간직한 신사로 전통문화와 현대 서브컬처를 함께 경험할 수 있습니다.",
      station: "오차노미즈역",
      latitude: 35.7019,
      longitude: 139.7679,
    },
  
    // =========================
    // 긴자
    // =========================
    {
      slug: "ginza-six",
      name: "긴자식스",
      english: "GINZA SIX",
      area: "주오구 긴자",
      category: "쇼핑 · 복합문화시설",
      image: "/japan_tokyo_ginza-six.jpg",
      description: "고급 패션 브랜드와 예술 작품, 레스토랑을 만나볼 수 있는 복합 쇼핑시설입니다.",
      station: "긴자역",
      latitude: 35.6696,
      longitude: 139.7640,
    },
    {
      slug: "wako",
      name: "긴자 와코",
      english: "Ginza Wako",
      area: "주오구 긴자",
      category: "쇼핑 · 랜드마크",
      image: "/japan_tokyo_wako.jpg",
      description: "시계탑으로 유명한 긴자의 상징적인 건축물입니다.",
      station: "긴자역",
      latitude: 35.6717,
      longitude: 139.7650,
    },
    {
      slug: "kabukiza",
      name: "가부키자",
      english: "Kabukiza Theatre",
      area: "주오구 긴자",
      category: "공연 · 전통문화",
      image: "/japan_tokyo_kabukiza.jpg",
      description: "일본의 전통 공연예술인 가부키를 관람할 수 있는 대표적인 극장입니다.",
      station: "히가시긴자역",
      latitude: 35.6695,
      longitude: 139.7677,
    },
    {
      slug: "tokyu-plaza-ginza",
      name: "도큐 플라자 긴자",
      english: "Tokyu Plaza Ginza",
      area: "주오구 긴자",
      category: "쇼핑 · 건축",
      image: "/japan_tokyo_tokyu-plaza-ginza.jpg",
      description: "독특한 유리 외관으로 알려진 긴자의 상업시설입니다.",
      station: "긴자역",
      latitude: 35.6720,
      longitude: 139.7639,
    },
  
    // =========================
    // 하라주쿠
    // =========================
    {
      slug: "meiji-jingu",
      name: "메이지 신궁",
      english: "Meiji Jingu",
      area: "시부야구 하라주쿠",
      category: "신사 · 자연 · 역사",
      image: "/japan_tokyo_meiji-jingu.jpg",
      description: "울창한 숲과 전통적인 신사 건축을 감상할 수 있는 도쿄의 대표적인 명소입니다.",
      station: "하라주쿠역",
      latitude: 35.6764,
      longitude: 139.6993,
    },
    {
      slug: "takeshita-street",
      name: "다케시타 거리",
      english: "Takeshita Street",
      area: "시부야구 하라주쿠",
      category: "패션 · 쇼핑 · 디저트",
      image: "/japan_tokyo_takeshita-street.jpg",
      description: "개성 있는 패션 매장과 다양한 디저트 가게가 모여 있는 하라주쿠의 대표 거리입니다.",
      station: "하라주쿠역",
      latitude: 35.6715,
      longitude: 139.7043,
    },
    {
      slug: "omotesando-hills",
      name: "오모테산도 힐즈",
      english: "Omotesando Hills",
      area: "시부야구 하라주쿠",
      category: "쇼핑 · 건축",
      image: "/japan_tokyo_omotesando-hills.jpg",
      description: "안도 다다오가 설계한 건축물로 다양한 패션 브랜드와 상업시설이 자리하고 있습니다.",
      station: "오모테산도역",
      latitude: 35.6678,
      longitude: 139.7084,
    },
    {
      slug: "yoyogi-park",
      name: "요요기 공원",
      english: "Yoyogi Park",
      area: "시부야구 하라주쿠",
      category: "공원 · 자연 · 휴양",
      image: "/japan_tokyo_yoyogi-park.jpg",
      description: "도심 속에서 산책과 휴식을 즐길 수 있는 넓은 녹지공원입니다.",
      station: "하라주쿠역",
      latitude: 35.6717,
      longitude: 139.6949,
    },
  
    // =========================
    // 아사쿠사
    // =========================
    {
      slug: "kaminarimon",
      name: "가미나리몬",
      english: "Kaminarimon Gate",
      area: "다이토구 아사쿠사",
      category: "역사 · 랜드마크",
      image: "/japan_tokyo_kaminarimon.jpg",
      description: "거대한 붉은 등으로 유명한 센소지의 대표적인 입구입니다.",
      station: "아사쿠사역",
      latitude: 35.7111,
      longitude: 139.7964,
    },
    {
      slug: "nakamise",
      name: "나카미세 거리",
      english: "Nakamise Shopping Street",
      area: "다이토구 아사쿠사",
      category: "전통시장 · 쇼핑",
      image: "/japan_tokyo_nakamise.jpg",
      description: "센소지로 이어지는 거리에서 전통 간식과 기념품을 만나볼 수 있습니다.",
      station: "아사쿠사역",
      latitude: 35.7126,
      longitude: 139.7966,
    },
    {
      slug: "hanayashiki",
      name: "아사쿠사 하나야시키",
      english: "Asakusa Hanayashiki",
      area: "다이토구 아사쿠사",
      category: "테마파크 · 체험",
      image: "/japan_tokyo_hanayashiki.jpg",
      description: "오랜 역사를 지닌 일본의 놀이공원으로 복고풍 분위기를 느낄 수 있습니다.",
      station: "아사쿠사역",
      latitude: 35.7154,
      longitude: 139.7947,
    },
    {
      slug: "sumida-park",
      name: "스미다 공원",
      english: "Sumida Park",
      area: "다이토구 아사쿠사",
      category: "공원 · 산책",
      image: "/japan_tokyo_sumida-park.jpg",
      description: "스미다강을 따라 산책하며 도쿄 스카이트리의 풍경을 감상할 수 있는 공원입니다.",
      station: "아사쿠사역",
      latitude: 35.7140,
      longitude: 139.8000,
    },
  
    // =========================
    // 오다이바
    // =========================
    {
      slug: "rainbow-bridge",
      name: "레인보우 브리지",
      english: "Rainbow Bridge",
      area: "미나토구 오다이바",
      category: "랜드마크 · 야경",
      image: "/japan_tokyo_rainbow-bridge.jpg",
      description: "도쿄만을 가로지르는 다리로 오다이바의 대표적인 야경 명소입니다.",
      station: "오다이바카이힌코엔역",
      latitude: 35.6365,
      longitude: 139.7633,
    },
    {
      slug: "unicorn-gundam",
      name: "유니콘 건담",
      english: "Unicorn Gundam Statue",
      area: "고토구 오다이바",
      category: "애니메이션 · 랜드마크",
      image: "/japan_tokyo_unicorn-gundam.jpg",
      description: "다이버시티 도쿄 플라자 앞에 설치된 실물 크기의 유니콘 건담 조형물입니다.",
      station: "다이바역",
      latitude: 35.6245,
      longitude: 139.7756,
    },
    {
      slug: "fuji-tv",
      name: "후지TV 본사",
      english: "Fuji Television Headquarters",
      area: "미나토구 오다이바",
      category: "건축 · 전망대",
      image: "/japan_tokyo_fuji-tv.jpg",
      description: "독특한 구체 형태의 전망시설로 알려진 오다이바의 방송국 건물입니다.",
      station: "다이바역",
      latitude: 35.6267,
      longitude: 139.7740,
    },
    {
      slug: "odaiba-seaside-park",
      name: "오다이바 해변공원",
      english: "Odaiba Seaside Park",
      area: "미나토구 오다이바",
      category: "공원 · 해안 · 야경",
      image: "/japan_tokyo_odaiba-seaside-park.jpg",
      description: "도쿄만과 레인보우 브리지의 풍경을 감상하며 산책할 수 있는 해변공원입니다.",
      station: "오다이바카이힌코엔역",
      latitude: 35.6302,
      longitude: 139.7752,
    },
    {
      slug: "statue-of-liberty",
      name: "오다이바 자유의 여신상",
      english: "Odaiba Statue of Liberty",
      area: "미나토구 오다이바",
      category: "조형물 · 랜드마크",
      image: "/japan_tokyo_statue-of-liberty.jpg",
      description: "레인보우 브리지를 배경으로 사진을 촬영하기 좋은 오다이바의 명소입니다.",
      station: "다이바역",
      latitude: 35.6279,
      longitude: 139.7719,
    },
  
    // =========================
    // 롯폰기
    // =========================
    {
      slug: "roppongi-hills",
      name: "롯폰기 힐즈",
      english: "Roppongi Hills",
      area: "미나토구 롯폰기",
      category: "쇼핑 · 복합문화시설",
      image: "/japan_tokyo_roppongi-hills.jpg",
      description: "쇼핑과 예술, 전망시설을 함께 즐길 수 있는 대규모 복합문화공간입니다.",
      station: "롯폰기역",
      latitude: 35.6605,
      longitude: 139.7292,
    },
    {
      slug: "mori-art-museum",
      name: "모리 미술관",
      english: "Mori Art Museum",
      area: "미나토구 롯폰기",
      category: "미술관 · 현대미술",
      image: "/japan_tokyo_mori-art-museum.jpg",
      description: "롯폰기 힐즈에 위치한 현대미술 전문 미술관입니다.",
      station: "롯폰기역",
      latitude: 35.6605,
      longitude: 139.7292,
    },
    {
      slug: "tokyo-city-view",
      name: "도쿄 시티뷰",
      english: "Tokyo City View",
      area: "미나토구 롯폰기",
      category: "전망대 · 야경",
      image: "/japan_tokyo_city-view.jpg",
      description: "롯폰기 힐즈에서 도쿄타워와 도심의 전경을 감상할 수 있는 전망대입니다.",
      station: "롯폰기역",
      latitude: 35.6605,
      longitude: 139.7292,
    },
    {
      slug: "tokyo-midtown",
      name: "도쿄 미드타운",
      english: "Tokyo Midtown",
      area: "미나토구 롯폰기",
      category: "쇼핑 · 문화 · 공원",
      image: "/japan_tokyo_midtown.jpg",
      description: "쇼핑시설과 미술관, 녹지공간이 어우러진 복합문화시설입니다.",
      station: "롯폰기역",
      latitude: 35.6658,
      longitude: 139.7310,
    },
    {
      slug: "national-art-center",
      name: "국립신미술관",
      english: "The National Art Center Tokyo",
      area: "미나토구 롯폰기",
      category: "미술관 · 건축",
      image: "/japan_tokyo_national-art-center.jpg",
      description: "물결 모양의 유리 외관이 인상적이며 다양한 기획전시를 개최하는 미술관입니다.",
      station: "노기자카역",
      latitude: 35.6653,
      longitude: 139.7264,
    },
  
    // =========================
    // 도쿄역
    // =========================
    {
      slug: "tokyo-station",
      name: "도쿄역",
      english: "Tokyo Station",
      area: "치요다구 도쿄역 마루노우치",
      category: "교통 · 역사 · 건축",
      image: "/japan_tokyo_tokyo-station.jpg",
      description: "붉은 벽돌 건축물이 인상적인 일본의 대표적인 철도역입니다.",
      station: "도쿄역",
      latitude: 35.6812,
      longitude: 139.7671,
    },
    {
      slug: "character-street",
      name: "도쿄 캐릭터 스트리트",
      english: "Tokyo Character Street",
      area: "치요다구 도쿄역",
      category: "쇼핑 · 캐릭터",
      image: "/japan_tokyo_character-street.jpg",
      description: "포켓몬과 다양한 일본 애니메이션 캐릭터 상품을 만나볼 수 있는 쇼핑거리입니다.",
      station: "도쿄역",
      latitude: 35.6815,
      longitude: 139.7679,
    },
    {
      slug: "kitte",
      name: "KITTE 마루노우치",
      english: "KITTE Marunouchi",
      area: "치요다구 도쿄역 마루노우치",
      category: "쇼핑 · 전망",
      image: "/japan_tokyo_kitte.jpg",
      description: "옛 중앙우체국 건물을 활용한 복합 쇼핑시설로 도쿄역을 감상하기 좋은 공간입니다.",
      station: "도쿄역",
      latitude: 35.6799,
      longitude: 139.7658,
    },
    {
      slug: "marunouchi",
      name: "마루노우치 거리",
      english: "Marunouchi",
      area: "치요다구 도쿄역 마루노우치",
      category: "거리 · 쇼핑 · 야경",
      image: "/japan_tokyo_marunouchi.jpg",
      description: "고급 상점과 아름다운 가로수길이 어우러진 도쿄의 중심 업무지역입니다.",
      station: "도쿄역",
      latitude: 35.6805,
      longitude: 139.7639,
    },
    {
      slug: "imperial-palace",
      name: "도쿄 황거",
      english: "Tokyo Imperial Palace",
      area: "치요다구 도쿄역",
      category: "역사 · 문화 · 산책",
      image: "/japan_tokyo_imperial-palace.jpg",
      description: "일본 황실의 거처로 주변의 공개된 정원과 역사적인 경관을 감상할 수 있습니다.",
      station: "오테마치역",
      latitude: 35.6852,
      longitude: 139.7528,
    },
  
    // =========================
    // 미타카 · 기치조지
    // =========================
    {
      slug: "inokashira-park",
      name: "이노카시라 공원",
      english: "Inokashira Park",
      area: "미타카시 미타카",
      category: "공원 · 자연 · 산책",
      image: "/japan_tokyo_inokashira-park.jpg",
      description: "넓은 연못과 아름다운 자연경관을 즐길 수 있는 공원으로 지브리 미술관과 함께 방문하기 좋습니다.",
      station: "기치조지역",
      latitude: 35.7001,
      longitude: 139.5735,
    },
    {
      slug: "inokashira-zoo",
      name: "이노카시라 자연문화원",
      english: "Inokashira Park Zoo",
      area: "무사시노시 기치조지",
      category: "동물원 · 자연 · 체험",
      image: "/japan_tokyo_inokashira-zoo.jpg",
      description: "다양한 동물과 자연환경을 관찰할 수 있는 이노카시라 공원 인근의 동물원입니다.",
      station: "기치조지역",
      latitude: 35.7005,
      longitude: 139.5702,
    },
    {
      slug: "harmonica-yokocho",
      name: "하모니카 요코초",
      english: "Harmonica Yokocho",
      area: "무사시노시 기치조지",
      category: "골목 · 전통시장",
      image: "/japan_tokyo_harmonica-yokocho.jpg",
      description: "작은 음식점과 상점이 모여 있는 기치조지의 전통적인 골목 상권입니다.",
      station: "기치조지역",
      latitude: 35.7030,
      longitude: 139.5797,
    },
  ];
  
  
type PlaceDetails = {
    duration: string;
    address: string;
    hours: string;
    closed: string;
    price: string;
    reservation: string;
    access: string;
    bestTime: string;
    nearby: string;
    website: string;
  };
  
  const details: Record<string, PlaceDetails> = {
  
    // =========================
    // 시부야
    // =========================
  
    "shibuya-crossing": {
      duration: "약 10~20분",
      address: "東京都渋谷区道玄坂2丁目",
      hours: "상시 관람 가능",
      closed: "없음",
      price: "무료",
      reservation: "예약 불필요",
      access: "JR 시부야역 하치코 출구",
      bestTime: "오후~저녁",
      nearby: "하치코 동상, 시부야 스카이, 시부야 파르코",
      website: "https://www.gotokyo.org/",
    },
  
    "hachiko": {
      duration: "약 10~15분",
      address: "東京都渋谷区道玄坂2-1",
      hours: "상시 관람 가능",
      closed: "없음",
      price: "무료",
      reservation: "예약 불필요",
      access: "JR 시부야역 하치코 출구",
      bestTime: "비교적 한적한 오전",
      nearby: "시부야 스크램블 교차로, 시부야 스카이",
      website: "https://www.gotokyo.org/",
    },
  
    "shibuya-parco": {
      duration: "약 1~2시간",
      address: "東京都渋谷区宇田川町15-1",
      hours: "매장별 운영시간 확인",
      closed: "시설별 휴관 일정 확인",
      price: "입장 무료",
      reservation: "일부 매장 및 행사 별도",
      access: "시부야역에서 도보 약 5~10분",
      bestTime: "개점 직후",
      nearby: "포켓몬센터 시부야, 닌텐도 도쿄, 미야시타 파크",
      website: "https://shibuya.parco.jp/",
    },
  
    "miyashita-park": {
      duration: "약 30분~1시간",
      address: "東京都渋谷区神宮前6-20-10",
      hours: "공원 및 매장별 운영시간 확인",
      closed: "시설별 상이",
      price: "일반 입장 무료",
      reservation: "일부 체험시설 별도",
      access: "시부야역에서 도보 약 5분",
      bestTime: "오후~저녁",
      nearby: "시부야 파르코, 스크램블 교차로",
      website: "https://www.miyashita-park.tokyo/",
    },
  
    // =========================
    // 아키하바라
    // =========================
  
    "akihabara-electric-town": {
      duration: "약 2~3시간",
      address: "東京都千代田区外神田周辺",
      hours: "매장별 운영시간 상이",
      closed: "매장별 상이",
      price: "거리 관람 무료",
      reservation: "예약 불필요",
      access: "JR 아키하바라역 전자상가 출구",
      bestTime: "오전 11시 이후",
      nearby: "라디오회관, 만다라케, 간다묘진",
      website: "https://www.gotokyo.org/",
    },
  
    "radio-kaikan": {
      duration: "약 1~2시간",
      address: "東京都千代田区外神田1-15-16",
      hours: "매장별 운영시간 확인",
      closed: "시설 일정 확인",
      price: "입장 무료",
      reservation: "예약 불필요",
      access: "아키하바라역 전자상가 출구 인근",
      bestTime: "오전~오후",
      nearby: "아키하바라 전자상가, 만다라케",
      website: "https://www.akihabara-radiokaikan.co.jp/",
    },
  
    "mandarake": {
      duration: "약 1~2시간",
      address: "東京都千代田区外神田3-11-12",
      hours: "공식 홈페이지 운영시간 확인",
      closed: "공식 일정 확인",
      price: "입장 무료",
      reservation: "예약 불필요",
      access: "아키하바라역에서 도보 약 5~10분",
      bestTime: "오후",
      nearby: "라디오회관, 아키하바라 전자상가",
      website: "https://www.mandarake.co.jp/",
    },
  
    "kanda-myojin": {
      duration: "약 30~60분",
      address: "東京都千代田区外神田2-16-2",
      hours: "경내 및 수여소 시간 상이",
      closed: "행사 일정 확인",
      price: "경내 무료",
      reservation: "일반 참배 예약 불필요",
      access: "오차노미즈역에서 도보",
      bestTime: "오전",
      nearby: "아키하바라 전자상가",
      website: "https://www.kandamyoujin.or.jp/",
    },
  
    // =========================
    // 긴자
    // =========================
  
    "ginza-six": {
      duration: "약 1~2시간",
      address: "東京都中央区銀座6-10-1",
      hours: "매장 및 정원별 상이",
      closed: "시설 일정 확인",
      price: "입장 무료",
      reservation: "일부 시설 별도",
      access: "긴자역에서 도보",
      bestTime: "오후",
      nearby: "긴자 와코, 가부키자",
      website: "https://ginza6.tokyo/",
    },
  
    "wako": {
      duration: "약 20~40분",
      address: "東京都中央区銀座4-5-11",
      hours: "매장 운영시간 확인",
      closed: "시설 일정 확인",
      price: "외관 관람 무료",
      reservation: "예약 불필요",
      access: "긴자역 인근",
      bestTime: "낮~저녁",
      nearby: "긴자식스, 가부키자",
      website: "https://www.wako.co.jp/",
    },
  
    "kabukiza": {
      duration: "외관 약 20분, 공연별 상이",
      address: "東京都中央区銀座4-12-15",
      hours: "공연 일정에 따름",
      closed: "공연 일정에 따름",
      price: "외관 무료, 공연 유료",
      reservation: "공연 사전 예매 권장",
      access: "히가시긴자역 인근",
      bestTime: "공연 시작 전",
      nearby: "긴자식스, 긴자 와코",
      website: "https://www.kabuki-bito.jp/",
    },
  
    "tokyu-plaza-ginza": {
      duration: "약 30~60분",
      address: "東京都中央区銀座5-2-1",
      hours: "시설 운영 현황 확인",
      closed: "시설 일정 확인",
      price: "공용 공간 입장 무료 여부 확인",
      reservation: "시설별 상이",
      access: "긴자역 인근",
      bestTime: "오후",
      nearby: "긴자 와코, 긴자식스",
      website: "https://www.gotokyo.org/",
    },
  
    // =========================
    // 하라주쿠
    // =========================
  
    "meiji-jingu": {
      duration: "약 1~2시간",
      address: "東京都渋谷区代々木神園町1-1",
      hours: "일출 및 일몰에 따라 개폐",
      closed: "행사 일정 확인",
      price: "일반 참배 무료, 일부 시설 유료",
      reservation: "일반 참배 예약 불필요",
      access: "하라주쿠역에서 도보",
      bestTime: "오전",
      nearby: "요요기 공원, 다케시타 거리",
      website: "https://www.meijijingu.or.jp/",
    },
  
    "takeshita-street": {
      duration: "약 30분~1시간",
      address: "東京都渋谷区神宮前1丁目",
      hours: "거리 상시, 매장별 상이",
      closed: "매장별 상이",
      price: "거리 관람 무료",
      reservation: "예약 불필요",
      access: "JR 하라주쿠역 앞",
      bestTime: "평일 오전~오후",
      nearby: "메이지 신궁, 오모테산도 힐즈",
      website: "https://www.gotokyo.org/",
    },
  
    "omotesando-hills": {
      duration: "약 30~90분",
      address: "東京都渋谷区神宮前4-12-10",
      hours: "매장별 운영시간 상이",
      closed: "시설 일정 확인",
      price: "입장 무료",
      reservation: "일부 시설 별도",
      access: "오모테산도역에서 도보",
      bestTime: "오후",
      nearby: "다케시타 거리",
      website: "https://www.omotesandohills.com/",
    },
  
    "yoyogi-park": {
      duration: "약 30~90분",
      address: "東京都渋谷区代々木神園町2-1",
      hours: "일반 공원 상시 개방",
      closed: "일부 시설 별도",
      price: "무료",
      reservation: "예약 불필요",
      access: "하라주쿠역에서 도보",
      bestTime: "오전~오후",
      nearby: "메이지 신궁",
      website: "https://www.tokyo-park.or.jp/",
    },
  
    // =========================
    // 아사쿠사
    // =========================
  
    "kaminarimon": {
      duration: "약 10~20분",
      address: "東京都台東区浅草2-3-1",
      hours: "외부 상시 관람 가능",
      closed: "없음",
      price: "무료",
      reservation: "예약 불필요",
      access: "아사쿠사역에서 도보",
      bestTime: "이른 오전",
      nearby: "센소지, 나카미세 거리",
      website: "https://www.senso-ji.jp/",
    },
  
    "nakamise": {
      duration: "약 30분~1시간",
      address: "東京都台東区浅草1丁目周辺",
      hours: "매장별 운영시간 상이",
      closed: "매장별 상이",
      price: "거리 관람 무료",
      reservation: "예약 불필요",
      access: "아사쿠사역에서 도보",
      bestTime: "오전~오후",
      nearby: "센소지, 가미나리몬",
      website: "https://www.gotokyo.org/",
    },
  
    "hanayashiki": {
      duration: "약 2~3시간",
      address: "東京都台東区浅草2-28-1",
      hours: "방문일별 공식 일정 확인",
      closed: "공식 휴원 일정 확인",
      price: "입장 및 놀이기구 유료",
      reservation: "티켓 사전 확인 권장",
      access: "아사쿠사역에서 도보",
      bestTime: "개장 직후",
      nearby: "센소지, 나카미세 거리",
      website: "https://www.hanayashiki.net/",
    },
  
    "sumida-park": {
      duration: "약 30분~1시간",
      address: "東京都台東区花川戸周辺",
      hours: "일반 공원 상시 개방",
      closed: "일부 시설 별도",
      price: "무료",
      reservation: "예약 불필요",
      access: "아사쿠사역에서 도보",
      bestTime: "오후~일몰",
      nearby: "센소지, 도쿄 스카이트리",
      website: "https://www.gotokyo.org/",
    },
  
    // =========================
    // 오다이바
    // =========================
  
    "rainbow-bridge": {
      duration: "약 30분~1시간",
      address: "東京都港区芝浦・台場",
      hours: "전망 장소별 상이",
      closed: "보행로 운영 일정 확인",
      price: "외부 조망 무료",
      reservation: "예약 불필요",
      access: "오다이바 해변공원에서 조망",
      bestTime: "일몰~야경",
      nearby: "오다이바 해변공원, 자유의 여신상",
      website: "https://www.gotokyo.org/",
    },
  
    "unicorn-gundam": {
      duration: "약 20~40분",
      address: "東京都江東区青海1-1-10",
      hours: "외부 관람, 연출 일정 확인",
      closed: "시설 일정 확인",
      price: "외부 관람 무료",
      reservation: "예약 불필요",
      access: "다이바역에서 도보",
      bestTime: "저녁",
      nearby: "다이버시티 도쿄 플라자, 후지TV",
      website: "https://www.unicorn-gundam-statue.jp/",
    },
  
    "fuji-tv": {
      duration: "약 30~90분",
      address: "東京都港区台場2-4-8",
      hours: "공개 시설별 운영시간 상이",
      closed: "공식 일정 확인",
      price: "외관 무료, 전망시설 유료",
      reservation: "시설별 확인",
      access: "다이바역에서 도보",
      bestTime: "오후",
      nearby: "자유의 여신상, 오다이바 해변공원",
      website: "https://www.fujitv.co.jp/",
    },
  
    "odaiba-seaside-park": {
      duration: "약 30~90분",
      address: "東京都港区台場1丁目",
      hours: "일반 공원 상시 개방",
      closed: "일부 시설 별도",
      price: "무료",
      reservation: "예약 불필요",
      access: "오다이바카이힌코엔역에서 도보",
      bestTime: "일몰",
      nearby: "레인보우 브리지, 자유의 여신상",
      website: "https://www.tptc.co.jp/",
    },
  
    "statue-of-liberty": {
      duration: "약 10~20분",
      address: "東京都港区台場1丁目",
      hours: "외부 상시 관람 가능",
      closed: "없음",
      price: "무료",
      reservation: "예약 불필요",
      access: "다이바역에서 도보",
      bestTime: "일몰",
      nearby: "오다이바 해변공원, 후지TV",
      website: "https://www.gotokyo.org/",
    },
  
    // =========================
    // 롯폰기
    // =========================
  
    "roppongi-hills": {
      duration: "약 1~2시간",
      address: "東京都港区六本木6-10-1",
      hours: "시설별 운영시간 상이",
      closed: "시설별 상이",
      price: "공용 공간 무료, 일부 시설 유료",
      reservation: "시설별 확인",
      access: "롯폰기역에서 도보",
      bestTime: "오후~저녁",
      nearby: "모리 미술관, 도쿄 시티뷰",
      website: "https://www.roppongihills.com/",
    },
  
    "mori-art-museum": {
      duration: "약 1~2시간",
      address: "東京都港区六本木6-10-1",
      hours: "전시별 공식 일정 확인",
      closed: "전시 교체 기간 등",
      price: "전시별 입장료 상이",
      reservation: "사전 예매 권장",
      access: "롯폰기 힐즈 모리타워",
      bestTime: "오후",
      nearby: "도쿄 시티뷰, 롯폰기 힐즈",
      website: "https://www.mori.art.museum/",
    },
  
    "tokyo-city-view": {
      duration: "약 1~2시간",
      address: "東京都港区六本木6-10-1",
      hours: "공식 운영 일정 확인",
      closed: "시설 일정 확인",
      price: "유료, 방문일별 요금 확인",
      reservation: "사전 예매 권장",
      access: "롯폰기 힐즈 모리타워",
      bestTime: "일몰 전",
      nearby: "모리 미술관, 롯폰기 힐즈",
      website: "https://tcv.roppongihills.com/",
    },
  
    "tokyo-midtown": {
      duration: "약 1~2시간",
      address: "東京都港区赤坂9-7-1",
      hours: "시설별 운영시간 상이",
      closed: "시설별 상이",
      price: "공용 공간 무료",
      reservation: "일부 시설 별도",
      access: "롯폰기역 인근",
      bestTime: "오후~저녁",
      nearby: "국립신미술관",
      website: "https://www.tokyo-midtown.com/",
    },
  
    "national-art-center": {
      duration: "약 1~2시간",
      address: "東京都港区六本木7-22-2",
      hours: "전시별 공식 일정 확인",
      closed: "통상 화요일, 예외 일정 확인",
      price: "건물 입장 무료, 전시별 상이",
      reservation: "전시별 확인",
      access: "노기자카역 인근",
      bestTime: "오전~오후",
      nearby: "도쿄 미드타운",
      website: "https://www.nact.jp/",
    },
  
    // =========================
    // 도쿄역
    // =========================
  
    "tokyo-station": {
      duration: "약 30분~1시간",
      address: "東京都千代田区丸の内1-9-1",
      hours: "역 및 시설별 상이",
      closed: "시설별 상이",
      price: "역 외관 관람 무료",
      reservation: "예약 불필요",
      access: "JR 도쿄역 마루노우치 출구",
      bestTime: "저녁 및 야경 시간대",
      nearby: "KITTE, 마루노우치 거리",
      website: "https://www.jreast.co.jp/",
    },
  
    "character-street": {
      duration: "약 1~2시간",
      address: "東京都千代田区丸の内1-9-1 東京駅一番街",
      hours: "매장별 운영시간 확인",
      closed: "시설 일정 확인",
      price: "입장 무료",
      reservation: "일부 매장 및 행사 별도",
      access: "도쿄역 야에스 지하",
      bestTime: "개점 직후",
      nearby: "도쿄역, KITTE",
      website: "https://www.tokyoeki-1bangai.co.jp/",
    },
  
    "kitte": {
      duration: "약 30~90분",
      address: "東京都千代田区丸の内2-7-2",
      hours: "매장 및 옥상별 상이",
      closed: "시설 일정 확인",
      price: "입장 무료",
      reservation: "일부 시설 별도",
      access: "마루노우치 남쪽 출구 인근",
      bestTime: "오후~저녁",
      nearby: "도쿄역, 마루노우치 거리",
      website: "https://marunouchi.jp-kitte.jp/",
    },
  
    "marunouchi": {
      duration: "약 30분~1시간",
      address: "東京都千代田区丸の内仲通り周辺",
      hours: "거리 상시, 매장별 상이",
      closed: "매장별 상이",
      price: "거리 관람 무료",
      reservation: "예약 불필요",
      access: "도쿄역 마루노우치 출구",
      bestTime: "오후~저녁",
      nearby: "KITTE, 도쿄 황거",
      website: "https://www.marunouchi.com/",
    },
  
    "imperial-palace": {
      duration: "약 1~2시간",
      address: "東京都千代田区千代田1-1周辺",
      hours: "공개 구역별 운영시간 상이",
      closed: "공개 구역별 일정 확인",
      price: "외원 무료, 공개 구역별 확인",
      reservation: "일반 참관은 공식 안내 확인",
      access: "오테마치역에서 도보",
      bestTime: "오전",
      nearby: "마루노우치 거리, 도쿄역",
      website: "https://www.kunaicho.go.jp/",
    },
  
    // =========================
    // 미타카 · 기치조지
    // =========================
  
    "inokashira-park": {
      duration: "약 1~2시간",
      address: "東京都武蔵野市御殿山・三鷹市井の頭周辺",
      hours: "일반 공원 상시 개방",
      closed: "일부 시설 별도",
      price: "공원 무료, 보트 유료",
      reservation: "예약 불필요",
      access: "기치조지역에서 도보",
      bestTime: "오전~오후",
      nearby: "지브리 미술관, 이노카시라 자연문화원",
      website: "https://www.tokyo-park.or.jp/",
    },
  
    "inokashira-zoo": {
      duration: "약 1~2시간",
      address: "東京都武蔵野市御殿山1-17-6",
      hours: "공식 운영 일정 확인",
      closed: "통상 월요일, 예외 일정 확인",
      price: "유료, 공식 요금 확인",
      reservation: "공식 안내 확인",
      access: "기치조지역에서 도보",
      bestTime: "오전",
      nearby: "이노카시라 공원",
      website: "https://www.tokyo-zoo.net/",
    },
  
    "harmonica-yokocho": {
      duration: "약 30분~1시간",
      address: "東京都武蔵野市吉祥寺本町1丁目",
      hours: "매장별 운영시간 상이",
      closed: "매장별 상이",
      price: "거리 관람 무료",
      reservation: "예약 불필요",
      access: "기치조지역 북쪽 출구 인근",
      bestTime: "오후",
      nearby: "이노카시라 공원",
      website: "https://www.gotokyo.org/",
    },
  
  };
  
  // =========================
  // 관광지 기본 데이터와 상세 정보 통합
  // =========================
  
  export const tokyoAttractions = places.map((place) => ({
    ...place,
    country: "japan",
    city: "tokyo",
    ...details[place.slug],
  }));
  