/* =========================================================
   코스로그 (CourseLog) · 캘린더 코스 다이어리
   - 달력 홈 (메인): 월간 캘린더 (기록 있는 날 빨간 하트) + 검색/카테고리 필터 + 카드 목록
   - 날짜 다이어리 (드릴다운): 지도 시뮬레이션 | 상세 메모·사진 | 하루 전체 사진
   - 전체지도 탭: 누적 방문 장소 지도 + 카테고리 필터
   - 설정 탭: 로컬 IndexedDB + Supabase 클라우드 동기화
   ========================================================= */

import { DataService, SupabaseStore, loadConfig, saveConfig } from './db.js';

const CATEGORY_META = {
  meet: { label: '만남', defaultBubble: '출발 지점 도착' },
  food: { label: '식사', defaultBubble: '식사 중' },
  movie: { label: '영화', defaultBubble: '영화 관람 중' },
  cafe: { label: '카페', defaultBubble: '카페 휴식' },
  shop: { label: '쇼핑', defaultBubble: '구경 중' },
  drink: { label: '술/바', defaultBubble: '저녁 한잔' },
  walk: { label: '산책', defaultBubble: '산책 중' },
  etc: { label: '기타', defaultBubble: '체류 중' },
};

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

function createDefaultSeedDate() {
  return {
    id: 'date-cheongnyangni-dune3',
    dateStr: '2026-12-15',
    title: '청량리 · 동대문 코스',
    status: 'planned',
    review: '',
    rating: 5,
    stops: [
      {
        id: 'stop-1',
        name: '청량리역',
        address: '서울 동대문구 왕산로 214',
        category: 'meet',
        startTime: '13:30',
        endTime: '13:35',
        lat: 37.580404,
        lng: 127.046138,
        memo: '청량리역 앞 만남',
        bubble: '청량리역 도착',
        walkBubble: '탕화쿵푸 이동 중',
      },
      {
        id: 'stop-2',
        name: '탕화쿵푸마라탕 청량리역점',
        address: '서울 동대문구 왕산로 209, 2층',
        category: 'food',
        startTime: '13:40',
        endTime: '14:35',
        lat: 37.580947,
        lng: 127.045866,
        memo: '영화 전 마라탕 식사',
        bubble: '마라탕 식사 중',
        walkBubble: '롯데시네마 이동 중',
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
        ticket: { movie: '듄 3', hall: '청량리 1관 LASER', seats: 'J17, J18' },
        memo: '듄 3 · 청량리 1관 LASER · J17, J18',
        bubble: '듄 3 관람 (1관 LASER)',
        walkBubble: '롯데몰 이동 중',
      },
      {
        id: 'stop-4',
        name: '롯데몰 청량리',
        address: '서울 동대문구 왕산로 214',
        category: 'shop',
        startTime: '17:30',
        endTime: '18:45',
        lat: 37.580115,
        lng: 127.04731,
        memo: '영화 후 롯데몰 구경',
        bubble: '롯데몰 구경 중',
        walkBubble: '울솔로 도보 이동 중',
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
        memo: '동대문구청 인근 울솔에서 저녁 한잔',
        bubble: '울솔 도착',
        walkBubble: '이동 중',
      },
    ],
    routeLegs: [],
  };
}

/* ---------- State ---------- */

const state = {
  activeTab: 'calendar', // 'calendar' | 'diary' | 'allmap' | 'settings'
  diaryView: 'map', // 'map' | 'detail' | 'photos'
  dates: [],
  allMedia: [],
  currentDate: null,
  currentMedia: [],
  draftDate: null,
  legs: [],
  segments: [],
  totalWeight: 1,
  progress: 0,
  isPlaying: false,
  speed: 1,
  followCouple: true,
  isPickingOnMap: false,
  lastFrameTs: 0,
  lastPanTs: 0,
  lastFaceLeft: false,
  activeStopId: null,
  // Day Photos filters
  photoFilterStopId: 'all',
  photoFilterCategory: 'all',
  // Calendar Home & AllMap filters
  archiveSearch: '',
  archiveCategory: 'all',
  archiveStatus: 'all',
  allmapCategory: 'all',
  calYear: 2026,
  calMonth: 11,
  emptySelectedDate: null,
  // Lightbox
  lightboxItems: [],
  lightboxIndex: 0,
};

let map;
let footprintsMap = null;
let footprintMarkers = [];
let baseRouteLayer;
let progressRouteLayer;
let stopMarkers = [];
let coupleMarker = null;

const el = {};

/* ---------- Utilities ---------- */

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function todayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function formatDateKorean(isoStr) {
  if (!isoStr) return '';
  const [y, m, day] = isoStr.split('-').map(Number);
  if (!y || !m || !day) return isoStr;
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return `${y}.${String(m).padStart(2, '0')}.${String(day).padStart(2, '0')} (${days[new Date(y, m - 1, day).getDay()]})`;
}

function formatShortDate(isoStr) {
  if (!isoStr) return '';
  const parts = isoStr.split('-');
  return parts.length === 3 ? `${parts[1]}.${parts[2]}` : isoStr;
}

function parseMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return 13 * 60 + 30;
  const [h, m] = hhmm.split(':').map(Number);
  return (isNaN(h) ? 13 : h) * 60 + (isNaN(m) ? 30 : m);
}

function formatMinutes(totalMin) {
  const wrapped = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  return `${String(Math.floor(wrapped / 60)).padStart(2, '0')}:${String(wrapped % 60).padStart(2, '0')}`;
}

function addMinutesToTime(hhmm, deltaMin) {
  return formatMinutes(parseMinutes(hhmm) + deltaMin);
}

function haversineMeters(a, b) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function formatDistance(meters) {
  if (!meters || meters < 10) return '바로 앞';
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(2)}km`;
}

function formatWalkMin(seconds, meters) {
  const mins = seconds ? Math.max(1, Math.round(seconds / 60)) : Math.max(1, Math.round((meters || 80) / 70));
  return `도보 ${mins}분`;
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

function getUniqueCategories(stops) {
  const seen = [];
  (stops || []).forEach((s) => {
    const c = CATEGORY_META[s.category] ? s.category : 'etc';
    if (!seen.includes(c)) seen.push(c);
  });
  return seen;
}

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.toast.classList.remove('show'), 2200);
}

/* ---------- Share URL Codec ---------- */

function encodeDateToHash(dateObj) {
  const compact = {
    d: dateObj.dateStr,
    t: dateObj.title,
    st: dateObj.status,
    rv: dateObj.review || '',
    rt: dateObj.rating || 5,
    s: dateObj.stops.map((s) => ({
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
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeDateFromHash(hashStr) {
  try {
    const clean = hashStr.replace(/^#c=/, '').trim();
    if (!clean) return null;
    let b64 = clean.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bytes = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || !Array.isArray(parsed.s) || parsed.s.length < 1) return null;
    return {
      id: `date-shared-${Date.now()}`,
      dateStr: parsed.d || todayIso(),
      title: parsed.t || '공유 코스',
      status: parsed.st === 'completed' ? 'completed' : 'planned',
      review: parsed.rv || '',
      rating: parsed.rt || 5,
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
      routeLegs: [],
    };
  } catch {
    return null;
  }
}

/* ---------- Routing ---------- */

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

async function fetchWalkingLeg(fromStop, toStop, cachedLeg) {
  const key = coordKey(fromStop, toStop);
  if (cachedLeg && cachedLeg.key === key && Array.isArray(cachedLeg.coords) && cachedLeg.coords.length >= 2) {
    return { key, ...buildLegGeometryMeta(cachedLeg.coords, cachedLeg.distance, cachedLeg.duration) };
  }
  if (PREBAKED_LEGS[key]) {
    const pre = PREBAKED_LEGS[key];
    return { key, ...buildLegGeometryMeta(pre.coords, pre.distance, pre.duration) };
  }

  try {
    const url = `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${fromStop.lng},${fromStop.lat};${toStop.lng},${toStop.lat}?overview=full&geometries=geojson`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data.routes?.[0]?.geometry) {
        const route = data.routes[0];
        const coords = route.geometry.coordinates.map((c) => [Number(c[1].toFixed(6)), Number(c[0].toFixed(6))]);
        coords.unshift([fromStop.lat, fromStop.lng]);
        coords.push([toStop.lat, toStop.lng]);
        return { key, ...buildLegGeometryMeta(coords, Math.round(route.distance), Math.round(route.duration)) };
      }
    }
  } catch {
    // fallback straight line
  }

  const straightDist = haversineMeters([fromStop.lat, fromStop.lng], [toStop.lat, toStop.lng]);
  const fallbackCoords = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    fallbackCoords.push([
      fromStop.lat + (toStop.lat - fromStop.lat) * t,
      fromStop.lng + (toStop.lng - fromStop.lng) * t,
    ]);
  }
  return { key, ...buildLegGeometryMeta(fallbackCoords, Math.round(straightDist), Math.round(straightDist / 1.2)) };
}

async function computeLegsForDate(dateObj) {
  const stops = dateObj.stops || [];
  const cachedMap = new Map((dateObj.routeLegs || []).map((l) => [l.key, l]));
  let needsRemote = false;

  for (let i = 0; i < stops.length - 1; i++) {
    const key = coordKey(stops[i], stops[i + 1]);
    if (!cachedMap.has(key) && !PREBAKED_LEGS[key]) {
      needsRemote = true;
      break;
    }
  }

  if (needsRemote) el.routeLoading.classList.add('show');
  try {
    const legs = [];
    for (let i = 0; i < stops.length - 1; i++) {
      const key = coordKey(stops[i], stops[i + 1]);
      legs.push(await fetchWalkingLeg(stops[i], stops[i + 1], cachedMap.get(key)));
    }
    return legs;
  } finally {
    el.routeLoading.classList.remove('show');
  }
}

/* ---------- Timeline Simulation ---------- */

function buildTimelineSegments() {
  const stops = state.currentDate?.stops || [];
  const segs = [];
  let cursor = 0;

  for (let i = 0; i < stops.length; i++) {
    const stop = stops[i];
    const stayDurSec = 3.0;
    const startMin = parseMinutes(stop.startTime);
    const endMin = Math.max(startMin + 5, parseMinutes(stop.endTime));

    segs.push({ type: 'stay', stopIndex: i, startW: cursor, endW: cursor + stayDurSec, weight: stayDurSec, startMin, endMin });
    cursor += stayDurSec;

    if (i < stops.length - 1) {
      const leg = state.legs[i];
      const nextStop = stops[i + 1];
      const dist = leg ? leg.distance : 300;
      const walkDurSec = Math.min(9.0, Math.max(3.5, 2.8 + (dist / 1000) * 5.5));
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
  const { coords, cumDist } = leg;
  if (coords.length < 2) return { lat: coords[0][0], lng: coords[0][1], dx: 0, partial: coords };

  let segIdx = 0;
  for (let i = 1; i < cumDist.length; i++) {
    if (cumDist[i] >= targetDist) {
      segIdx = i - 1;
      break;
    }
    segIdx = cumDist.length - 2;
  }

  const segStart = cumDist[segIdx];
  const segEnd = cumDist[segIdx + 1];
  const frac = segEnd > segStart ? (targetDist - segStart) / (segEnd - segStart) : 0;
  const a = coords[segIdx];
  const b = coords[segIdx + 1];
  const lat = a[0] + (b[0] - a[0]) * frac;
  const lng = a[1] + (b[1] - a[1]) * frac;
  const partial = coords.slice(0, segIdx + 1);
  partial.push([lat, lng]);
  return { lat, lng, dx: b[1] - a[1], partial };
}

function evaluateTimeline(progress) {
  const stops = state.currentDate?.stops || [];
  if (stops.length === 0) return null;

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
    const stop = stops[seg.stopIndex];
    const traveled = [];
    for (let i = 0; i < seg.stopIndex; i++) if (state.legs[i]) traveled.push(state.legs[i].coords);
    return { mode: 'stay', stopIndex: seg.stopIndex, stop, lat: stop.lat, lng: stop.lng, dx: 0, currentMin, traveledMulti: traveled };
  }

  const fromStop = stops[seg.fromIndex];
  const toStop = stops[seg.toIndex];
  const leg = state.legs[seg.legIndex];
  const sample = sampleAlongLeg(leg, localT);
  const traveled = [];
  for (let i = 0; i < seg.legIndex; i++) if (state.legs[i]) traveled.push(state.legs[i].coords);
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
  };
}

/* ---------- Minimalist 2-Person Walker SVG ---------- */

function createWalkerIconHtml() {
  return `
    <div id="couple-stage" class="couple-stage">
      <div id="couple-bubble" class="couple-bubble">청량리역 도착</div>
      <div class="couple-avatar">
        <div class="couple-avatar-inner">
          <svg viewBox="0 0 64 64" width="46" height="46" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="#18181B" stroke="#FFFFFF" stroke-width="3.5"/>
            <circle cx="24" cy="22" r="5.2" fill="#FFFFFF"/>
            <path d="M16 42 C16 34 19 30 24 30 C29 30 32 34 32 42" fill="#FFFFFF"/>
            <circle cx="40" cy="23.5" r="4.8" fill="#93C5FD"/>
            <path d="M33 42 C33 35 35.8 31.5 40 31.5 C44.2 31.5 47 35 47 42" fill="#60A5FA"/>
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

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap',
  }).addTo(map);

  baseRouteLayer = L.polyline([], {
    color: '#94A3B8',
    weight: 4.5,
    opacity: 0.72,
    dashArray: '7 8',
    lineCap: 'round',
    lineJoin: 'round',
  }).addTo(map);

  progressRouteLayer = L.polyline([], {
    color: '#2563EB',
    weight: 5.5,
    opacity: 0.96,
    lineCap: 'round',
    lineJoin: 'round',
  }).addTo(map);

  coupleMarker = L.marker([37.580404, 127.046138], {
    icon: L.divIcon({
      className: 'couple-marker-wrap',
      html: createWalkerIconHtml(),
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    }),
    zIndexOffset: 1000,
    interactive: false,
  }).addTo(map);

  map.on('dragstart', () => {
    if (state.followCouple) setFollowCouple(false);
  });

  map.on('click', async (evt) => {
    if (!state.isPickingOnMap) return;
    const { lat, lng } = evt.latlng;
    exitPickOnMapMode();
    await addPickedLocationToDraft(lat, lng);
  });
}

