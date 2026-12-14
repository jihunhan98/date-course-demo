/* =========================================================
   우리의 데이트 코스 · 모바일 타임라인 지도 시뮬레이터
   ========================================================= */

const STORAGE_KEY = 'date_course_demo_v2';

const CATEGORY_META = {
  meet: { label: '만남', icon: '👋', defaultBubble: '여기서 만났다! 오늘 데이트 시작 💕' },
  food: { label: '식사', icon: '🍜', defaultBubble: '맛있는 식사 시간! 냠냠 😋' },
  movie: { label: '영화', icon: '🎬', defaultBubble: '팝콘 먹으며 영화 관람 중 🍿' },
  shop: { label: '쇼핑', icon: '🛍️', defaultBubble: '같이 구경하는 재미 🛍️' },
  drink: { label: '술 한잔', icon: '🍶', defaultBubble: '분위기 좋게 술 한잔 짠! 🍶' },
  cafe: { label: '카페', icon: '☕', defaultBubble: '달달한 커피랑 디저트 타임 ☕' },
  walk: { label: '산책', icon: '🌿', defaultBubble: '손잡고 여유롭게 산책 중 🌿' },
  etc: { label: '스팟', icon: '📍', defaultBubble: '여기서 즐거운 시간 보내는 중 ✨' },
};

// 기본 데모 코스: 13:30 청량리역 -> 탕화쿵푸마라탕 -> 롯데시네마 청량리(듄3) -> 롯데몰 청량리 -> 19:00 울솔
const DEFAULT_COURSE = {
  title: '청량리 듄3 · 울솔 데이트',
  stops: [
    {
      id: 'stop-1',
      name: '청량리역',
      address: '서울 동대문구 왕산로 214 (청량리역 앞)',
      category: 'meet',
      startTime: '13:30',
      endTime: '13:35',
      lat: 37.580404,
      lng: 127.046138,
      memo: '13:30 청량리역에서 만나서 바로 마라탕 먹으러 출발!',
      bubble: '13:30 청량리역 도착! 반가워 👋',
      walkBubble: '탕화쿵푸마라탕 먹으러 고고! 🍜',
    },
    {
      id: 'stop-2',
      name: '탕화쿵푸마라탕 청량리역점',
      address: '서울 동대문구 왕산로 209, 2층 (청량리역 3번출구 앞)',
      category: 'food',
      startTime: '13:40',
      endTime: '14:35',
      lat: 37.580947,
      lng: 127.045866,
      memo: '영화 보기 전에 든든하게 마라탕 & 꿔바로우 한 그릇!',
      bubble: '탕화쿵푸 마라탕 호로록 🍜🔥',
      walkBubble: '배부르다! 듄3 보러 롯데시네마로 🎬',
    },
    {
      id: 'stop-3',
      name: '롯데시네마 청량리',
      address: '서울 동대문구 왕산로 214 롯데백화점 7층',
      category: 'movie',
      startTime: '14:45',
      endTime: '17:26',
      lat: 37.580676,
      lng: 127.047695,
      ticket: {
        movie: '듄 3',
        hall: '청량리 1관 LASER',
        seats: 'J17, J18',
      },
      memo: '듄3 관람! (청량리 1관 LASER · 좌석 J17, J18 · 14:45~17:26)',
      bubble: '1관 LASER에서 듄3 관람 중 🎬🍿',
      walkBubble: '듄3 미쳤다!! 롯데몰 구경하러 고고 🛍️',
    },
    {
      id: 'stop-4',
      name: '롯데몰 청량리',
      address: '서울 동대문구 왕산로 214 (롯데백화점 · 커넥트플레이스)',
      category: 'shop',
      startTime: '17:30',
      endTime: '18:45',
      lat: 37.580115,
      lng: 127.04731,
      memo: '영화 여운 얘기하면서 롯데몰·백화점 여유롭게 구경!',
      bubble: '롯데몰 구경하면서 아이쇼핑 중 🛍️✨',
      walkBubble: '19시 맞춰 울솔로 술 마시러 걸어가는 중 🍶',
    },
    {
      id: 'stop-5',
      name: '울솔 (동대문구청)',
      address: '서울 동대문구 천호대로45가길 30, 1층',
      category: 'drink',
      startTime: '19:00',
      endTime: '21:30',
      lat: 37.575951,
      lng: 127.042411,
      memo: '동대문구청 인근 울솔에서 오늘 데이트 마무리 술 한잔! 🍶',
      bubble: '울솔에서 짠! 오늘 데이트 완벽하다 🍶💕',
      walkBubble: '다음 코스로 이동 중 🚶',
    },
  ],
};

// 기본 5스팟 코스 실제 도보 경로 사전 내장 (초기 로딩 0ms)
const PREBAKED_LEGS = {
  '37.580404,127.046138->37.580947,127.045866': {
    distance: 278,
    duration: 222,
    coords: [
      [37.580404, 127.046138],
      [37.580462, 127.046189],
      [37.580383, 127.046313],
      [37.580562, 127.046448],
      [37.580476, 127.046633],
      [37.580757, 127.046844],
      [37.580929, 127.046829],
      [37.581128, 127.046886],
      [37.581259, 127.046898],
      [37.581438, 127.046636],
      [37.581188, 127.046314],
      [37.580988, 127.046064],
      [37.580888, 127.045938],
      [37.580947, 127.045866],
    ],
  },
  '37.580947,127.045866->37.580676,127.047695': {
    distance: 286,
    duration: 229,
    coords: [
      [37.580947, 127.045866],
      [37.580888, 127.045938],
      [37.580988, 127.046064],
      [37.581188, 127.046314],
      [37.581438, 127.046636],
      [37.581259, 127.046898],
      [37.581128, 127.046886],
      [37.580929, 127.046829],
      [37.580757, 127.046844],
      [37.580527, 127.046671],
      [37.580453, 127.046943],
      [37.580878, 127.047248],
      [37.580676, 127.047695],
    ],
  },
  '37.580676,127.047695->37.580115,127.047310': {
    distance: 65,
    duration: 52,
    coords: [
      [37.580676, 127.047695],
      [37.580638, 127.047776],
      [37.58038, 127.04758],
      [37.580135, 127.047397],
      [37.580115, 127.04731],
    ],
  },
  '37.580115,127.047310->37.575951,127.042411': {
    distance: 970,
    duration: 776,
    coords: [
      [37.580115, 127.04731],
      [37.580168, 127.047103],
      [37.580291, 127.046827],
      [37.580453, 127.046943],
      [37.580527, 127.046671],
      [37.580476, 127.046633],
      [37.580562, 127.046448],
      [37.580482, 127.046389],
      [37.580383, 127.046313],
      [37.580431, 127.046238],
      [37.580335, 127.046123],
      [37.580301, 127.046049],
      [37.580067, 127.0458],
      [37.580026, 127.045731],
      [37.579949, 127.045592],
      [37.579903, 127.04547],
      [37.579872, 127.045351],
      [37.579786, 127.045336],
      [37.579724, 127.045262],
      [37.579693, 127.045249],
      [37.579313, 127.044947],
      [37.57936, 127.044796],
      [37.579357, 127.044716],
      [37.579062, 127.043885],
      [37.578554, 127.04413],
      [37.578456, 127.044308],
      [37.577884, 127.043863],
      [37.577742, 127.044171],
      [37.577493, 127.04396],
      [37.577425, 127.044107],
      [37.576937, 127.043866],
      [37.576313, 127.043582],
      [37.576261, 127.043772],
      [37.57612, 127.043707],
      [37.576202, 127.043433],
      [37.576287, 127.043153],
      [37.576381, 127.042839],
      [37.575894, 127.042604],
      [37.575951, 127.042411],
    ],
  },
};