function renderCourseOnMap() {
  stopMarkers.forEach((m) => map.removeLayer(m));
  stopMarkers = [];

  baseRouteLayer.setLatLngs(state.legs.map((l) => l.coords));

  const stops = state.currentDate?.stops || [];
  stops.forEach((stop, idx) => {
    const hasMedia = state.currentMedia.some((m) => m.stopId === stop.id);
    const html = `
      <div class="stop-pin" data-stop-idx="${idx}">
        <span class="stop-num">${idx + 1}</span>
        <span class="stop-name-text">${escapeHtml(stop.name)}</span>
        ${hasMedia ? '<span class="stop-photo-dot" title="사진 있음"></span>' : ''}
      </div>
    `;
    const marker = L.marker([stop.lat, stop.lng], {
      icon: L.divIcon({ className: 'stop-marker-wrap', html, iconSize: [0, 0], iconAnchor: [0, 0] }),
      zIndexOffset: 500 + idx,
    }).addTo(map);

    marker.on('click', () => jumpToStop(idx));
    stopMarkers.push(marker);
  });

  fitMapToCourse();
}

function fitMapToCourse() {
  const pts = [];
  (state.currentDate?.stops || []).forEach((s) => pts.push([s.lat, s.lng]));
  state.legs.forEach((l) => l.coords.forEach((c) => pts.push(c)));
  if (pts.length === 0) return;
  if (pts.length === 1) {
    map.setView(pts[0], 17);
    return;
  }
  map.fitBounds(L.latLngBounds(pts), {
    paddingTopLeft: [48, 56],
    paddingBottomRight: [48, 225],
    maxZoom: 16,
  });
}

/* ---------- Diary Header + Map Dock Sync ---------- */

function renderDiaryHeader() {
  const d = state.currentDate;
  if (!d) return;
  const stops = d.stops || [];
  const statusTxt = d.status === 'completed' ? '완료' : '예정';
  el.headerTitle.textContent = d.title;
  el.headerMeta.textContent = `${d.dateStr.replace(/-/g, '.')} · ${statusTxt} · ${stops.length}곳`;
  el.tabPhotoCount.textContent = String(state.currentMedia.length);

  const staySegs = state.segments.filter((s) => s.type === 'stay');
  el.scrubberTicks.innerHTML = staySegs
    .map((seg, i) => {
      const pct = Math.min(97, Math.max(3, (seg.startW / state.totalWeight) * 100));
      return `<button type="button" class="tick-btn" data-tick-idx="${i}" style="left:${pct.toFixed(2)}%;" title="${escapeHtml(stops[i]?.name || '')}">${i + 1}</button>`;
    })
    .join('');

  el.scrubberTicks.querySelectorAll('[data-tick-idx]').forEach((btn) => {
    btn.addEventListener('click', () => jumpToStop(Number(btn.getAttribute('data-tick-idx'))));
  });
}

function renderDockPhotosForStop(stopId) {
  state.activeStopId = stopId;
  const items = state.currentMedia.filter((m) => m.stopId === stopId);
  if (items.length === 0) {
    el.dockPhotoThumbs.innerHTML = `<span class="dock-thumb-hint">이 장소의 사진·영상을 여러 장 추가할 수 있습니다</span>`;
    return;
  }
  el.dockPhotoThumbs.innerHTML = items
    .map((m, idx) => {
      const inner =
        m.mediaType === 'video'
          ? `<video src="${m.url}" muted playsinline></video>`
          : `<img src="${m.url}" alt="${escapeHtml(m.caption || '')}" loading="lazy" />`;
      return `<button type="button" class="dock-thumb-btn" data-dock-lb="${idx}">${inner}</button>`;
    })
    .join('');

  el.dockPhotoThumbs.querySelectorAll('[data-dock-lb]').forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(items, Number(btn.getAttribute('data-dock-lb'))));
  });
}

function updateSimulationFrame(progress, allowPan = true) {
  state.progress = Math.max(0, Math.min(1, progress));
  const snap = evaluateTimeline(state.progress);
  if (!snap) return;

  el.timelineSlider.value = Math.round(state.progress * 1000);
  el.timelineSlider.style.setProperty('--progress', `${(state.progress * 100).toFixed(2)}%`);
  el.liveClock.textContent = formatMinutes(snap.currentMin);

  coupleMarker.setLatLng([snap.lat, snap.lng]);
  progressRouteLayer.setLatLngs(snap.traveledMulti);

  const stageEl = document.getElementById('couple-stage');
  const bubbleEl = document.getElementById('couple-bubble');

  if (snap.mode === 'walk') {
    if (Math.abs(snap.dx) > 0.000008) state.lastFaceLeft = snap.dx < 0;
    if (stageEl) {
      stageEl.classList.add('is-walking');
      stageEl.classList.toggle('face-left', state.lastFaceLeft);
    }
    if (bubbleEl) bubbleEl.textContent = snap.fromStop.walkBubble || `${snap.toStop.name} 이동 중`;

    el.phaseBadge.className = 'phase-badge walking';
    el.phaseBadge.textContent = `이동 · ${formatDistance(snap.leg.distance)}`;
    el.timeRangeLabel.textContent = `${snap.fromStop.endTime} → ${snap.toStop.startTime}`;
    el.activePlaceName.textContent = `${snap.fromStop.name} → ${snap.toStop.name}`;
    el.activeTicketStrip.classList.add('hidden');
    el.activeTicketStrip.innerHTML = '';
    el.activePlaceMemo.textContent = `${formatWalkMin(snap.leg.duration, snap.leg.distance)} · 도보 경로`;
    updateExternalMapLinks(snap.toStop);
    highlightActiveStop(snap.toIndex, snap.fromIndex);
    if (state.activeStopId !== snap.toStop.id) renderDockPhotosForStop(snap.toStop.id);
  } else {
    const meta = CATEGORY_META[snap.stop.category] || CATEGORY_META.etc;
    if (stageEl) {
      stageEl.classList.remove('is-walking');
      stageEl.classList.remove('face-left');
    }
    if (bubbleEl) bubbleEl.textContent = snap.stop.bubble || meta.defaultBubble;

    el.phaseBadge.className = 'phase-badge';
    el.phaseBadge.textContent = meta.label;
    el.timeRangeLabel.textContent = `${snap.stop.startTime} - ${snap.stop.endTime}`;
    el.activePlaceName.textContent = snap.stop.name;

    if (snap.stop.ticket && (snap.stop.ticket.movie || snap.stop.ticket.hall || snap.stop.ticket.seats)) {
      const tk = snap.stop.ticket;
      el.activeTicketStrip.innerHTML = `
        ${tk.movie ? `<span class="ticket-pill accent">${escapeHtml(tk.movie)}</span>` : ''}
        ${tk.hall ? `<span class="ticket-pill">${escapeHtml(tk.hall)}</span>` : ''}
        ${tk.seats ? `<span class="ticket-pill">${escapeHtml(tk.seats)}</span>` : ''}
      `;
      el.activeTicketStrip.classList.remove('hidden');
      el.activePlaceMemo.textContent = snap.stop.address || '';
    } else {
      el.activeTicketStrip.classList.add('hidden');
      el.activeTicketStrip.innerHTML = '';
      el.activePlaceMemo.textContent = snap.stop.memo || snap.stop.address || '';
    }
    updateExternalMapLinks(snap.stop);
    highlightActiveStop(snap.stopIndex, snap.stopIndex - 1);
    if (state.activeStopId !== snap.stop.id) renderDockPhotosForStop(snap.stop.id);
  }

  const staySegs = state.segments.filter((s) => s.type === 'stay');
  const activeIdx = snap.mode === 'stay' ? snap.stopIndex : snap.toIndex;
  el.scrubberTicks.querySelectorAll('.tick-btn').forEach((btn, i) => {
    const seg = staySegs[i];
    if (!seg) return;
    btn.classList.toggle('passed', state.progress * state.totalWeight >= seg.startW - 0.01);
    btn.classList.toggle('current', i === activeIdx);
  });

  if (allowPan && state.followCouple) {
    const now = performance.now();
    if (now - state.lastPanTs > 420) {
      state.lastPanTs = now;
      const targetPt = map.project([snap.lat, snap.lng], map.getZoom());
      targetPt.y += 75;
      map.panTo(map.unproject(targetPt, map.getZoom()), { animate: true, duration: 0.45, easeLinearity: 0.35 });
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
    m.setZIndexOffset(idx === activeIdx ? 900 : 500 + idx);
    const pin = m.getElement()?.querySelector('.stop-pin');
    if (!pin) return;
    pin.classList.toggle('is-active', idx === activeIdx);
    pin.classList.toggle('is-visited', idx <= visitedUpToIdx);
  });
}

function setPlaying(playing) {
  state.isPlaying = playing;
  el.playBtn.classList.toggle('playing', playing);
  el.playIcon.textContent = playing ? '⏸' : '▶';
  el.playLabel.textContent = playing ? '일시정지' : state.progress >= 0.995 ? '다시 재생' : '재생';
  if (playing) {
    if (state.progress >= 0.995) state.progress = 0;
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
    showToast('시뮬레이션 완료');
    return;
  }
  updateSimulationFrame(nextProgress, true);
  requestAnimationFrame(animationLoop);
}

function jumpToStop(stopIdx) {
  const staySeg = state.segments.find((s) => s.type === 'stay' && s.stopIndex === stopIdx);
  if (!staySeg) return;
  const p = Math.min(1, (staySeg.startW + 0.05) / state.totalWeight);
  state.lastPanTs = 0;
  setFollowCouple(true);
  updateSimulationFrame(p, true);
}

function getCurrentStopIndex() {
  const snap = evaluateTimeline(state.progress);
  if (!snap) return 0;
  return snap.mode === 'stay' ? snap.stopIndex : snap.fromIndex;
}

function setFollowCouple(enabled) {
  state.followCouple = enabled;
  el.btnToggleFollow.classList.toggle('active', enabled);
}

/* ---------- SUB-VIEW 1B: DETAILED DIARY ---------- */

function renderDetailView() {
  const d = state.currentDate;
  if (!d) return;
  const stops = d.stops || [];
  const totalDist = state.legs.reduce((sum, l) => sum + (l ? l.distance : 0), 0);
  const totalDurSec = state.legs.reduce((sum, l) => sum + (l ? l.duration : 0), 0);
  const firstTime = stops[0]?.startTime || '13:30';
  const lastTime = stops[stops.length - 1]?.endTime || '21:30';

  el.detailDateLabel.textContent = formatDateKorean(d.dateStr);
  el.btnDetailToggleStatus.className = `status-pill ${d.status}`;
  el.btnDetailToggleStatus.textContent = d.status === 'completed' ? '완료 · 예정으로' : '예정 · 완료로 전환';
  el.detailTitle.textContent = d.title;
  el.inputDayDiary.value = d.review || '';

  el.detailSummaryPills.innerHTML = `
    <span class="stat-pill">${escapeHtml(firstTime)} - ${escapeHtml(lastTime)}</span>
    <span class="stat-pill">${stops.length}곳</span>
    <span class="stat-pill">${formatDistance(totalDist)} (${formatWalkMin(totalDurSec, totalDist)})</span>
    <span class="stat-pill">사진 ${state.currentMedia.length}</span>
  `;

  const cats = getUniqueCategories(stops);
  el.detailCategoryTags.innerHTML = cats
    .map((c) => `<span class="cat-tag">#${CATEGORY_META[c].label}</span>`)
    .join('');

  const curRating = d.rating || 5;
  el.detailRatingRow.innerHTML = [1, 2, 3, 4, 5]
    .map((n) => `<button type="button" class="star-btn ${n <= curRating ? 'on' : ''}" data-set-rating="${n}">★</button>`)
    .join('');

  el.detailRatingRow.querySelectorAll('[data-set-rating]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      state.currentDate.rating = Number(btn.getAttribute('data-set-rating'));
      await DataService.saveDate(state.currentDate);
      await refreshAllDatesList();
      renderDetailView();
      showToast(`평점 ${state.currentDate.rating}점 저장`);
    });
  });

  // Render stop-by-stop detailed cards with inline note & per-stop multi-photo grid
  let html = '';
  stops.forEach((s, i) => {
    const meta = CATEGORY_META[s.category] || CATEGORY_META.etc;
    const stopMedia = state.currentMedia.filter((m) => m.stopId === s.id);
    const ticketHtml =
      s.ticket && (s.ticket.movie || s.ticket.hall || s.ticket.seats)
        ? `<div class="detail-ticket-box">${[s.ticket.movie, s.ticket.hall, s.ticket.seats].filter(Boolean).map((v) => `<span>${escapeHtml(v)}</span>`).join('<span>·</span>')}</div>`
        : '';

    const mediaTilesHtml = stopMedia
      .map((m, mIdx) => {
        const inner =
          m.mediaType === 'video'
            ? `<video src="${m.url}" muted playsinline></video><span class="photo-tile-badge">영상</span>`
            : `<img src="${m.url}" alt="${escapeHtml(m.caption || '')}" loading="lazy" />`;
        return `<button type="button" class="photo-tile" data-detail-open-lb="${s.id}" data-lb-idx="${mIdx}">${inner}</button>`;
      })
      .join('');

    html += `
      <article class="detail-stop-card">
        <div class="detail-stop-head">
          <div class="detail-stop-title-wrap">
            <span class="detail-stop-num">${i + 1}</span>
            <div>
              <h3 class="detail-stop-name">${escapeHtml(s.name)}</h3>
              <div style="font-size:11px; color:var(--ink-secondary); font-weight:700;">${escapeHtml(s.startTime)} - ${escapeHtml(s.endTime)} · ${meta.label}</div>
            </div>
          </div>
          <button type="button" class="mini-pill-btn" data-detail-jump-map="${i}">지도 보기</button>
        </div>
        ${s.address ? `<div class="detail-stop-sub">${escapeHtml(s.address)}</div>` : ''}
        ${ticketHtml}

        <div class="stop-inline-note">
          <input type="text" class="text-input" style="height:34px; font-size:12px;" data-stop-note-input="${s.id}" value="${escapeHtml(s.memo || '')}" placeholder="이 장소 메모 남기기" />
          <button type="button" class="btn btn-soft btn-xs" style="height:34px;" data-save-stop-note="${s.id}">저장</button>
        </div>

        <div class="detail-photo-grid">
          ${mediaTilesHtml}
          <label class="photo-tile-add">
            <span style="font-size:18px; line-height:1;">+</span>
            <span>사진 추가</span>
            <input type="file" accept="image/*,video/*" multiple hidden data-stop-file-input="${s.id}" />
          </label>
        </div>
      </article>
    `;

    if (i < stops.length - 1 && state.legs[i]) {
      const leg = state.legs[i];
      html += `<div class="detail-walk-divider">도보 이동 · ${formatDistance(leg.distance)} (${formatWalkMin(leg.duration, leg.distance)})</div>`;
    }
  });

  el.detailStopsList.innerHTML = html;

  // Bind detail stop actions
  el.detailStopsList.querySelectorAll('[data-detail-jump-map]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-detail-jump-map'));
      switchDiaryView('map');
      setTimeout(() => jumpToStop(idx), 80);
    });
  });

  el.detailStopsList.querySelectorAll('[data-save-stop-note]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const sid = btn.getAttribute('data-save-stop-note');
      const input = el.detailStopsList.querySelector(`[data-stop-note-input="${sid}"]`);
      const targetStop = state.currentDate.stops.find((s) => s.id === sid);
      if (!targetStop || !input) return;
      targetStop.memo = input.value.trim();
      if (targetStop.memo) targetStop.bubble = targetStop.memo.slice(0, 22);
      await DataService.saveDate(state.currentDate);
      await refreshAllDatesList();
      updateSimulationFrame(state.progress, false);
      showToast('장소 메모 저장됨');
    });
  });

  el.detailStopsList.querySelectorAll('[data-stop-file-input]').forEach((input) => {
    input.addEventListener('change', async (e) => {
      const sid = input.getAttribute('data-stop-file-input');
      await uploadMediaFilesToStop(sid, e.target.files);
      e.target.value = '';
    });
  });

  el.detailStopsList.querySelectorAll('[data-detail-open-lb]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.getAttribute('data-detail-open-lb');
      const idx = Number(btn.getAttribute('data-lb-idx'));
      const items = state.currentMedia.filter((m) => m.stopId === sid);
      openLightbox(items, idx);
    });
  });
}

/* ---------- SUB-VIEW 1C: DAY ALL PHOTOS (장소별 · 카테고리별 필터) ---------- */