const QUICK_PRESETS = {
  'yongdu-park': {
    name: '용두공원',
    address: '서울 동대문구 용두동 (동대문구청 앞)',
    category: 'walk',
    lat: 37.57365,
    lng: 127.0391,
    memo: '저녁 먹고 소화 겸 용두공원 밤 산책 🌿',
    bubble: '용두공원 산책하며 도란도란 🌿',
  },
  cheonggyecheon: {
    name: '청계천 산책로',
    address: '서울 동대문구 용두동 청계천변',
    category: 'walk',
    lat: 37.57155,
    lng: 127.04195,
    memo: '물소리 들으며 청계천 야경 산책 ✨',
    bubble: '청계천 밤 산책 분위기 좋다 ✨',
  },
  'ddm-office': {
    name: '동대문구청 광장',
    address: '서울 동대문구 천호대로 145',
    category: 'etc',
    lat: 37.57431,
    lng: 127.04004,
    memo: '동대문구청 앞 광장 & 주변 카페거리 구경',
    bubble: '동대문구청 도착! 📍',
  },
  'starbucks-cnr': {
    name: '청량리 카페 타임',
    address: '서울 동대문구 왕산로 인근',
    category: 'cafe',
    lat: 37.58002,
    lng: 127.0457,
    memo: '영화 전후로 커피 한 잔 하며 수다 떨기 ☕',
    bubble: '달달한 커피 마시며 수다 중 ☕',
  },
};

// App State
const state = {
  course: null,
  draftCourse: null,
  legs: [], // [{ distance, duration, coords, cumDist, totalLen }]
  segments: [], // timeline segments: stay / walk
  totalWeight: 1,
  progress: 0, // 0..1 across totalWeight
  isPlaying: false,
  speed: 1,
  followCouple: true,
  mapStyle: 'osm', // 'osm' (한국어 상세 POI) | 'clean' (Carto 라이트)
  isPickingOnMap: false,
  lastFrameTs: 0,
  lastPanTs: 0,
  lastFaceLeft: false,
};

// Leaflet references
let map;
let tileLayers = {};
let baseRouteLayer;
let progressRouteLayer;
let stopMarkers = [];
let coupleMarker = null;

// DOM cache
const el = {};

/* ---------- Utility Functions ---------- */

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function parseMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return 14 * 60;
  const [h, m] = hhmm.split(':').map(Number);
  return (isNaN(h) ? 14 : h) * 60 + (isNaN(m) ? 0 : m);
}

function formatMinutes(totalMin) {
  const wrapped = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const h = String(Math.floor(wrapped / 60)).padStart(2, '0');
  const m = String(wrapped % 60).padStart(2, '0');
  return `${h}:${m}`;
}

function addMinutesToTime(hhmm, deltaMin) {
  return formatMinutes(parseMinutes(hhmm) + deltaMin);
}

function haversineMeters(a, b) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function formatDistance(meters) {
  if (!meters || meters < 10) return '바로 앞';
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(2)}km`;
}

function formatWalkMin(seconds, meters) {
  const mins = seconds ? Math.max(1, Math.round(seconds / 60)) : Math.max(1, Math.round((meters || 80) / 70));
  return `도보 약 ${mins}분`;
}

function coordKey(a, b) {
  return `${Number(a.lat).toFixed(6)},${Number(a.lng).toFixed(6)}->${Number(b.lat).toFixed(6)},${Number(b.lng).toFixed(6)}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.toast.classList.remove('show'), 2400);
}

/* ---------- URL Share & Persistence ---------- */

function encodeCourseToHash(course) {
  const compact = {
    t: course.title,
    s: course.stops.map((s) => ({
      n: s.name,
      a: s.address || '',
      c: s.category || 'etc',
      st: s.startTime,
      et: s.endTime,
      la: Number(Number(s.lat).toFixed(6)),
      ln: Number(Number(s.lng).toFixed(6)),
      m: s.memo || '',
      b: s.bubble || '',
      wb: s.walkBubble || '',
      tk: s.ticket || undefined,
    })),
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeCourseFromHash(hashStr) {
  try {
    const clean = hashStr.replace(/^#c=/, '').trim();
    if (!clean) return null;
    let b64 = clean.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || !Array.isArray(parsed.s) || parsed.s.length < 1) return null;
    return {
      title: parsed.t || '우리의 데이트 코스',
      stops: parsed.s.map((s, idx) => ({
        id: `stop-shared-${idx}-${Date.now()}`,
        name: s.n,
        address: s.a || '',
        category: CATEGORY_META[s.c] ? s.c : 'etc',
        startTime: s.st || '13:30',
        endTime: s.et || '14:30',
        lat: Number(s.la),
        lng: Number(s.ln),
        memo: s.m || '',
        bubble: s.b || '',
        walkBubble: s.wb || '',
        ticket: s.tk || undefined,
      })),
    };
  } catch {
    return null;
  }
}

function loadInitialCourse() {
  if (window.location.hash && window.location.hash.startsWith('#c=')) {
    const shared = decodeCourseFromHash(window.location.hash);
    if (shared) return shared;
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.stops) && parsed.stops.length >= 1) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return clone(DEFAULT_COURSE);
}

function saveCourseToStorage(course) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(course));
  } catch {
    // ignore storage errors
  }
}

/* ---------- Routing (Pre-baked + Live OSRM Walking) ---------- */

function buildLegGeometryMeta(coords, distance, duration) {
  const cumDist = [0];
  let totalLen = 0;
  for (let i = 1; i < coords.length; i++) {
    totalLen += haversineMeters(coords[i - 1], coords[i]);
    cumDist.push(totalLen);
  }
  return {
    coords,
    cumDist,
    totalLen: Math.max(totalLen, 1),
    distance: distance || Math.round(totalLen),
    duration: duration || Math.round(totalLen / 1.2),
  };
}

async function fetchWalkingLeg(fromStop, toStop) {
  const key = coordKey(fromStop, toStop);
  if (PREBAKED_LEGS[key]) {
    const pre = PREBAKED_LEGS[key];
    return buildLegGeometryMeta(pre.coords, pre.distance, pre.duration);
  }

  // Try live OSRM foot routing API
  try {
    const url = `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${fromStop.lng},${fromStop.lat};${toStop.lng},${toStop.lat}?overview=full&geometries=geojson`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data.routes && data.routes[0] && data.routes[0].geometry) {
        const route = data.routes[0];
        const coords = route.geometry.coordinates.map((c) => [c[1], c[0]]);
        // Ensure exact start & end alignment
        coords.unshift([fromStop.lat, fromStop.lng]);
        coords.push([toStop.lat, toStop.lng]);
        return buildLegGeometryMeta(coords, Math.round(route.distance), Math.round(route.duration));
      }
    }
  } catch {
    // fallback to clean straight interpolated line
  }

  const straightDist = haversineMeters([fromStop.lat, fromStop.lng], [toStop.lat, toStop.lng]);
  const steps = 16;
  const fallbackCoords = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    fallbackCoords.push([
      fromStop.lat + (toStop.lat - fromStop.lat) * t,
      fromStop.lng + (toStop.lng - fromStop.lng) * t,
    ]);
  }
  return buildLegGeometryMeta(fallbackCoords, Math.round(straightDist), Math.round(straightDist / 1.2));
}