function renderDayPhotosView() {
  const d = state.currentDate;
  if (!d) return;
  const stops = d.stops || [];
  const stopMap = new Map(stops.map((s, idx) => [s.id, { ...s, idx }]));

  // Populate stop selector for bulk upload
  const prevSel = el.selectUploadStop.value;
  el.selectUploadStop.innerHTML = stops
    .map((s, idx) => `<option value="${s.id}">${idx + 1}. ${escapeHtml(s.name)} (${(CATEGORY_META[s.category] || CATEGORY_META.etc).label})</option>`)
    .join('');
  if (prevSel && stopMap.has(prevSel)) {
    el.selectUploadStop.value = prevSel;
  } else if (state.activeStopId && stopMap.has(state.activeStopId)) {
    el.selectUploadStop.value = state.activeStopId;
  }

  // Stop filter chips
  const stopFilterChips = [
    { id: 'all', label: `전체 장소 (${state.currentMedia.length})` },
    ...stops.map((s, idx) => {
      const cnt = state.currentMedia.filter((m) => m.stopId === s.id).length;
      return { id: s.id, label: `${idx + 1}. ${s.name}${cnt ? ` (${cnt})` : ''}` };
    }),
  ];

  el.photoStopFilters.innerHTML = stopFilterChips
    .map(
      (c) =>
        `<button type="button" class="chip-btn ${state.photoFilterStopId === c.id ? 'active' : ''}" data-photo-stop="${c.id}">${escapeHtml(c.label)}</button>`
    )
    .join('');

  el.photoStopFilters.querySelectorAll('[data-photo-stop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.photoFilterStopId = btn.getAttribute('data-photo-stop');
      state.photoFilterCategory = 'all';
      renderDayPhotosView();
    });
  });

  // Category filter chips for this day
  const cats = getUniqueCategories(stops);
  el.photoCatFilters.innerHTML = [
    { key: 'all', label: '전체 카테고리' },
    ...cats.map((c) => {
      const cnt = state.currentMedia.filter((m) => stopMap.get(m.stopId)?.category === c).length;
      return { key: c, label: `${CATEGORY_META[c].label}${cnt ? ` (${cnt})` : ''}` };
    }),
  ]
    .map(
      (c) =>
        `<button type="button" class="chip-btn cat ${state.photoFilterCategory === c.key ? 'active' : ''}" data-photo-cat="${c.key}">${escapeHtml(c.label)}</button>`
    )
    .join('');

  el.photoCatFilters.querySelectorAll('[data-photo-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.photoFilterCategory = btn.getAttribute('data-photo-cat');
      state.photoFilterStopId = 'all';
      renderDayPhotosView();
    });
  });

  // Filter day photos
  let filtered = state.currentMedia;
  if (state.photoFilterStopId !== 'all') {
    filtered = filtered.filter((m) => m.stopId === state.photoFilterStopId);
  }
  if (state.photoFilterCategory !== 'all') {
    filtered = filtered.filter((m) => stopMap.get(m.stopId)?.category === state.photoFilterCategory);
  }

  if (filtered.length === 0) {
    el.dayPhotosGrid.innerHTML = `
      <div class="photo-empty-box">
        <div style="font-weight:800; color:var(--ink-primary); margin-bottom:4px;">등록된 사진이 없습니다</div>
        <div>위에서 장소를 고르고 <strong>+ 여러 장 추가</strong>로 사진·영상을 올려보세요.</div>
      </div>
    `;
    return;
  }

  el.dayPhotosGrid.innerHTML = filtered
    .map((m, idx) => {
      const st = stopMap.get(m.stopId);
      const badgeText = st ? st.name : '장소';
      const inner =
        m.mediaType === 'video'
          ? `<video src="${m.url}" muted playsinline></video><span class="photo-tile-badge">영상 · ${escapeHtml(badgeText)}</span>`
          : `<img src="${m.url}" alt="${escapeHtml(m.caption || '')}" loading="lazy" /><span class="photo-tile-badge">${escapeHtml(badgeText)}</span>`;
      return `<button type="button" class="photo-tile" data-day-lb="${idx}">${inner}</button>`;
    })
    .join('');

  el.dayPhotosGrid.querySelectorAll('[data-day-lb]').forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(filtered, Number(btn.getAttribute('data-day-lb'))));
  });
}

/* ---------- Media Upload & Lightbox ---------- */

async function uploadMediaFilesToStop(stopId, files) {
  if (!files || files.length === 0 || !state.currentDate) return;
  const targetStopId = stopId || state.activeStopId || state.currentDate.stops[0]?.id;
  if (!targetStopId) return;

  showToast(`${files.length}개 파일 저장 중...`);
  let uploaded = 0;
  for (const file of Array.from(files)) {
    try {
      await DataService.addMedia({ dateId: state.currentDate.id, stopId: targetStopId, file, caption: '' });
      uploaded++;
    } catch (err) {
      showToast(err.message || '업로드 실패');
    }
  }

  if (uploaded > 0) {
    state.currentMedia = await DataService.listMediaByDate(state.currentDate.id);
    await refreshAllDatesList();
    renderCourseOnMap();
    renderDiaryHeader();
    renderDockPhotosForStop(state.activeStopId || targetStopId);
    renderDetailView();
    renderDayPhotosView();
    showToast(`${uploaded}개 저장 완료`);
  }
}

function openLightbox(items, index = 0) {
  if (!items || items.length === 0) return;
  state.lightboxItems = items;
  state.lightboxIndex = Math.max(0, Math.min(items.length - 1, index));
  renderLightbox();
  el.lightboxOverlay.classList.add('open');
}

function renderLightbox() {
  const item = state.lightboxItems[state.lightboxIndex];
  if (!item) return;

  el.lightboxMeta.textContent = `${state.lightboxIndex + 1} / ${state.lightboxItems.length}`;
  // Find stop & category label
  let placeLabel = '';
  const dateObj = state.dates.find((d) => d.id === item.dateId) || state.currentDate;
  const stop = dateObj?.stops?.find((s) => s.id === item.stopId);
  if (stop) {
    const cat = (CATEGORY_META[stop.category] || CATEGORY_META.etc).label;
    placeLabel = `${stop.name} · ${cat}`;
  }
  el.lightboxPlaceTag.textContent = placeLabel;

  el.lightboxCaptionInput.value = item.caption || '';
  el.btnLightboxPrev.disabled = state.lightboxIndex <= 0;
  el.btnLightboxNext.disabled = state.lightboxIndex >= state.lightboxItems.length - 1;

  el.lightboxStage.innerHTML =
    item.mediaType === 'video'
      ? `<video src="${item.url}" controls autoplay playsinline></video>`
      : `<img src="${item.url}" alt="${escapeHtml(item.caption || '')}" />`;
}

function closeLightbox() {
  el.lightboxOverlay.classList.remove('open');
  el.lightboxStage.innerHTML = '';
}

/* ---------- Date Selection & Data Refresh ---------- */

async function selectDate(dateObj, { targetDiaryView = 'map', autoPlay = false, openDiary = true } = {}) {
  setPlaying(false);
  state.currentDate = clone(dateObj);
  state.currentMedia = await DataService.listMediaByDate(dateObj.id);
  state.legs = await computeLegsForDate(state.currentDate);
  state.photoFilterStopId = 'all';
  state.photoFilterCategory = 'all';

  if (state.legs.length > 0 && (!dateObj.routeLegs || dateObj.routeLegs.length !== state.legs.length)) {
    state.currentDate.routeLegs = state.legs.map((l) => ({
      key: l.key,
      distance: l.distance,
      duration: l.duration,
      coords: l.coords,
    }));
    await DataService.saveDate(state.currentDate);
    await refreshAllDatesList();
  }

  buildTimelineSegments();

  if (openDiary) {
    switchTab('diary');
    switchDiaryView(targetDiaryView);
    if (targetDiaryView === 'map' && map) {
      map.invalidateSize();
    }
  }

  renderCourseOnMap();
  renderDiaryHeader();
  renderDetailView();
  renderDayPhotosView();
  setFollowCouple(true);
  state.lastPanTs = 0;
  state.activeStopId = null;
  updateSimulationFrame(0, false);

  if (openDiary && targetDiaryView === 'map') {
    setTimeout(() => {
      if (state.activeTab === 'diary' && state.diaryView === 'map' && map) {
        map.invalidateSize();
        if (!state.isPlaying) fitMapToCourse();
        updateSimulationFrame(state.progress, false);
      }
    }, 90);
    if (autoPlay) setTimeout(() => setPlaying(true), 250);
  }
}

async function refreshAllDatesList() {
  state.dates = await DataService.listDates();
  state.allMedia = await DataService.listAllMedia();
}

function syncCalendarMonthToDate(isoStr) {
  if (!isoStr) return;
  const [y, m] = isoStr.split('-').map(Number);
  if (y && m) {
    state.calYear = y;
    state.calMonth = m - 1;
  }
}

/* ---------- TAB 1 (MAIN HOME): CALENDAR & DIARY LIST ---------- */

function getFilteredHomeDates() {
  let list = state.dates;
  if (state.archiveStatus !== 'all') {
    list = list.filter((d) => d.status === state.archiveStatus);
  }
  if (state.archiveCategory !== 'all') {
    list = list.filter((d) => (d.stops || []).some((s) => s.category === state.archiveCategory));
  }
  if (state.archiveSearch.trim()) {
    const q = state.archiveSearch.trim().toLowerCase();
    list = list.filter(
      (d) =>
        (d.title || '').toLowerCase().includes(q) ||
        (d.review || '').toLowerCase().includes(q) ||
        (d.stops || []).some((s) => (s.name || '').toLowerCase().includes(q) || (s.memo || '').toLowerCase().includes(q))
    );
  }
  return list;
}

function renderCalendarHome() {
  renderCalendar();
  renderArchiveCategoryChips();
  renderDateHistoryList();
}

function renderArchiveCategoryChips() {
  const entries = [
    { key: 'all', label: '전체' },
    ...Object.entries(CATEGORY_META).map(([key, v]) => ({ key, label: v.label })),
  ];
  el.archiveCatChips.innerHTML = entries
    .map(
      (c) =>
        `<button type="button" class="chip-btn cat ${state.archiveCategory === c.key ? 'active' : ''}" data-archive-cat="${c.key}">${c.label}</button>`
    )
    .join('');

  el.archiveCatChips.querySelectorAll('[data-archive-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.archiveCategory = btn.getAttribute('data-archive-cat');
      renderCalendarHome();
    });
  });
}

function renderCalendar() {
  const y = state.calYear;
  const m = state.calMonth;
  el.calMonthLabel.textContent = `${y}년 ${m + 1}월`;

  const monthPrefix = `${y}-${String(m + 1).padStart(2, '0')}-`;
  const monthCount = state.dates.filter((d) => (d.dateStr || '').startsWith(monthPrefix)).length;
  el.homeMonthSummary.textContent = `${m + 1}월 기록 ${monthCount}건 · 전체 ${state.dates.length}건`;

  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const todayStr = todayIso();

  const byDate = new Map();
  state.dates.forEach((d) => {
    if (!byDate.has(d.dateStr)) byDate.set(d.dateStr, []);
    byDate.get(d.dateStr).push(d);
  });

  const heartSvg = `<svg class="cal-heart" viewBox="0 0 24 24" fill="#EF4444" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;

  let html = '';
  for (let i = 0; i < firstDay; i++) html += `<div class="cal-cell empty"></div>`;
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const entries = byDate.get(iso) || [];
    const hasEntry = entries.length > 0;
    const classes = [
      'cal-cell',
      iso === todayStr ? 'is-today' : '',
      hasEntry ? 'has-entry' : '',
      !hasEntry && state.emptySelectedDate === iso ? 'selected' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const aria = `${y}년 ${m + 1}월 ${day}일${hasEntry ? ` · ${entries[0].title}` : ''}`;
    html += `<button type="button" class="${classes}" data-cal-day="${iso}" aria-label="${escapeHtml(aria)}"><span>${day}</span><span class="cal-mark-slot">${hasEntry ? heartSvg : ''}</span></button>`;
  }
  el.calGrid.innerHTML = html;

  el.calGrid.querySelectorAll('[data-cal-day]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const iso = btn.getAttribute('data-cal-day');
      const entries = byDate.get(iso) || [];
      if (entries.length > 0) {
        state.emptySelectedDate = null;
        await selectDate(entries[0], { openDiary: true, targetDiaryView: 'map', autoPlay: false });
      } else {
        state.emptySelectedDate = state.emptySelectedDate === iso ? null : iso;
        renderCalendar();
      }
    });
  });

  if (state.emptySelectedDate) {
    el.calEmptyBar.classList.remove('hidden');
    el.calEmptyText.textContent = `${formatDateKorean(state.emptySelectedDate)} · 기록 없음`;
  } else {
    el.calEmptyBar.classList.add('hidden');
  }
}

function renderDateHistoryList() {
  const list = getFilteredHomeDates();
  if (el.listSectionTitle) {
    el.listSectionTitle.textContent = `등록된 코스 기록 (${list.length})`;
  }

  if (list.length === 0) {
    el.dateHistoryList.innerHTML = `
      <div class="card" style="text-align:center; padding:26px 16px;">
        <div style="font-size:13.5px; font-weight:700; color:var(--ink-secondary); margin-bottom:10px;">조건에 맞는 기록이 없습니다.</div>
        <button type="button" id="btn-empty-new-date" class="btn btn-dark btn-sm">+ 새 날짜 기록 추가</button>
      </div>
    `;
    document.getElementById('btn-empty-new-date')?.addEventListener('click', () => openNewDateModal(state.emptySelectedDate || todayIso()));
    return;
  }

  el.dateHistoryList.innerHTML = list
    .map((d) => {
      const media = state.allMedia.filter((m) => m.dateId === d.id);
      const totalDist = (d.routeLegs || []).reduce((sum, l) => sum + (l.distance || 0), 0);
      const cats = getUniqueCategories(d.stops);
      const catTagsHtml = cats.map((c) => `<span class="cat-tag">#${CATEGORY_META[c].label}</span>`).join('');
      const routeText = (d.stops || []).map((s) => escapeHtml(s.name)).join(' → ');
      const thumbsHtml =
        media.length > 0
          ? `<div class="history-thumbs">${media
              .slice(0, 6)
              .map((m, idx) =>
                m.mediaType === 'video'
                  ? `<video class="history-thumb" src="${m.url}" muted playsinline data-card-lb="${d.id}" data-lb-idx="${idx}"></video>`
                  : `<img class="history-thumb" src="${m.url}" alt="" loading="lazy" data-card-lb="${d.id}" data-lb-idx="${idx}" />`
              )
              .join('')}</div>`
          : '';

      return `
        <article class="history-card">
          <div class="history-card-top">
            <span class="history-date-label">${escapeHtml(formatDateKorean(d.dateStr))}</span>
            <button type="button" class="status-pill ${d.status}" data-toggle-card-status="${d.id}">
              ${d.status === 'completed' ? '완료' : '예정'}
            </button>
          </div>
          <h3 class="history-title" style="cursor:pointer;" data-open-date="${d.id}" data-open-view="map">${escapeHtml(d.title)}</h3>
          <div class="cat-tag-row" style="margin:0 0 7px;">${catTagsHtml}</div>
          <p class="history-route-line" style="cursor:pointer;" data-open-date="${d.id}" data-open-view="map">${routeText}</p>
          ${d.review ? `<p class="history-review">${escapeHtml(d.review)}</p>` : ''}
          ${thumbsHtml}
          <div class="history-card-foot">
            <span class="history-meta-info">${d.stops.length}곳${totalDist ? ` · ${formatDistance(totalDist)}` : ''}${media.length ? ` · 사진 ${media.length}` : ''}</span>
            <div class="history-card-actions">
              <button type="button" class="btn btn-danger-soft btn-xs" data-del-date="${d.id}">삭제</button>
              <button type="button" class="btn btn-soft btn-xs" data-open-date="${d.id}" data-open-view="detail">상세</button>
              <button type="button" class="btn btn-soft btn-xs" data-open-date="${d.id}" data-open-view="photos">사진</button>
              <button type="button" class="btn btn-dark btn-xs" data-open-date="${d.id}" data-open-view="map">지도</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  el.dateHistoryList.querySelectorAll('[data-open-date]').forEach((node) => {
    node.addEventListener('click', async () => {
      const target = state.dates.find((d) => d.id === node.getAttribute('data-open-date'));
      const view = node.getAttribute('data-open-view') || 'map';
      if (target) await selectDate(target, { openDiary: true, targetDiaryView: view, autoPlay: false });
    });
  });

  el.dateHistoryList.querySelectorAll('[data-card-lb]').forEach((node) => {
    node.addEventListener('click', () => {
      const did = node.getAttribute('data-card-lb');
      const idx = Number(node.getAttribute('data-lb-idx'));
      const items = state.allMedia.filter((m) => m.dateId === did);
      openLightbox(items, idx);
    });
  });

  el.dateHistoryList.querySelectorAll('[data-toggle-card-status]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = state.dates.find((d) => d.id === btn.getAttribute('data-toggle-card-status'));
      if (!target) return;
      target.status = target.status === 'completed' ? 'planned' : 'completed';
      await DataService.saveDate(target);
      await refreshAllDatesList();
      if (state.currentDate?.id === target.id) {
        state.currentDate.status = target.status;
        renderDiaryHeader();
        renderDetailView();
      }
      renderCalendarHome();
      showToast(target.status === 'completed' ? '완료 처리됨' : '예정으로 변경됨');
    });
  });

  el.dateHistoryList.querySelectorAll('[data-del-date]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (state.dates.length <= 1) {
        showToast('최소 1개 기록은 유지되어야 합니다.');
        return;
      }
      const id = btn.getAttribute('data-del-date');
      const target = state.dates.find((d) => d.id === id);
      if (!target || !confirm(`"${target.title}" 기록과 사진을 삭제할까요?`)) return;
      await DataService.deleteDate(id);
      await refreshAllDatesList();
      if (state.currentDate?.id === id && state.dates[0]) {
        state.currentDate = clone(state.dates[0]);
      }
      renderCalendarHome();
      showToast('삭제되었습니다.');
    });
  });
}

/* ---------- TAB 2: CUMULATIVE FOOTPRINTS MAP ---------- */

function renderAllMapTab() {
  renderAllMapCategoryChips();
  renderFootprintsMap();
}

function renderAllMapCategoryChips() {
  const entries = [
    { key: 'all', label: '전체' },
    ...Object.entries(CATEGORY_META).map(([key, v]) => ({ key, label: v.label })),
  ];
  el.allmapCatChips.innerHTML = entries
    .map(
      (c) =>
        `<button type="button" class="chip-btn cat ${state.allmapCategory === c.key ? 'active' : ''}" data-allmap-cat="${c.key}">${c.label}</button>`
    )
    .join('');

  el.allmapCatChips.querySelectorAll('[data-allmap-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.allmapCategory = btn.getAttribute('data-allmap-cat');
      renderAllMapTab();
    });
  });
}

function renderFootprintsMap() {
  const filteredDates =
    state.allmapCategory === 'all'
      ? state.dates
      : state.dates.filter((d) => (d.stops || []).some((s) => s.category === state.allmapCategory));

  const allStops = [];
  let totalMeters = 0;

  filteredDates.forEach((d) => {
    (d.routeLegs || []).forEach((l) => (totalMeters += l.distance || 0));
    (d.stops || []).forEach((s) => {
      if (state.allmapCategory === 'all' || s.category === state.allmapCategory) {
        allStops.push({ ...s, dateObj: d });
      }
    });
  });

  const mediaCount = state.allMedia.filter((m) => filteredDates.some((d) => d.id === m.dateId)).length;

  el.footprintsStats.innerHTML = `
    <div class="stat-box"><span class="stat-val">${filteredDates.length}</span><span class="stat-lbl">일정</span></div>
    <div class="stat-box"><span class="stat-val">${allStops.length}</span><span class="stat-lbl">장소</span></div>
    <div class="stat-box"><span class="stat-val">${(totalMeters / 1000).toFixed(1)}km</span><span class="stat-lbl">도보</span></div>
    <div class="stat-box"><span class="stat-val">${mediaCount}</span><span class="stat-lbl">사진/영상</span></div>
  `;

  if (!footprintsMap) {
    footprintsMap = L.map('footprints-map', { center: [37.578, 127.045], zoom: 14, zoomControl: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(footprintsMap);
  }

  setTimeout(() => {
    footprintsMap.invalidateSize();
    footprintMarkers.forEach((m) => footprintsMap.removeLayer(m));
    footprintMarkers = [];

    const pts = [];
    allStops.forEach((item, idx) => {
      const catLabel = (CATEGORY_META[item.category] || CATEGORY_META.etc).label;
      const photoCnt = state.allMedia.filter((m) => m.dateId === item.dateObj.id && m.stopId === item.id).length;
      const icon = L.divIcon({
        className: 'stop-marker-wrap',
        html: `<div class="stop-pin is-visited"><span class="stop-num">${idx + 1}</span>${photoCnt ? '<span class="stop-photo-dot"></span>' : ''}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      const marker = L.marker([item.lat, item.lng], { icon }).addTo(footprintsMap);
      marker.bindPopup(`
        <div style="font-family:var(--font-sans); min-width:150px;">
          <div style="font-size:11px; font-weight:700; color:#2563EB;">${escapeHtml(item.dateObj.dateStr)} · ${catLabel}</div>
          <div style="font-size:13.5px; font-weight:800; margin:2px 0;">${escapeHtml(item.name)}</div>
          <div style="font-size:11px; color:#52525B; margin-bottom:7px;">${escapeHtml(item.dateObj.title)}${photoCnt ? ` · 사진 ${photoCnt}장` : ''}</div>
          <div style="display:flex; gap:5px;">
            <button type="button" data-fp-open="${item.dateObj.id}" data-fp-view="detail" style="flex:1; padding:6px 8px; border-radius:7px; background:#EEF0F3; color:#18181B; font-size:11px; font-weight:700; border:none; cursor:pointer;">상세</button>
            <button type="button" data-fp-open="${item.dateObj.id}" data-fp-view="map" style="flex:1; padding:6px 8px; border-radius:7px; background:#18181B; color:#fff; font-size:11px; font-weight:700; border:none; cursor:pointer;">지도</button>
          </div>
        </div>
      `);
      marker.on('popupopen', () => {
        document.querySelectorAll(`[data-fp-open="${item.dateObj.id}"]`).forEach((b) => {
          b.addEventListener('click', async () => {
            await selectDate(item.dateObj, {
              openDiary: true,
              targetDiaryView: b.getAttribute('data-fp-view') || 'map',
            });
          });
        });
      });
      footprintMarkers.push(marker);
      pts.push([item.lat, item.lng]);
    });

    if (pts.length > 0) footprintsMap.fitBounds(L.latLngBounds(pts), { padding: [44, 44], maxZoom: 16 });
  }, 80);
}