async function computeAllLegs(stops) {
  const needsRemote = [];
  for (let i = 0; i < stops.length - 1; i++) {
    if (!PREBAKED_LEGS[coordKey(stops[i], stops[i + 1])]) {
      needsRemote.push(i);
    }
  }
  if (needsRemote.length > 0) {
    el.routeLoading.classList.add('show');
  }
  try {
    const promises = [];
    for (let i = 0; i < stops.length - 1; i++) {
      promises.push(fetchWalkingLeg(stops[i], stops[i + 1]));
    }
    state.legs = await Promise.all(promises);
  } finally {
    el.routeLoading.classList.remove('show');
  }
}

/* ---------- Timeline Model ---------- */

function buildTimelineSegments() {
  const stops = state.course.stops;
  const segs = [];
  let cursor = 0;

  for (let i = 0; i < stops.length; i++) {
    const stop = stops[i];
    const stayDurSec = 3.2; // Visual stay duration at 1x speed
    const startMin = parseMinutes(stop.startTime);
    const endMin = Math.max(startMin + 5, parseMinutes(stop.endTime));

    segs.push({
      type: 'stay',
      stopIndex: i,
      startW: cursor,
      endW: cursor + stayDurSec,
      weight: stayDurSec,
      startMin,
      endMin,
    });
    cursor += stayDurSec;

    if (i < stops.length - 1) {
      const leg = state.legs[i];
      const nextStop = stops[i + 1];
      const dist = leg ? leg.distance : 300;
      // Scale walk visual duration cleanly: 4s for short walks, up to 9s for ~1km walks
      const walkDurSec = Math.min(9.5, Math.max(4.0, 3.2 + (dist / 1000) * 5.6));
      const walkStartMin = endMin;
      const walkEndMin = Math.max(walkStartMin + 2, parseMinutes(nextStop.startTime));

      segs.push({
        type: 'walk',
        fromIndex: i,
        toIndex: i + 1,
        legIndex: i,
        startW: cursor,
        endW: cursor + walkDurSec,
        weight: walkDurSec,
        startMin: walkStartMin,
        endMin: walkEndMin,
      });
      cursor += walkDurSec;
    }
  }

  state.segments = segs;
  state.totalWeight = Math.max(cursor, 1);
}

function sampleAlongLeg(leg, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const targetDist = clamped * leg.totalLen;
  const coords = leg.coords;
  const cum = leg.cumDist;

  if (coords.length < 2) {
    return { lat: coords[0][0], lng: coords[0][1], dx: 0, partial: coords };
  }

  let segIdx = 0;
  for (let i = 1; i < cum.length; i++) {
    if (cum[i] >= targetDist) {
      segIdx = i - 1;
      break;
    }
    segIdx = cum.length - 2;
  }

  const segStart = cum[segIdx];
  const segEnd = cum[segIdx + 1];
  const frac = segEnd > segStart ? (targetDist - segStart) / (segEnd - segStart) : 0;
  const a = coords[segIdx];
  const b = coords[segIdx + 1];
  const lat = a[0] + (b[0] - a[0]) * frac;
  const lng = a[1] + (b[1] - a[1]) * frac;
  const dx = b[1] - a[1];

  const partial = coords.slice(0, segIdx + 1);
  partial.push([lat, lng]);

  return { lat, lng, dx, partial };
}

function evaluateTimeline(progress) {
  const clamped = Math.max(0, Math.min(1, progress));
  const w = clamped * state.totalWeight;
  let seg = state.segments[state.segments.length - 1];
  for (const s of state.segments) {
    if (w < s.endW) {
      seg = s;
      break;
    }
  }

  const localT = seg.weight > 0 ? Math.max(0, Math.min(1, (w - seg.startW) / seg.weight)) : 0;
  const currentMin = seg.startMin + (seg.endMin - seg.startMin) * localT;

  if (seg.type === 'stay') {
    const stop = state.course.stops[seg.stopIndex];
    // Gather all completed legs prior to this stop
    const traveled = [];
    for (let i = 0; i < seg.stopIndex; i++) {
      if (state.legs[i]) traveled.push(state.legs[i].coords);
    }
    return {
      mode: 'stay',
      stopIndex: seg.stopIndex,
      stop,
      lat: stop.lat,
      lng: stop.lng,
      dx: 0,
      currentMin,
      traveledMulti: traveled,
      localT,
    };
  } else {
    const fromStop = state.course.stops[seg.fromIndex];
    const toStop = state.course.stops[seg.toIndex];
    const leg = state.legs[seg.legIndex];
    const sample = sampleAlongLeg(leg, localT);
    const traveled = [];
    for (let i = 0; i < seg.legIndex; i++) {
      if (state.legs[i]) traveled.push(state.legs[i].coords);
    }
    traveled.push(sample.partial);

    return {
      mode: 'walk',
      fromIndex: seg.fromIndex,
      toIndex: seg.toIndex,
      fromStop,
      toStop,
      leg,
      lat: sample.lat,
      lng: sample.lng,
      dx: sample.dx,
      currentMin,
      traveledMulti: traveled,
      localT,
    };
  }
}

/* ---------- Couple Character SVG Asset ---------- */