/* ---------- TAB 3: SETTINGS ---------- */

function renderSettingsTab() {
  const cfg = loadConfig();
  const isCloud = DataService.isCloud();
  el.dbModeBadge.className = `mode-badge ${isCloud ? 'cloud' : 'local'}`;
  el.dbModeBadge.textContent = isCloud ? 'Supabase 클라우드' : '로컬 DB';

  const totalBytes = state.allMedia.reduce((sum, m) => sum + (m.sizeBytes || 0), 0);
  el.storageSummary.textContent = `일정 ${state.dates.length}건 · 사진/영상 ${state.allMedia.length}개 (${(totalBytes / (1024 * 1024)).toFixed(2)} MB)`;

  el.cfgSbUrl.value = cfg.supabaseUrl;
  el.cfgSbKey.value = cfg.supabaseAnonKey;
  el.cfgCoupleCode.value = cfg.coupleCode;
  el.cfgKakaoKey.value = cfg.kakaoRestKey;
}

/* ---------- COURSE EDITOR ---------- */

function openEditor() {
  if (!state.currentDate) return;
  setPlaying(false);
  state.draftDate = clone(state.currentDate);
  el.inputCourseDate.value = state.draftDate.dateStr;
  el.inputCourseStatus.value = state.draftDate.status || 'planned';
  el.inputCourseTitle.value = state.draftDate.title;
  el.searchResults.innerHTML = '';
  el.inputPlaceSearch.value = '';
  renderEditorStopList();
  el.editorOverlay.classList.add('open');
}

function closeEditor() {
  el.editorOverlay.classList.remove('open');
}

function renderEditorStopList() {
  const stops = state.draftDate.stops;
  el.editStopsCount.textContent = `장소 (${stops.length})`;

  el.editStopList.innerHTML = stops
    .map((s, idx) => {
      const catOptions = Object.entries(CATEGORY_META)
        .map(([k, v]) => `<option value="${k}" ${s.category === k ? 'selected' : ''}>${v.label}</option>`)
        .join('');
      const tk = s.ticket || {};
      const hasTicket = Boolean(tk.movie || tk.hall || tk.seats);

      return `
        <div class="edit-stop-card" data-edit-idx="${idx}">
          <div class="edit-stop-head">
            <span class="edit-stop-badge">${idx + 1}. ${escapeHtml(s.name)}</span>
            <div class="edit-stop-actions">
              <button type="button" class="mini-action-btn" data-move-up="${idx}" ${idx === 0 ? 'disabled style="opacity:0.35"' : ''}>↑</button>
              <button type="button" class="mini-action-btn" data-move-down="${idx}" ${idx === stops.length - 1 ? 'disabled style="opacity:0.35"' : ''}>↓</button>
              <button type="button" class="mini-action-btn danger" data-del-stop="${idx}">✕</button>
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
              <label class="field-label">시작</label>
              <input type="time" class="text-input" data-field="startTime" value="${escapeHtml(s.startTime)}" />
            </div>
            <div>
              <label class="field-label">종료</label>
              <input type="time" class="text-input" data-field="endTime" value="${escapeHtml(s.endTime)}" />
            </div>
          </div>

          <details class="stop-details-toggle" ${hasTicket ? 'open' : ''}>
            <summary>메모 · 티켓 상세</summary>
            <div class="field-group" style="margin-top:8px;">
              <label class="field-label">메모</label>
              <input type="text" class="text-input" data-field="memo" value="${escapeHtml(s.memo || '')}" placeholder="간단한 메모" />
            </div>
            <div class="row-3 field-group">
              <div>
                <label class="field-label">영화/예약</label>
                <input type="text" class="text-input" style="height:34px; font-size:12px;" data-ticket="movie" value="${escapeHtml(tk.movie || '')}" placeholder="듄 3" />
              </div>
              <div>
                <label class="field-label">상영관</label>
                <input type="text" class="text-input" style="height:34px; font-size:12px;" data-ticket="hall" value="${escapeHtml(tk.hall || '')}" placeholder="1관 LASER" />
              </div>
              <div>
                <label class="field-label">좌석</label>
                <input type="text" class="text-input" style="height:34px; font-size:12px;" data-ticket="seats" value="${escapeHtml(tk.seats || '')}" placeholder="J17, J18" />
              </div>
            </div>
          </details>
        </div>
      `;
    })
    .join('');

  el.editStopList.querySelectorAll('.edit-stop-card').forEach((card) => {
    const idx = Number(card.getAttribute('data-edit-idx'));
    card.querySelectorAll('[data-field]').forEach((input) => {
      const field = input.getAttribute('data-field');
      input.addEventListener('input', () => {
        state.draftDate.stops[idx][field] = input.value;
        if (field === 'memo' && input.value.trim()) state.draftDate.stops[idx].bubble = input.value.trim().slice(0, 22);
      });
    });
    card.querySelectorAll('[data-ticket]').forEach((input) => {
      const tkKey = input.getAttribute('data-ticket');
      input.addEventListener('input', () => {
        if (!state.draftDate.stops[idx].ticket) state.draftDate.stops[idx].ticket = {};
        state.draftDate.stops[idx].ticket[tkKey] = input.value.trim();
        const tk = state.draftDate.stops[idx].ticket;
        if (!tk.movie && !tk.hall && !tk.seats) delete state.draftDate.stops[idx].ticket;
      });
    });
  });

  el.editStopList.querySelectorAll('[data-move-up]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-move-up'));
      if (idx <= 0) return;
      const arr = state.draftDate.stops;
      [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
      renderEditorStopList();
    });
  });
  el.editStopList.querySelectorAll('[data-move-down]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-move-down'));
      const arr = state.draftDate.stops;
      if (idx >= arr.length - 1) return;
      [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
      renderEditorStopList();
    });
  });
  el.editStopList.querySelectorAll('[data-del-stop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.draftDate.stops.length <= 1) {
        showToast('최소 1개 장소가 필요합니다.');
        return;
      }
      state.draftDate.stops.splice(Number(btn.getAttribute('data-del-stop')), 1);
      renderEditorStopList();
    });
  });
}

function appendStopToDraft(stopData) {
  const stops = state.draftDate.stops;
  const last = stops[stops.length - 1];
  const nextStart = last ? addMinutesToTime(last.endTime, 15) : '13:30';
  const nextEnd = addMinutesToTime(nextStart, 60);

  stops.push({
    id: `stop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: stopData.name || '새 장소',
    address: stopData.address || '',
    category: stopData.category || 'etc',
    startTime: stopData.startTime || nextStart,
    endTime: stopData.endTime || nextEnd,
    lat: Number(stopData.lat),
    lng: Number(stopData.lng),
    memo: stopData.memo || '',
    bubble: `${stopData.name} 도착`,
    walkBubble: `${stopData.name} 이동 중`,
  });

  renderEditorStopList();
  showToast(`"${stopData.name}" 추가됨`);
  const body = el.editorOverlay.querySelector('.sheet-body');
  if (body) setTimeout(() => body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' }), 60);
}

function guessCategory(name) {
  if (/시네마|CGV|메가박스|영화/i.test(name)) return 'movie';
  if (/카페|스타벅스|투썸|커피|베이커리/i.test(name)) return 'cafe';
  if (/이자카야|주점|포차|바|호프|술|울솔/i.test(name)) return 'drink';
  if (/공원|천|산책|숲|광장/i.test(name)) return 'walk';
  if (/백화점|몰|마트|시장|아울렛/i.test(name)) return 'shop';
  if (/역$|출구/i.test(name)) return 'meet';
  return 'food';
}

async function searchPlaces(query) {
  const q = query.trim();
  if (!q) return;
  el.searchResults.innerHTML = `<div style="font-size:12px; color:var(--ink-secondary); padding:4px 2px;">검색 중...</div>`;

  const cfg = loadConfig();
  let normalized = [];

  if (cfg.kakaoRestKey) {
    try {
      const res = await fetch(
        `https://dapi.kakao.com/v2/local/search/keyword.json?size=6&query=${encodeURIComponent(q)}`,
        { headers: { Authorization: `KakaoAK ${cfg.kakaoRestKey.trim()}` } }
      );
      if (res.ok) {
        const data = await res.json();
        normalized = (data.documents || []).map((doc) => ({
          name: doc.place_name,
          address: doc.road_address_name || doc.address_name || '',
          lat: parseFloat(doc.y),
          lng: parseFloat(doc.x),
          category: guessCategory(doc.place_name + ' ' + (doc.category_group_name || '')),
        }));
      }
    } catch {
      // fall back to OSM
    }
  }

  if (normalized.length === 0) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&accept-language=ko&countrycodes=kr&limit=5&viewbox=126.85,37.68,127.18,37.45&q=${encodeURIComponent(q)}`;
      const res = await fetch(url);
      const items = await res.json();
      normalized = (items || []).map((item) => {
        const shortName = item.name || item.display_name.split(',')[0];
        return {
          name: shortName,
          address: item.display_name.split(',').slice(0, 3).join(', '),
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          category: guessCategory(shortName),
        };
      });
    } catch {
      el.searchResults.innerHTML = `<div style="font-size:12px; color:var(--red); padding:4px 2px;">검색 실패. 지도에서 선택해 주세요.</div>`;
      return;
    }
  }

  if (normalized.length === 0) {
    el.searchResults.innerHTML = `<div style="font-size:12px; color:var(--ink-secondary); padding:4px 2px;">결과 없음. "지도에서 선택"을 이용해 주세요.</div>`;
    return;
  }

  el.searchResults.innerHTML = normalized
    .map(
      (item, idx) => `
      <button type="button" class="search-result-item" data-pick-search="${idx}">
        <div class="search-result-name">${escapeHtml(item.name)}</div>
        <div class="search-result-addr">${escapeHtml(item.address)}</div>
      </button>
    `
    )
    .join('');

  el.searchResults.querySelectorAll('[data-pick-search]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appendStopToDraft(normalized[Number(btn.getAttribute('data-pick-search'))]);
      el.searchResults.innerHTML = '';
      el.inputPlaceSearch.value = '';
    });
  });
}

function enterPickOnMapMode() {
  state.isPickingOnMap = true;
  el.editorOverlay.classList.remove('open');
  switchTab('diary');
  switchDiaryView('map');
  el.pickBanner.classList.remove('hidden');
  setTimeout(() => map && map.invalidateSize(), 60);
}

function exitPickOnMapMode() {
  state.isPickingOnMap = false;
  el.pickBanner.classList.add('hidden');
}

async function addPickedLocationToDraft(lat, lng) {
  let placeName = '선택한 위치';
  let address = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&accept-language=ko&lat=${lat}&lon=${lng}`);
    if (res.ok) {
      const data = await res.json();
      placeName = data.name || data.address?.amenity || data.address?.shop || data.address?.road || '선택한 위치';
      if (data.display_name) address = data.display_name.split(',').slice(0, 3).join(', ');
    }
  } catch {
    // ignore
  }
  el.editorOverlay.classList.add('open');
  appendStopToDraft({ name: placeName, address, category: guessCategory(placeName), lat, lng });
}

/* ---------- Navigation Switchers ---------- */

function switchDiaryView(viewName) {
  state.diaryView = viewName;
  document.querySelectorAll('.mode-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-diary-view') === viewName);
  });
  document.querySelectorAll('.diary-subview').forEach((v) => v.classList.remove('active'));
  document.getElementById(`diary-sub-${viewName}`)?.classList.add('active');

  if (viewName === 'map') {
    setTimeout(() => map && map.invalidateSize(), 60);
  } else {
    setPlaying(false);
    if (viewName === 'detail') renderDetailView();
    if (viewName === 'photos') renderDayPhotosView();
  }
}

function switchTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll('.tab-view').forEach((v) => v.classList.remove('active'));
  document.getElementById(`view-${tabName}`)?.classList.add('active');

  const navHighlight = tabName === 'diary' ? 'calendar' : tabName;
  document.querySelectorAll('.nav-item').forEach((n) => {
    n.classList.toggle('active', n.getAttribute('data-tab') === navHighlight);
  });

  if (tabName === 'calendar') {
    setPlaying(false);
    renderCalendarHome();
  } else if (tabName === 'diary') {
    if (state.diaryView === 'map') setTimeout(() => map && map.invalidateSize(), 60);
  } else if (tabName === 'allmap') {
    setPlaying(false);
    renderAllMapTab();
  } else if (tabName === 'settings') {
    setPlaying(false);
    renderSettingsTab();
  }
}

function openNewDateModal(prefillDate) {
  el.newDateStr.value = prefillDate || todayIso();
  el.newDateName.value = '';
  el.newDateStatus.value = 'planned';
  el.newDateOverlay.classList.add('open');
}

function closeNewDateModal() {
  el.newDateOverlay.classList.remove('open');
}

/* ---------- DOM Cache & Event Binding ---------- */

function cacheDom() {
  // Diary drill-down header & map
  el.headerTitle = document.getElementById('header-course-title');
  el.headerMeta = document.getElementById('header-course-meta');
  el.tabPhotoCount = document.getElementById('tab-photo-count');
  el.liveClock = document.getElementById('live-clock');
  el.pickBanner = document.getElementById('pick-banner');
  el.routeLoading = document.getElementById('route-loading');
  el.phaseBadge = document.getElementById('phase-badge');
  el.timeRangeLabel = document.getElementById('time-range-label');
  el.activePlaceName = document.getElementById('active-place-name');
  el.activeTicketStrip = document.getElementById('active-ticket-strip');
  el.activePlaceMemo = document.getElementById('active-place-memo');
  el.linkKakao = document.getElementById('link-kakao-map');
  el.linkNaver = document.getElementById('link-naver-map');
  el.dockPhotoThumbs = document.getElementById('dock-photo-thumbs');
  el.inputDockMedia = document.getElementById('input-dock-media');
  el.scrubberTicks = document.getElementById('scrubber-ticks');
  el.timelineSlider = document.getElementById('timeline-slider');
  el.playBtn = document.getElementById('btn-play-pause');
  el.playIcon = document.getElementById('play-icon');
  el.playLabel = document.getElementById('play-label');
  el.btnSpeed = document.getElementById('btn-speed');
  el.btnToggleFollow = document.getElementById('btn-toggle-follow');

  // Detail subview
  el.detailDateLabel = document.getElementById('detail-date-label');
  el.btnDetailToggleStatus = document.getElementById('btn-detail-toggle-status');
  el.detailTitle = document.getElementById('detail-title');
  el.detailSummaryPills = document.getElementById('detail-summary-pills');
  el.detailCategoryTags = document.getElementById('detail-category-tags');
  el.detailRatingRow = document.getElementById('detail-rating-row');
  el.inputDayDiary = document.getElementById('input-day-diary');
  el.detailStopsList = document.getElementById('detail-stops-list');

  // Day Photos subview
  el.selectUploadStop = document.getElementById('select-upload-stop');
  el.inputDayPhotosUpload = document.getElementById('input-day-photos-upload');
  el.photoStopFilters = document.getElementById('photo-stop-filters');
  el.photoCatFilters = document.getElementById('photo-cat-filters');
  el.dayPhotosGrid = document.getElementById('day-photos-grid');

  // Calendar Home tab
  el.homeMonthSummary = document.getElementById('home-month-summary');
  el.calMonthLabel = document.getElementById('cal-month-label');
  el.calGrid = document.getElementById('cal-grid');
  el.calEmptyBar = document.getElementById('cal-empty-bar');
  el.calEmptyText = document.getElementById('cal-empty-text');
  el.inputArchiveSearch = document.getElementById('input-archive-search');
  el.archiveCatChips = document.getElementById('archive-cat-chips');
  el.listSectionTitle = document.getElementById('list-section-title');
  el.dateHistoryList = document.getElementById('date-history-list');

  // AllMap tab
  el.allmapCatChips = document.getElementById('allmap-cat-chips');
  el.footprintsStats = document.getElementById('footprints-stats');

  // Settings tab
  el.dbModeBadge = document.getElementById('db-mode-badge');
  el.storageSummary = document.getElementById('storage-summary');
  el.cfgSbUrl = document.getElementById('cfg-sb-url');
  el.cfgSbKey = document.getElementById('cfg-sb-key');
  el.cfgCoupleCode = document.getElementById('cfg-couple-code');
  el.cfgKakaoKey = document.getElementById('cfg-kakao-key');

  // Editor & New Date
  el.editorOverlay = document.getElementById('editor-overlay');
  el.inputCourseDate = document.getElementById('input-course-date');
  el.inputCourseStatus = document.getElementById('input-course-status');
  el.inputCourseTitle = document.getElementById('input-course-title');
  el.inputPlaceSearch = document.getElementById('input-place-search');
  el.searchResults = document.getElementById('search-results');
  el.editStopsCount = document.getElementById('edit-stops-count');
  el.editStopList = document.getElementById('edit-stop-list');

  el.newDateOverlay = document.getElementById('new-date-overlay');
  el.newDateStr = document.getElementById('new-date-str');
  el.newDateName = document.getElementById('new-date-name');
  el.newDateStatus = document.getElementById('new-date-status');

  // Lightbox
  el.lightboxOverlay = document.getElementById('lightbox-overlay');
  el.lightboxMeta = document.getElementById('lightbox-meta');
  el.lightboxPlaceTag = document.getElementById('lightbox-place-tag');
  el.lightboxStage = document.getElementById('lightbox-stage');
  el.lightboxCaptionInput = document.getElementById('lightbox-caption-input');
  el.btnLightboxPrev = document.getElementById('btn-lightbox-prev');
  el.btnLightboxNext = document.getElementById('btn-lightbox-next');

  el.toast = document.getElementById('toast');
}