function createCoupleIconHtml() {
  return `
    <div id="couple-stage" class="couple-stage is-staying">
      <div id="couple-bubble" class="couple-bubble">청량리역 도착! 반가워 👋</div>
      <div id="couple-activity" class="activity-float">👋</div>
      <div class="couple-avatar">
        <div class="couple-avatar-inner">
          <svg viewBox="0 0 88 84" width="58" height="58" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <!-- Floating mini heart -->
            <path d="M44 12 C44 9 40 7 38 9.5 C36 12 39 15.5 44 19 C49 15.5 52 12 50 9.5 C48 7 44 9 44 12 Z" fill="#F45D7A"/>
            <!-- Partner 1 (Left, warm coral sweater) -->
            <g>
              <!-- Legs -->
              <line x1="25" y1="67" x2="23" y2="78" stroke="#2D3548" stroke-width="4.2" stroke-linecap="round"/>
              <line x1="33" y1="67" x2="35" y2="78" stroke="#2D3548" stroke-width="4.2" stroke-linecap="round"/>
              <!-- Body -->
              <rect x="19" y="45" width="20" height="24" rx="9" fill="#FF758F"/>
              <!-- Arm holding hand -->
              <path d="M37 54 Q43 56 46 54" stroke="#FFD6BA" stroke-width="4" stroke-linecap="round" fill="none"/>
              <!-- Hair back -->
              <circle cx="29" cy="31" r="14.5" fill="#3B2B2B"/>
              <rect x="15.5" y="30" width="27" height="14" rx="7" fill="#3B2B2B"/>
              <!-- Face -->
              <circle cx="29" cy="32" r="12" fill="#FFE0C8"/>
              <!-- Bangs -->
              <path d="M17 30 Q23 20 29 24 Q35 20 41 30 Q35 26 29 27 Q23 26 17 30 Z" fill="#3B2B2B"/>
              <!-- Eyes & Blush -->
              <circle cx="25" cy="33.5" r="1.5" fill="#1E2430"/>
              <circle cx="33" cy="33.5" r="1.5" fill="#1E2430"/>
              <ellipse cx="22.5" cy="36.2" rx="2.3" ry="1.3" fill="#FF9AA8" opacity="0.75"/>
              <ellipse cx="35.5" cy="36.2" rx="2.3" ry="1.3" fill="#FF9AA8" opacity="0.75"/>
              <path d="M27 37 Q29 39 31 37" stroke="#C96B70" stroke-width="1.5" stroke-linecap="round" fill="none"/>
            </g>
            <!-- Partner 2 (Right, cozy navy jacket) -->
            <g>
              <!-- Legs -->
              <line x1="55" y1="67" x2="53" y2="78" stroke="#1E293B" stroke-width="4.2" stroke-linecap="round"/>
              <line x1="63" y1="67" x2="65" y2="78" stroke="#1E293B" stroke-width="4.2" stroke-linecap="round"/>
              <!-- Body -->
              <rect x="49" y="44" width="20" height="25" rx="9" fill="#334155"/>
              <rect x="55" y="46" width="8" height="22" rx="3" fill="#FFFBF8"/>
              <!-- Arm holding hand -->
              <path d="M51 54 Q46 56 44 54" stroke="#FFD6BA" stroke-width="4" stroke-linecap="round" fill="none"/>
              <!-- Hair -->
              <circle cx="59" cy="29" r="13.5" fill="#232733"/>
              <!-- Face -->
              <circle cx="59" cy="31.5" r="12" fill="#FFE0C8"/>
              <!-- Fringe -->
              <path d="M47 28 Q53 18 61 20 Q69 20 71 29 Q64 25 58 26 Q52 25 47 28 Z" fill="#232733"/>
              <!-- Eyes & Blush -->
              <circle cx="55" cy="33" r="1.5" fill="#1E2430"/>
              <circle cx="63" cy="33" r="1.5" fill="#1E2430"/>
              <ellipse cx="52.5" cy="35.8" rx="2.2" ry="1.2" fill="#FF9AA8" opacity="0.6"/>
              <ellipse cx="65.5" cy="35.8" rx="2.2" ry="1.2" fill="#FF9AA8" opacity="0.6"/>
              <path d="M57 36.5 Q59 38.5 61 36.5" stroke="#C96B70" stroke-width="1.5" stroke-linecap="round" fill="none"/>
            </g>
            <!-- Linked hands -->
            <circle cx="44" cy="54.5" r="3" fill="#FFD6BA"/>
          </svg>
        </div>
      </div>
      <div class="couple-shadow"></div>
    </div>
  `;
}

/* ---------- Map Setup & Rendering ---------- */

function initMap() {
  map = L.map('map', {
    center: [37.5784, 127.045],
    zoom: 16,
    zoomControl: false,
    attributionControl: true,
  });

  tileLayers = {
    // OpenStreetMap Standard: 서울 지역 지하철역, 밥집, 카페, 도로명 한국어 상세 표시
    osm: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }),
    // Carto Voyager: 깔끔한 파스텔톤 라이트 스타일
    clean: L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
      attribution: '&copy; OpenStreetMap &copy; CARTO',
    }),
  };

  tileLayers.osm.addTo(map);

  baseRouteLayer = L.polyline([], {
    color: '#94A3B8',
    weight: 5,
    opacity: 0.72,
    dashArray: '8 9',
    lineCap: 'round',
    lineJoin: 'round',
  }).addTo(map);

  progressRouteLayer = L.polyline([], {
    color: '#F45D7A',
    weight: 6,
    opacity: 0.96,
    lineCap: 'round',
    lineJoin: 'round',
  }).addTo(map);

  const coupleIcon = L.divIcon({
    className: 'couple-marker-wrap',
    html: createCoupleIconHtml(),
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });

  coupleMarker = L.marker([37.580404, 127.046138], {
    icon: coupleIcon,
    zIndexOffset: 1000,
    interactive: false,
  }).addTo(map);

  // Stop auto-follow if user drags the map manually
  map.on('dragstart', () => {
    if (state.followCouple) {
      setFollowCouple(false);
    }
  });

  // Map click handler for Pick-on-Map mode
  map.on('click', async (evt) => {
    if (!state.isPickingOnMap) return;
    const { lat, lng } = evt.latlng;
    exitPickOnMapMode();
    await addPickedLocationToDraft(lat, lng);
  });
}

function renderCourseOnMap() {
  // Clear old stop markers
  stopMarkers.forEach((m) => map.removeLayer(m));
  stopMarkers = [];

  // Render full base walking route
  const multiCoords = state.legs.map((l) => l.coords);
  baseRouteLayer.setLatLngs(multiCoords);

  // Render numbered stop markers (compact when inactive, full name when active)
  state.course.stops.forEach((stop, idx) => {
    const meta = CATEGORY_META[stop.category] || CATEGORY_META.etc;
    const html = `
      <div class="stop-pin" data-stop-idx="${idx}">
        <span class="stop-num">${idx + 1}</span>
        <span class="stop-label"><span>${meta.icon}</span><span class="stop-name-text">${escapeHtml(stop.name)}</span></span>
      </div>
    `;
    const icon = L.divIcon({
      className: 'stop-marker-wrap',
      html,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });
    const marker = L.marker([stop.lat, stop.lng], {
      icon,
      zIndexOffset: 500 + idx,
    }).addTo(map);

    marker.on('click', () => {
      jumpToStop(idx);
    });
    stopMarkers.push(marker);
  });

  fitMapToCourse();
}

function fitMapToCourse() {
  const pts = [];
  state.course.stops.forEach((s) => pts.push([s.lat, s.lng]));
  state.legs.forEach((l) => l.coords.forEach((c) => pts.push(c)));
  if (pts.length === 0) return;
  if (pts.length === 1) {
    map.setView(pts[0], 17);
    return;
  }
  const bounds = L.latLngBounds(pts);
  map.fitBounds(bounds, {
    paddingTopLeft: [68, 112],
    paddingBottomRight: [68, 255],
    maxZoom: 16,
  });
}

/* ---------- UI Sync ---------- */

function renderHeaderAndChips() {
  const stops = state.course.stops;
  const totalDist = state.legs.reduce((sum, l) => sum + (l ? l.distance : 0), 0);
  const totalDurSec = state.legs.reduce((sum, l) => sum + (l ? l.duration : 0), 0);

  el.headerTitle.textContent = state.course.title;
  el.headerMeta.textContent = `${stops.length}곳 · ${formatDistance(totalDist)} (${formatWalkMin(totalDurSec, totalDist)})`;

  // Stop quick chips
  el.stopChips.innerHTML = stops
    .map((s, i) => {
      const meta = CATEGORY_META[s.category] || CATEGORY_META.etc;
      return `
        <button type="button" class="stop-chip" data-jump-stop="${i}">
          <span>${i + 1}. ${meta.icon} ${escapeHtml(s.name)}</span>
          <span class="stop-chip-time">${escapeHtml(s.startTime)}</span>
        </button>
      `;
    })
    .join('');

  el.stopChips.querySelectorAll('[data-jump-stop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-jump-stop'));
      jumpToStop(idx);
    });
  });

  // Scrubber ticks positioned at each stop arrival
  const staySegs = state.segments.filter((s) => s.type === 'stay');
  el.scrubberTicks.innerHTML = staySegs
    .map((seg, i) => {
      const pct = (seg.startW / state.totalWeight) * 100;
      return `<span class="tick-dot" data-tick-idx="${i}" style="left:${pct.toFixed(2)}%;"></span>`;
    })
    .join('');
}