function bindEvents() {
  // Bottom 3-tab nav (달력 | 전체지도 | 설정)
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });

  // Back button from Diary drill-down -> Calendar Home
  document.getElementById('btn-back-to-calendar').addEventListener('click', () => switchTab('calendar'));

  // 3-way Diary subview switcher (지도 | 상세 | 사진)
  document.querySelectorAll('.mode-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchDiaryView(btn.getAttribute('data-diary-view')));
  });

  // Playback controls
  el.playBtn.addEventListener('click', () => setPlaying(!state.isPlaying));
  document.getElementById('btn-replay').addEventListener('click', () => {
    setFollowCouple(true);
    state.progress = 0;
    state.lastPanTs = 0;
    updateSimulationFrame(0, true);
    setPlaying(true);
  });
  document.getElementById('btn-prev-stop').addEventListener('click', () => jumpToStop(Math.max(0, getCurrentStopIndex() - 1)));
  document.getElementById('btn-next-stop').addEventListener('click', () =>
    jumpToStop(Math.min((state.currentDate?.stops?.length || 1) - 1, getCurrentStopIndex() + 1))
  );
  const speeds = [1, 2, 4];
  el.btnSpeed.addEventListener('click', () => {
    state.speed = speeds[(speeds.indexOf(state.speed) + 1) % speeds.length];
    el.btnSpeed.textContent = `${state.speed}x`;
  });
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
    }
  });
  document.getElementById('btn-fit-course').addEventListener('click', () => {
    setFollowCouple(false);
    fitMapToCourse();
  });

  // Dock quick photo upload
  el.inputDockMedia.addEventListener('change', async (e) => {
    await uploadMediaFilesToStop(state.activeStopId, e.target.files);
    e.target.value = '';
  });

  // Detail subview actions
  el.btnDetailToggleStatus.addEventListener('click', async () => {
    if (!state.currentDate) return;
    state.currentDate.status = state.currentDate.status === 'completed' ? 'planned' : 'completed';
    await DataService.saveDate(state.currentDate);
    await refreshAllDatesList();
    renderDiaryHeader();
    renderDetailView();
    showToast(state.currentDate.status === 'completed' ? '완료 처리됨' : '예정으로 변경됨');
  });

  document.getElementById('btn-save-day-diary').addEventListener('click', async () => {
    if (!state.currentDate) return;
    state.currentDate.review = el.inputDayDiary.value.trim();
    await DataService.saveDate(state.currentDate);
    await refreshAllDatesList();
    showToast('이날의 기록이 저장되었습니다.');
  });

  document.getElementById('btn-detail-open-editor').addEventListener('click', openEditor);

  // Day Photos upload
  el.inputDayPhotosUpload.addEventListener('change', async (e) => {
    await uploadMediaFilesToStop(el.selectUploadStop.value, e.target.files);
    e.target.value = '';
  });

  // Editor Sheet
  document.getElementById('btn-open-editor').addEventListener('click', openEditor);
  document.getElementById('btn-close-editor').addEventListener('click', closeEditor);
  document.getElementById('btn-cancel-editor').addEventListener('click', closeEditor);
  el.editorOverlay.addEventListener('click', (e) => {
    if (e.target === el.editorOverlay) closeEditor();
  });
  document.getElementById('btn-place-search').addEventListener('click', () => searchPlaces(el.inputPlaceSearch.value));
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

  document.getElementById('btn-save-course').addEventListener('click', async () => {
    if (!state.draftDate || state.draftDate.stops.length === 0) return;
    state.draftDate.dateStr = el.inputCourseDate.value || todayIso();
    state.draftDate.status = el.inputCourseStatus.value || 'planned';
    state.draftDate.title = el.inputCourseTitle.value.trim() || '코스 일정';
    closeEditor();

    const computedLegs = await computeLegsForDate(state.draftDate);
    state.draftDate.routeLegs = computedLegs.map((l) => ({
      key: l.key,
      distance: l.distance,
      duration: l.duration,
      coords: l.coords,
    }));

    const saved = await DataService.saveDate(state.draftDate);
    await refreshAllDatesList();
    syncCalendarMonthToDate(saved.dateStr);
    state.emptySelectedDate = null;
    if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search);
    await selectDate(saved, { targetDiaryView: state.diaryView, openDiary: true });
    showToast('저장되었습니다.');
  });

  // Share link
  document.getElementById('btn-share-course').addEventListener('click', async () => {
    if (!state.currentDate) return;
    const hash = encodeDateToHash(state.currentDate);
    const shareUrl = `${window.location.origin}${window.location.pathname}#c=${hash}`;
    history.replaceState(null, '', `#c=${hash}`);
    try {
      if (navigator.share) {
        await navigator.share({ title: state.currentDate.title, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      showToast('링크가 복사되었습니다.');
    } catch {
      showToast('주소창 링크를 복사해 공유하세요.');
    }
  });

  // Calendar Home search & status filters
  el.inputArchiveSearch.addEventListener('input', () => {
    state.archiveSearch = el.inputArchiveSearch.value;
    renderDateHistoryList();
  });

  document.getElementById('archive-status-filters').querySelectorAll('[data-status-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.archiveStatus = btn.getAttribute('data-status-filter');
      document.getElementById('archive-status-filters').querySelectorAll('[data-status-filter]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderDateHistoryList();
    });
  });

  // Calendar month navigation & empty-date add bar
  document.getElementById('btn-cal-prev').addEventListener('click', () => {
    state.calMonth--;
    if (state.calMonth < 0) {
      state.calMonth = 11;
      state.calYear--;
    }
    state.emptySelectedDate = null;
    renderCalendar();
  });
  document.getElementById('btn-cal-next').addEventListener('click', () => {
    state.calMonth++;
    if (state.calMonth > 11) {
      state.calMonth = 0;
      state.calYear++;
    }
    state.emptySelectedDate = null;
    renderCalendar();
  });
  document.getElementById('btn-cal-clear').addEventListener('click', () => {
    state.emptySelectedDate = null;
    renderCalendar();
  });
  document.getElementById('btn-cal-add-here').addEventListener('click', () => openNewDateModal(state.emptySelectedDate));
  document.getElementById('btn-new-date').addEventListener('click', () => openNewDateModal(state.emptySelectedDate || todayIso()));

  // AllMap fit button
  document.getElementById('btn-allmap-fit').addEventListener('click', () => renderAllMapTab());

  // New Date Modal
  document.getElementById('btn-close-new-date').addEventListener('click', closeNewDateModal);
  document.getElementById('btn-cancel-new-date').addEventListener('click', closeNewDateModal);
  el.newDateOverlay.addEventListener('click', (e) => {
    if (e.target === el.newDateOverlay) closeNewDateModal();
  });
  document.getElementById('btn-confirm-new-date').addEventListener('click', async () => {
    const dateStr = el.newDateStr.value || todayIso();
    const title = el.newDateName.value.trim() || `${dateStr} 코스`;
    const status = el.newDateStatus.value || 'planned';
    const created = {
      id: `date-${Date.now()}`,
      dateStr,
      title,
      status,
      review: '',
      rating: 5,
      stops: [
        {
          id: `stop-${Date.now()}`,
          name: '첫 번째 장소',
          address: '서울특별시',
          category: 'meet',
          startTime: '14:00',
          endTime: '15:00',
          lat: 37.5665,
          lng: 126.978,
          memo: '',
          bubble: '출발 지점',
          walkBubble: '이동 중',
        },
      ],
      routeLegs: [],
    };
    const saved = await DataService.saveDate(created);
    await refreshAllDatesList();
    syncCalendarMonthToDate(saved.dateStr);
    state.emptySelectedDate = null;
    closeNewDateModal();
    await selectDate(saved, { openDiary: true, targetDiaryView: 'map' });
    openEditor();
  });

  // Settings
  document.getElementById('btn-connect-supabase').addEventListener('click', async () => {
    const nextCfg = {
      ...loadConfig(),
      mode: 'supabase',
      supabaseUrl: el.cfgSbUrl.value.trim(),
      supabaseAnonKey: el.cfgSbKey.value.trim(),
      coupleCode: el.cfgCoupleCode.value.trim() || 'our-date',
    };
    if (!nextCfg.supabaseUrl || !nextCfg.supabaseAnonKey) {
      showToast('URL과 Anon Key를 입력해 주세요.');
      return;
    }
    showToast('연결 확인 중...');
    try {
      await SupabaseStore.testConnection(nextCfg);
      saveConfig(nextCfg);
      await bootDataAndRender({ stayOnCurrentTab: true });
      renderSettingsTab();
      showToast('Supabase 클라우드 연결 완료');
    } catch (err) {
      showToast(`연결 실패: ${err.message}`);
    }
  });

  document.getElementById('btn-sync-to-cloud').addEventListener('click', async () => {
    const nextCfg = {
      ...loadConfig(),
      mode: 'supabase',
      supabaseUrl: el.cfgSbUrl.value.trim(),
      supabaseAnonKey: el.cfgSbKey.value.trim(),
      coupleCode: el.cfgCoupleCode.value.trim() || 'our-date',
    };
    if (!nextCfg.supabaseUrl || !nextCfg.supabaseAnonKey) {
      showToast('URL과 키를 먼저 입력해 주세요.');
      return;
    }
    try {
      showToast('클라우드 업로드 중...');
      await SupabaseStore.testConnection(nextCfg);
      const res = await DataService.syncLocalToCloud(nextCfg);
      saveConfig(nextCfg);
      await bootDataAndRender({ stayOnCurrentTab: true });
      renderSettingsTab();
      showToast(`동기화 완료 (일정 ${res.datesCount}건, 사진/영상 ${res.mediaCount}개)`);
    } catch (err) {
      showToast(`동기화 실패: ${err.message}`);
    }
  });

  document.getElementById('btn-switch-local').addEventListener('click', async () => {
    const cfg = loadConfig();
    cfg.mode = 'local';
    saveConfig(cfg);
    await bootDataAndRender({ stayOnCurrentTab: true });
    renderSettingsTab();
    showToast('로컬 DB 모드로 전환됨');
  });

  document.getElementById('btn-copy-sql').addEventListener('click', async () => {
    try {
      const sql = await (await fetch('./supabase/schema.sql')).text();
      await navigator.clipboard.writeText(sql);
      showToast('schema.sql 복사 완료');
    } catch {
      showToast('저장소의 supabase/schema.sql을 확인해 주세요.');
    }
  });

  document.getElementById('btn-save-kakao-key').addEventListener('click', () => {
    const cfg = loadConfig();
    cfg.kakaoRestKey = el.cfgKakaoKey.value.trim();
    saveConfig(cfg);
    showToast(cfg.kakaoRestKey ? '카카오 키 저장됨' : '카카오 키 삭제됨');
  });

  document.getElementById('btn-export-json').addEventListener('click', async () => {
    const blob = new Blob([await DataService.exportBackupJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `courselog-backup-${todayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('백업 파일 저장됨');
  });

  document.getElementById('input-import-json').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const count = await DataService.importBackupJson(await file.text());
      await bootDataAndRender({ stayOnCurrentTab: true });
      renderSettingsTab();
      showToast(`${count}건 복원 완료`);
    } catch (err) {
      showToast(`복원 실패: ${err.message}`);
    }
    e.target.value = '';
  });

  // Lightbox prev / next / caption / delete
  document.getElementById('btn-lightbox-close').addEventListener('click', closeLightbox);
  el.btnLightboxPrev.addEventListener('click', () => {
    if (state.lightboxIndex > 0) {
      state.lightboxIndex--;
      renderLightbox();
    }
  });
  el.btnLightboxNext.addEventListener('click', () => {
    if (state.lightboxIndex < state.lightboxItems.length - 1) {
      state.lightboxIndex++;
      renderLightbox();
    }
  });
  document.getElementById('btn-lightbox-save-caption').addEventListener('click', async () => {
    const item = state.lightboxItems[state.lightboxIndex];
    if (!item) return;
    const cap = el.lightboxCaptionInput.value.trim();
    await DataService.updateMediaCaption(item.id, cap);
    item.caption = cap;
    showToast('메모 저장됨');
  });
  document.getElementById('btn-lightbox-delete').addEventListener('click', async () => {
    const item = state.lightboxItems[state.lightboxIndex];
    if (!item || !confirm('이 사진/영상을 삭제할까요?')) return;
    await DataService.deleteMedia(item);
    closeLightbox();
    if (state.currentDate) {
      state.currentMedia = await DataService.listMediaByDate(state.currentDate.id);
      await refreshAllDatesList();
      renderCourseOnMap();
      renderDiaryHeader();
      renderDockPhotosForStop(state.activeStopId || state.currentDate.stops[0]?.id);
      renderDetailView();
      renderDayPhotosView();
      if (state.activeTab === 'calendar') renderCalendarHome();
    }
    showToast('삭제되었습니다.');
  });
}

/* ---------- Boot ---------- */

async function bootDataAndRender({ stayOnCurrentTab = false } = {}) {
  await refreshAllDatesList();

  if (window.location.hash && window.location.hash.startsWith('#c=')) {
    const shared = decodeDateFromHash(window.location.hash);
    if (shared) {
      const saved = await DataService.saveDate(shared);
      await refreshAllDatesList();
      syncCalendarMonthToDate(saved.dateStr);
      history.replaceState(null, '', window.location.pathname + window.location.search);
      await selectDate(saved, { openDiary: true, targetDiaryView: 'map' });
      showToast('공유 코스를 불러왔습니다.');
      return;
    }
  }

  if (state.dates.length === 0) {
    await DataService.saveDate(createDefaultSeedDate());
    await refreshAllDatesList();
  }

  const latest = state.dates[0];
  syncCalendarMonthToDate(latest?.dateStr);
  state.currentDate = latest ? clone(latest) : null;

  if (!stayOnCurrentTab) {
    switchTab('calendar');
  } else if (state.activeTab === 'calendar') {
    renderCalendarHome();
  }
}

async function boot() {
  cacheDom();
  initMap();
  bindEvents();
  await bootDataAndRender();
}

window.addEventListener('DOMContentLoaded', boot);