function renderIntroSheet() {
  const stops = state.course.stops;
  const totalDist = state.legs.reduce((sum, l) => sum + (l ? l.distance : 0), 0);
  const totalDurSec = state.legs.reduce((sum, l) => sum + (l ? l.duration : 0), 0);
  const firstTime = stops[0]?.startTime || '13:30';
  const lastTime = stops[stops.length - 1]?.endTime || '21:30';

  el.introCourseTitle.textContent = state.course.title;
  el.introStats.innerHTML = `
    <span class="stat-pill">🕒 ${escapeHtml(firstTime)} ~ ${escapeHtml(lastTime)}</span>
    <span class="stat-pill">📍 총 ${stops.length}개 스팟</span>
    <span class="stat-pill">🚶 ${formatDistance(totalDist)} · ${formatWalkMin(totalDurSec, totalDist)}</span>
  `;

  let html = '';
  stops.forEach((s, i) => {
    const meta = CATEGORY_META[s.category] || CATEGORY_META.etc;
    const isLast = i === stops.length - 1;
    const ticketHtml = s.ticket
      ? `
        <div class="itinerary-ticket">
          ${s.ticket.movie ? `<span class="itinerary-ticket-item"><span class="itinerary-ticket-key">영화</span>🎬 ${escapeHtml(s.ticket.movie)}</span>` : ''}
          ${s.ticket.hall ? `<span class="itinerary-ticket-item"><span class="itinerary-ticket-key">상영관</span>${escapeHtml(s.ticket.hall)}</span>` : ''}
          ${s.ticket.seats ? `<span class="itinerary-ticket-item"><span class="itinerary-ticket-key">좌석</span>${escapeHtml(s.ticket.seats)}</span>` : ''}
        </div>
      `
      : '';
    html += `
      <div class="itinerary-item">
        <div class="itinerary-rail">
          <div class="itinerary-dot">${i + 1}</div>
          ${!isLast ? '<div class="itinerary-line"></div>' : ''}
        </div>
        <div class="itinerary-card">
          <div class="itinerary-top">
            <span class="itinerary-time">${escapeHtml(s.startTime)} ~ ${escapeHtml(s.endTime)}</span>
            <span style="font-size:11.5px; font-weight:700; color:var(--ink-secondary);">${meta.icon} ${meta.label}</span>
          </div>
          <h4 class="itinerary-name">${escapeHtml(s.name)}</h4>
          ${s.address ? `<p class="itinerary-addr">${escapeHtml(s.address)}</p>` : ''}
          ${ticketHtml}
          ${s.memo && !s.ticket ? `<p class="itinerary-memo">${escapeHtml(s.memo)}</p>` : ''}
        </div>
      </div>
    `;
    if (!isLast && state.legs[i]) {
      const leg = state.legs[i];
      html += `
        <div class="walk-connector">
          <span>🚶 ${escapeHtml(stops[i + 1].name)}(으)로 이동</span>
          <span>· ${formatDistance(leg.distance)} (${formatWalkMin(leg.duration, leg.distance)})</span>
        </div>
      `;
    }
  });
  el.itineraryList.innerHTML = html;
}

function updateSimulationFrame(progress, allowPan = true) {
  state.progress = Math.max(0, Math.min(1, progress));
  const snap = evaluateTimeline(state.progress);

  // Update slider & clock
  const sliderVal = Math.round(state.progress * 1000);
  el.timelineSlider.value = sliderVal;
  el.timelineSlider.style.setProperty('--progress', `${(state.progress * 100).toFixed(2)}%`);
  el.liveClock.textContent = formatMinutes(snap.currentMin);

  // Move couple marker & update SVG state
  coupleMarker.setLatLng([snap.lat, snap.lng]);
  progressRouteLayer.setLatLngs(snap.traveledMulti);

  const stageEl = document.getElementById('couple-stage');
  const bubbleEl = document.getElementById('couple-bubble');
  const activityEl = document.getElementById('couple-activity');

  if (snap.mode === 'walk') {
    if (Math.abs(snap.dx) > 0.000008) {
      state.lastFaceLeft = snap.dx < 0;
    }
    if (stageEl) {
      stageEl.classList.add('is-walking');
      stageEl.classList.remove('is-staying');
      stageEl.classList.toggle('face-left', state.lastFaceLeft);
    }
    if (bubbleEl) {
      bubbleEl.textContent = snap.fromStop.walkBubble || `${snap.toStop.name}(으)로 걸어가는 중 🚶`;
    }
    if (activityEl) activityEl.textContent = '🚶';

    // Update bottom card
    el.phaseBadge.className = 'phase-badge walking';
    el.phaseBadge.textContent = `🚶 이동 중 · ${formatDistance(snap.leg.distance)}`;
    el.timeRangeLabel.textContent = `${snap.fromStop.endTime} → ${snap.toStop.startTime}`;
    el.activePlaceName.textContent = `${snap.fromStop.name} → ${snap.toStop.name}`;
    el.activeTicketStrip.classList.add('hidden');
    el.activeTicketStrip.innerHTML = '';
    el.activePlaceMemo.textContent = `${formatWalkMin(snap.leg.duration, snap.leg.distance)} · 실제 도보 경로를 따라 이동 중`;
    updateExternalMapLinks(snap.toStop);
    highlightActiveStop(snap.toIndex, snap.fromIndex);
  } else {
    const meta = CATEGORY_META[snap.stop.category] || CATEGORY_META.etc;
    if (stageEl) {
      stageEl.classList.remove('is-walking');
      stageEl.classList.add('is-staying');
      stageEl.classList.remove('face-left');
    }
    if (bubbleEl) {
      bubbleEl.textContent = snap.stop.bubble || meta.defaultBubble;
    }
    if (activityEl) activityEl.textContent = meta.icon;

    // Update bottom card
    el.phaseBadge.className = 'phase-badge';
    el.phaseBadge.textContent = `${meta.icon} ${meta.label}`;
    el.timeRangeLabel.textContent = `${snap.stop.startTime} ~ ${snap.stop.endTime}`;
    el.activePlaceName.textContent = snap.stop.name;
    if (snap.stop.ticket) {
      const tk = snap.stop.ticket;
      el.activeTicketStrip.innerHTML = `
        ${tk.movie ? `<span class="ticket-pill accent">🎬 ${escapeHtml(tk.movie)}</span>` : ''}
        ${tk.hall ? `<span class="ticket-pill">${escapeHtml(tk.hall)}</span>` : ''}
        ${tk.seats ? `<span class="ticket-pill">좌석 ${escapeHtml(tk.seats)}</span>` : ''}
      `;
      el.activeTicketStrip.classList.remove('hidden');
      el.activePlaceMemo.textContent = snap.stop.address || '';
    } else {
      el.activeTicketStrip.classList.add('hidden');
      el.activeTicketStrip.innerHTML = '';
      el.activePlaceMemo.textContent = snap.stop.memo || snap.stop.address || '즐거운 데이트 시간 💕';
    }
    updateExternalMapLinks(snap.stop);
    highlightActiveStop(snap.stopIndex, snap.stopIndex - 1);
  }

  // Update scrubber ticks
  const staySegs = state.segments.filter((s) => s.type === 'stay');
  el.scrubberTicks.querySelectorAll('.tick-dot').forEach((dot, i) => {
    const seg = staySegs[i];
    if (seg) {
      dot.classList.toggle('passed', state.progress * state.totalWeight >= seg.startW - 0.01);
    }
  });

  // Smooth throttled camera follow
  if (allowPan && state.followCouple) {
    const now = performance.now();
    if (now - state.lastPanTs > 420) {
      state.lastPanTs = now;
      // Offset slightly north so couple sits above the bottom dock cleanly
      const targetPt = map.project([snap.lat, snap.lng], map.getZoom());
      targetPt.y += 65;
      const offsetLatLng = map.unproject(targetPt, map.getZoom());
      map.panTo(offsetLatLng, { animate: true, duration: 0.45, easeLinearity: 0.35 });
    }
  }
}

function updateExternalMapLinks(stop) {
  const q = encodeURIComponent(stop.name + (stop.address ? ' ' + stop.address.split(' ').slice(0, 2).join(' ') : ''));
  el.linkKakao.href = `https://map.kakao.com/link/map/${encodeURIComponent(stop.name)},${stop.lat},${stop.lng}`;
  el.linkNaver.href = `https://map.naver.com/p/search/${q}`;
}

function highlightActiveStop(activeIdx, visitedUpToIdx) {
  stopMarkers.forEach((m, idx) => {
    const pin = m.getElement()?.querySelector('.stop-pin');
    if (!pin) return;
    pin.classList.toggle('is-active', idx === activeIdx);
    pin.classList.toggle('is-visited', idx <= visitedUpToIdx);
  });

  el.stopChips.querySelectorAll('.stop-chip').forEach((chip, idx) => {
    chip.classList.toggle('active', idx === activeIdx);
  });
}

/* ---------- Playback Loop ---------- */

function setPlaying(playing) {
  state.isPlaying = playing;
  el.playBtn.classList.toggle('playing', playing);
  el.playIcon.textContent = playing ? '⏸' : '▶';
  el.playLabel.textContent = playing ? '일시정지' : state.progress >= 0.995 ? '다시 재생' : '코스 재생';
  if (playing) {
    if (state.progress >= 0.995) {
      state.progress = 0;
    }
    state.lastFrameTs = performance.now();
    requestAnimationFrame(animationLoop);
  }
}

function animationLoop(ts) {
  if (!state.isPlaying) return;
  const dtSec = Math.min(0.1, (ts - state.lastFrameTs) / 1000);
  state.lastFrameTs = ts;

  const nextProgress = state.progress + (dtSec * state.speed) / state.totalWeight;
  if (nextProgress >= 1) {
    updateSimulationFrame(1, true);
    setPlaying(false);
    showToast('💕 오늘의 데이트 코스 시뮬레이션 완료!');
    return;
  }

  updateSimulationFrame(nextProgress, true);
  requestAnimationFrame(animationLoop);
}

function jumpToStop(stopIdx) {
  const staySeg = state.segments.find((s) => s.type === 'stay' && s.stopIndex === stopIdx);
  if (!staySeg) return;
  const p = Math.min(1, (staySeg.startW + 0.05) / state.totalWeight);
  state.lastPanTs = 0; // force immediate smooth pan
  setFollowCouple(true);
  updateSimulationFrame(p, true);
}

function getCurrentStopIndex() {
  const snap = evaluateTimeline(state.progress);
  return snap.mode === 'stay' ? snap.stopIndex : snap.fromIndex;
}

function setFollowCouple(enabled) {
  state.followCouple = enabled;
  el.btnToggleFollow.classList.toggle('active', enabled);
}

/* ---------- Editor (Direct Web Course Registration) ---------- */

function openEditor() {
  setPlaying(false);
  state.draftCourse = clone(state.course);
  el.inputCourseTitle.value = state.draftCourse.title;
  el.searchResults.innerHTML = '';
  el.inputPlaceSearch.value = '';
  renderEditorStopList();
  el.editorOverlay.classList.add('open');
}

function closeEditor() {
  el.editorOverlay.classList.remove('open');
}

function renderEditorStopList() {
  const stops = state.draftCourse.stops;
  el.editStopsCount.textContent = `등록된 코스 (${stops.length}곳)`;

  el.editStopList.innerHTML = stops
    .map((s, idx) => {
      const catOptions = Object.entries(CATEGORY_META)
        .map(
          ([k, v]) =>
            `<option value="${k}" ${s.category === k ? 'selected' : ''}>${v.icon} ${v.label}</option>`
        )
        .join('');

      return `
        <div class="edit-stop-card" data-edit-idx="${idx}">
          <div class="edit-stop-head">
            <span class="edit-stop-badge">${idx + 1}번째 스팟</span>
            <div class="edit-stop-actions">
              <button type="button" class="mini-action-btn" data-move-up="${idx}" ${idx === 0 ? 'disabled style="opacity:0.35"' : ''} title="위로">↑</button>
              <button type="button" class="mini-action-btn" data-move-down="${idx}" ${idx === stops.length - 1 ? 'disabled style="opacity:0.35"' : ''} title="아래로">↓</button>
              <button type="button" class="mini-action-btn danger" data-del-stop="${idx}" title="삭제">✕</button>
            </div>
          </div>

          <div class="row-2 field-group">
            <div>
              <label class="field-label">장소명</label>
              <input type="text" class="text-input" data-field="name" value="${escapeHtml(s.name)}" />
            </div>
            <div>
              <label class="field-label">카테고리</label>
              <select class="select-input" data-field="category">${catOptions}</select>
            </div>
          </div>

          <div class="row-2 field-group">
            <div>
              <label class="field-label">시작 시간</label>
              <input type="time" class="text-input" data-field="startTime" value="${escapeHtml(s.startTime)}" />
            </div>
            <div>
              <label class="field-label">종료 시간</label>
              <input type="time" class="text-input" data-field="endTime" value="${escapeHtml(s.endTime)}" />
            </div>
          </div>

          <div class="field-group">
            <label class="field-label">코스 메모 / 커플 말풍선</label>
            <input type="text" class="text-input" data-field="memo" value="${escapeHtml(s.memo || '')}" placeholder="예: 영화 보고 저녁 먹으러 이동!" />
          </div>
          <div style="font-size:11px; color:var(--ink-tertiary); margin-top:4px;">
            📍 ${escapeHtml(s.address || `${s.lat.toFixed(5)}, ${s.lng.toFixed(5)}`)}
          </div>
        </div>
      `;
    })
    .join('');

  // Bind input edits
  el.editStopList.querySelectorAll('.edit-stop-card').forEach((card) => {
    const idx = Number(card.getAttribute('data-edit-idx'));
    card.querySelectorAll('[data-field]').forEach((input) => {
      const field = input.getAttribute('data-field');
      input.addEventListener('input', () => {
        state.draftCourse.stops[idx][field] = input.value;
        if (field === 'memo' && input.value.trim()) {
          state.draftCourse.stops[idx].bubble = input.value.trim().slice(0, 22);
        }
      });
    });
  });

  // Bind move/delete
  el.editStopList.querySelectorAll('[data-move-up]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-move-up'));
      if (idx <= 0) return;
      const arr = state.draftCourse.stops;
      [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
      renderEditorStopList();
    });
  });

  el.editStopList.querySelectorAll('[data-move-down]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-move-down'));
      const arr = state.draftCourse.stops;
      if (idx >= arr.length - 1) return;
      [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
      renderEditorStopList();
    });
  });

  el.editStopList.querySelectorAll('[data-del-stop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.draftCourse.stops.length <= 1) {
        showToast('최소 1개 이상의 장소가 필요합니다.');
        return;
      }
      const idx = Number(btn.getAttribute('data-del-stop'));
      state.draftCourse.stops.splice(idx, 1);
      renderEditorStopList();
    });
  });
}

function appendStopToDraft(stopData) {
  const stops = state.draftCourse.stops;
  const last = stops[stops.length - 1];
  const nextStart = last ? addMinutesToTime(last.endTime, 15) : '14:00';
  const nextEnd = addMinutesToTime(nextStart, 60);
  const meta = CATEGORY_META[stopData.category || 'etc'] || CATEGORY_META.etc;

  stops.push({
    id: `stop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: stopData.name || '새 장소',
    address: stopData.address || '',
    category: stopData.category || 'etc',
    startTime: stopData.startTime || nextStart,
    endTime: stopData.endTime || nextEnd,
    lat: Number(stopData.lat),
    lng: Number(stopData.lng),
    memo: stopData.memo || `${stopData.name}에서 즐거운 시간!`,
    bubble: stopData.bubble || `${stopData.name} 도착! ${meta.icon}`,
    walkBubble: `${stopData.name} 다음 장소로 이동 중 🚶`,
  });

  renderEditorStopList();
  showToast(`"${stopData.name}" 코스에 추가됨!`);
  // Scroll editor body to bottom so user sees the newly added card
  const body = el.editorOverlay.querySelector('.sheet-body');
  if (body) {
    setTimeout(() => {
      body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
    }, 60);
  }
}

async function searchPlaces(query) {
  const q = query.trim();
  if (!q) return;
  el.searchResults.innerHTML = `<div style="font-size:12px; color:var(--ink-secondary); padding:6px 2px;">🔍 "${escapeHtml(q)}" 검색 중...</div>`;
  try {
    // Bias search around Seoul / Cheongnyangni
    const url = `https://nominatim.openstreetmap.org/search?format=json&accept-language=ko&countrycodes=kr&limit=5&viewbox=126.95,37.65,127.15,37.50&q=${encodeURIComponent(q)}`;
    const res = await fetch(url);
    const items = await res.json();
    if (!Array.isArray(items) || items.length === 0) {
      el.searchResults.innerHTML = `<div style="font-size:12px; color:var(--ink-secondary); padding:6px 2px;">검색 결과가 없어요. "📍 지도에서 찍기"로 직접 지정할 수 있습니다!</div>`;
      return;
    }

    el.searchResults.innerHTML = items
      .map((item, idx) => {
        const shortName = item.name || item.display_name.split(',')[0];
        const shortAddr = item.display_name.split(',').slice(0, 4).join(', ');
        return `
          <button type="button" class="search-result-item" data-pick-search="${idx}">
            <div class="search-result-name">📍 ${escapeHtml(shortName)}</div>
            <div class="search-result-addr">${escapeHtml(shortAddr)}</div>
          </button>
        `;
      })
      .join('');

    el.searchResults.querySelectorAll('[data-pick-search]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = items[Number(btn.getAttribute('data-pick-search'))];
        const shortName = item.name || item.display_name.split(',')[0];
        appendStopToDraft({
          name: shortName,
          address: item.display_name.split(',').slice(0, 3).join(', '),
          category: guessCategory(shortName),
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
        });
        el.searchResults.innerHTML = '';
        el.inputPlaceSearch.value = '';
      });
    });
  } catch {
    el.searchResults.innerHTML = `<div style="font-size:12px; color:#DC2626; padding:6px 2px;">검색 연결에 실패했어요. "📍 지도에서 찍기"를 이용해 주세요.</div>`;
  }
}

function guessCategory(name) {
  if (/시네마|CGV|메가박스|영화/i.test(name)) return 'movie';
  if (/카페|스타벅스|투썸|커피|베이커리/i.test(name)) return 'cafe';
  if (/공원|천|산책|숲|광장/i.test(name)) return 'walk';
  if (/백화점|몰|마트|시장|아울렛/i.test(name)) return 'shop';
  if (/역$|출구/i.test(name)) return 'meet';
  return 'food';
}

function enterPickOnMapMode() {
  state.isPickingOnMap = true;
  el.editorOverlay.classList.remove('open');
  el.pickBanner.classList.remove('hidden');
  showToast('지도에서 원하는 위치를 터치하세요!');
}

function exitPickOnMapMode() {
  state.isPickingOnMap = false;
  el.pickBanner.classList.add('hidden');
}

async function addPickedLocationToDraft(lat, lng) {
  let placeName = '직접 선택한 장소';
  let address = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&accept-language=ko&lat=${lat}&lon=${lng}`
    );
    if (res.ok) {
      const data = await res.json();
      if (data.name) {
        placeName = data.name;
      } else if (data.address) {
        placeName =
          data.address.amenity ||
          data.address.shop ||
          data.address.building ||
          data.address.road ||
          data.address.neighbourhood ||
          '직접 선택한 장소';
      }
      if (data.display_name) {
        address = data.display_name.split(',').slice(0, 3).join(', ');
      }
    }
  } catch {
    // keep coordinate address
  }

  el.editorOverlay.classList.add('open');
  appendStopToDraft({
    name: placeName,
    address,
    category: guessCategory(placeName),
    lat,
    lng,
  });
}

async function applyAndSimulateCourse(newCourse, autoPlay = true) {
  state.course = clone(newCourse);
  saveCourseToStorage(state.course);
  await computeAllLegs(state.course.stops);
  buildTimelineSegments();
  renderCourseOnMap();
  renderHeaderAndChips();
  renderIntroSheet();
  setFollowCouple(true);
  state.lastPanTs = 0;
  updateSimulationFrame(0, false);

  if (autoPlay) {
    setTimeout(() => {
      setPlaying(true);
    }, 320);
  }
}

/* ---------- Event Wiring & Boot ---------- */

function cacheDom() {
  el.liveClock = document.getElementById('live-clock');
  el.headerTitle = document.getElementById('header-course-title');
  el.headerMeta = document.getElementById('header-course-meta');
  el.pickBanner = document.getElementById('pick-banner');
  el.routeLoading = document.getElementById('route-loading');
  el.phaseBadge = document.getElementById('phase-badge');
  el.timeRangeLabel = document.getElementById('time-range-label');
  el.activePlaceName = document.getElementById('active-place-name');
  el.activeTicketStrip = document.getElementById('active-ticket-strip');
  el.activePlaceMemo = document.getElementById('active-place-memo');
  el.linkKakao = document.getElementById('link-kakao-map');
  el.linkNaver = document.getElementById('link-naver-map');
  el.stopChips = document.getElementById('stop-chips');
  el.scrubberTicks = document.getElementById('scrubber-ticks');
  el.timelineSlider = document.getElementById('timeline-slider');
  el.playBtn = document.getElementById('btn-play-pause');
  el.playIcon = document.getElementById('play-icon');
  el.playLabel = document.getElementById('play-label');
  el.btnSpeed = document.getElementById('btn-speed');
  el.btnToggleFollow = document.getElementById('btn-toggle-follow');
  el.introOverlay = document.getElementById('intro-overlay');
  el.introCourseTitle = document.getElementById('intro-course-title');
  el.introStats = document.getElementById('intro-stats');
  el.itineraryList = document.getElementById('itinerary-list');
  el.editorOverlay = document.getElementById('editor-overlay');
  el.inputCourseTitle = document.getElementById('input-course-title');
  el.inputPlaceSearch = document.getElementById('input-place-search');
  el.searchResults = document.getElementById('search-results');
  el.editStopsCount = document.getElementById('edit-stops-count');
  el.editStopList = document.getElementById('edit-stop-list');
  el.toast = document.getElementById('toast');
}

function bindEvents() {
  // Play / Pause
  el.playBtn.addEventListener('click', () => setPlaying(!state.isPlaying));

  // Replay
  document.getElementById('btn-replay').addEventListener('click', () => {
    setFollowCouple(true);
    state.progress = 0;
    state.lastPanTs = 0;
    updateSimulationFrame(0, true);
    setPlaying(true);
  });

  // Prev / Next stop
  document.getElementById('btn-prev-stop').addEventListener('click', () => {
    const cur = getCurrentStopIndex();
    jumpToStop(Math.max(0, cur - 1));
  });
  document.getElementById('btn-next-stop').addEventListener('click', () => {
    const cur = getCurrentStopIndex();
    jumpToStop(Math.min(state.course.stops.length - 1, cur + 1));
  });

  // Speed toggle
  const speeds = [1, 2, 4];
  el.btnSpeed.addEventListener('click', () => {
    const nextIdx = (speeds.indexOf(state.speed) + 1) % speeds.length;
    state.speed = speeds[nextIdx];
    el.btnSpeed.textContent = `${state.speed}x`;
  });

  // Scrubber manual drag
  el.timelineSlider.addEventListener('input', () => {
    if (state.isPlaying) setPlaying(false);
    updateSimulationFrame(Number(el.timelineSlider.value) / 1000, true);
  });

  // Map FABs
  el.btnToggleFollow.addEventListener('click', () => {
    const next = !state.followCouple;
    setFollowCouple(next);
    if (next) {
      state.lastPanTs = 0;
      updateSimulationFrame(state.progress, true);
      showToast('커플 캐릭터 따라가기 ON');
    } else {
      showToast('지도 자유 탐색 모드');
    }
  });

  document.getElementById('btn-fit-course').addEventListener('click', () => {
    setFollowCouple(false);
    fitMapToCourse();
  });

  document.getElementById('btn-toggle-map-style').addEventListener('click', () => {
    if (state.mapStyle === 'osm') {
      map.removeLayer(tileLayers.osm);
      tileLayers.clean.addTo(map);
      state.mapStyle = 'clean';
      showToast('심플 라이트 지도 스타일');
    } else {
      map.removeLayer(tileLayers.clean);
      tileLayers.osm.addTo(map);
      state.mapStyle = 'osm';
      showToast('한국어 상세 장소(POI) 지도 스타일');
    }
  });

  // Intro Sheet
  const openIntro = () => {
    renderIntroSheet();
    el.introOverlay.classList.add('open');
  };
  const closeIntro = () => el.introOverlay.classList.remove('open');

  document.getElementById('btn-open-intro').addEventListener('click', openIntro);
  document.getElementById('open-intro-header-btn').addEventListener('click', openIntro);
  document.getElementById('btn-close-intro').addEventListener('click', closeIntro);
  el.introOverlay.addEventListener('click', (e) => {
    if (e.target === el.introOverlay) closeIntro();
  });

  document.getElementById('btn-start-sim').addEventListener('click', () => {
    closeIntro();
    setFollowCouple(true);
    state.progress = 0;
    state.lastPanTs = 0;
    updateSimulationFrame(0, true);
    setPlaying(true);
  });

  document.getElementById('btn-intro-to-editor').addEventListener('click', () => {
    closeIntro();
    openEditor();
  });

  // Editor Sheet
  document.getElementById('btn-open-editor').addEventListener('click', openEditor);
  document.getElementById('btn-close-editor').addEventListener('click', closeEditor);
  document.getElementById('btn-cancel-editor').addEventListener('click', closeEditor);
  el.editorOverlay.addEventListener('click', (e) => {
    if (e.target === el.editorOverlay) closeEditor();
  });

  el.inputCourseTitle.addEventListener('input', () => {
    if (state.draftCourse) state.draftCourse.title = el.inputCourseTitle.value;
  });

  document.getElementById('btn-place-search').addEventListener('click', () => {
    searchPlaces(el.inputPlaceSearch.value);
  });
  el.inputPlaceSearch.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchPlaces(el.inputPlaceSearch.value);
    }
  });

  document.getElementById('btn-pick-on-map').addEventListener('click', enterPickOnMapMode);
  document.getElementById('btn-cancel-pick').addEventListener('click', () => {
    exitPickOnMapMode();
    el.editorOverlay.classList.add('open');
  });

  // Quick presets
  document.getElementById('preset-chips').querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-preset');
      if (QUICK_PRESETS[key]) appendStopToDraft(QUICK_PRESETS[key]);
    });
  });

  // Reset to default Cheongnyangni course
  document.getElementById('btn-reset-default').addEventListener('click', () => {
    state.draftCourse = clone(DEFAULT_COURSE);
    el.inputCourseTitle.value = state.draftCourse.title;
    renderEditorStopList();
    showToast('청량리 · 롯데시네마 · 울솔 기본 코스로 복원됨');
  });

  // Save & Simulate
  document.getElementById('btn-save-course').addEventListener('click', async () => {
    if (!state.draftCourse || state.draftCourse.stops.length === 0) return;
    state.draftCourse.title = el.inputCourseTitle.value.trim() || '우리의 데이트 코스';
    closeEditor();
    // Clear stale shared hash when user saves custom edits
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    await applyAndSimulateCourse(state.draftCourse, true);
    showToast('✨ 내 코스로 시뮬레이션을 시작합니다!');
  });

  // Share Course URL
  document.getElementById('btn-share-course').addEventListener('click', async () => {
    const hash = encodeCourseToHash(state.course);
    const shareUrl = `${window.location.origin}${window.location.pathname}#c=${hash}`;
    history.replaceState(null, '', `#c=${hash}`);
    try {
      if (navigator.share) {
        await navigator.share({ title: state.course.title, text: '우리 데이트 코스 시뮬레이션 봐봐 💕', url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      showToast('🔗 데이트 코스 공유 링크 복사 완료!');
    } catch {
      showToast('🔗 주소창의 링크를 복사해 공유하세요!');
    }
  });
}

async function boot() {
  cacheDom();
  initMap();
  bindEvents();

  const initialCourse = loadInitialCourse();
  await applyAndSimulateCourse(initialCourse, false);
}

window.addEventListener('DOMContentLoaded', boot);
