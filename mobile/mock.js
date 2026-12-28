// 모든 화면이 함께 쓰는 데이터와 도우미. 실제 네이버 서버와는 통신하지 않는다.
//
// 상황은 주소의 쿼리로 정한다 (start.html 에서 만들 수 있다):
//   closed=1        운영하지 않는 페이지
//   openAt=<ms>     이 시각 전에는 "오픈 준비 중"
//   soldoutSec=<n>  오픈 후 n초 동안 앞 회차부터 매진
//   queue=1         대기열을 거쳐 입장
//   limit=<초>      입장 후 제한 시간
//   login=0         비로그인 상태로 시작
//   form=1          확인 페이지에 추가 정보(드롭다운) 표시
//   result=soldout | ratelimit   제출 결과 (없으면 성공)
const params = new URLSearchParams(location.search);
const SCENARIO_KEYS = ['closed', 'openAt', 'soldoutSec', 'queue', 'limit', 'login', 'form', 'result', 'enteredAt'];
const DOW = ['일', '월', '화', '수', '목', '금', '토'];
const BOOKED_KEY = 'mock_booking_booked';

const $ = (selector) => document.querySelector(selector);
const pad = (n) => String(n).padStart(2, '0');

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// ----- 날짜와 시간 -----
function toDateStr(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function dayOffset(dateStr) {
  return Math.round((parseDate(dateStr) - parseDate(toDateStr(new Date()))) / 86400000);
}

function toMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function formatTime(time) {
  const [h, m] = time.split(':').map(Number);
  return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${pad(m)}`;
}

function formatDate(dateStr) {
  const d = parseDate(dateStr);
  return `${d.getMonth() + 1}. ${d.getDate()}. (${DOW[d.getDay()]})`;
}

function dateFromUrl() {
  const m = (params.get('startDateTime') || '').match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : null;
}

// ----- 화면 이동: 상황 쿼리를 다음 화면까지 유지한다 -----
function pageUrl(page, extra = {}) {
  const next = new URLSearchParams();
  SCENARIO_KEYS.forEach((k) => { if (params.has(k)) next.set(k, params.get(k)); });
  Object.entries(extra).forEach(([k, v]) => {
    if (v === null) next.delete(k);
    else next.set(k, v);
  });
  return `${page}?${next}`;
}

// 닫힘·로그인·대기열이면 해당 화면으로 보낸다. 보냈으면 true.
function guardEntry() {
  const here = location.pathname.split('/').pop() || 'index.html';
  if (params.get('closed') === '1') {
    location.replace(`error.html?type=InvalidBusiness&url=${encodeURIComponent(here)}`);
    return true;
  }
  if (params.get('queue') === '1' && !params.has('enteredAt')) {
    location.replace(pageUrl('waiting.html'));
    return true;
  }
  return false;
}

// ----- 재고 -----
function bookedByMe() {
  return JSON.parse(localStorage.getItem(BOOKED_KEY) || '{}');
}

function isOpen() {
  return Date.now() >= Number(params.get('openAt') || 0);
}

function dayStatus(dateStr) {
  const offset = dayOffset(dateStr);
  if (offset < 0) return 'past';
  if (offset > MOCK_CONFIG.saleDays || MOCK_CONFIG.holidays[dateStr.slice(5)]) return 'off';
  if (offset % MOCK_CONFIG.soldOutEvery === MOCK_CONFIG.soldOutEvery - 1) return 'soldout';
  return 'open';
}

// 오픈 후 soldoutSec 동안 앞 회차부터 차례로 매진된 비율(0~1)
function soldOutRatio() {
  const sec = Number(params.get('soldoutSec') || 0);
  if (!sec) return 0;
  return Math.min(Math.max((Date.now() - Number(params.get('openAt') || 0)) / (sec * 1000), 0), 1);
}

function getSlots(dateStr) {
  const status = dayStatus(dateStr);
  if (status === 'past' || status === 'off') return [];

  const { firstSlot, lastSlot, slotMinutes, unitStock } = MOCK_CONFIG;
  const now = new Date();
  const from = dayOffset(dateStr) === 0 ? now.getHours() * 60 + now.getMinutes() : -1;
  const booked = bookedByMe();
  const all = [];
  for (let min = toMinutes(firstSlot); min <= toMinutes(lastSlot); min += slotMinutes) {
    all.push(`${pad(Math.floor(min / 60))}:${pad(min % 60)}`);
  }
  const goneCount = Math.floor(all.length * soldOutRatio());

  return all.map((time, i) => {
    // 날짜와 회차로 정해지는 고정 값이라 새로고침해도 같다
    let count = (parseDate(dateStr).getDate() * 3 + i * 7) % (unitStock + 1);
    count += booked[`${dateStr} ${time}`] || 0;
    if (status === 'soldout' || i < goneCount) count = unitStock;
    return { time, unitStock, unitBookingCount: Math.min(count, unitStock) };
  }).filter((slot) => toMinutes(slot.time) > from);
}

function findSlot(dateStr, time) {
  return getSlots(dateStr).find((s) => s.time === time);
}

const isSoldOut = (slot) => slot.unitBookingCount >= slot.unitStock;

function submitBooking(dateStr, time) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const result = params.get('result');
      if (result === 'ratelimit') return resolve({ error: 'ratelimit' });
      const slot = findSlot(dateStr, time);
      if (result === 'soldout' || !slot || isSoldOut(slot)) return resolve({ error: 'soldout' });

      const booked = bookedByMe();
      const key = `${dateStr} ${time}`;
      booked[key] = (booked[key] || 0) + 1;
      localStorage.setItem(BOOKED_KEY, JSON.stringify(booked));
      return resolve({ bookingId: String(1400000000 + Math.floor(Math.random() * 99999999)) });
    }, MOCK_CONFIG.submitDelayMs);
  });
}

// ----- 공통 화면 요소 -----
function showToast(message) {
  const inner = $('.Toast__inner__-KaBc');
  inner.replaceChildren(el('div', 'toast_message', message));
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => inner.replaceChildren(), 2500);
}

function showDialog(message, buttonText, onClose) {
  const dim = el('div', 'dialog_dim');
  const box = el('div', 'Modal__root');
  box.setAttribute('role', 'alertdialog');
  box.setAttribute('aria-modal', 'true');
  const button = el('button', 'Modal__btn_confirm', buttonText);
  button.type = 'button';
  button.addEventListener('click', () => { dim.remove(); if (onClose) onClose(); });
  box.append(el('p', 'Modal__text', message), button);
  dim.append(box);
  $('#modal-root').append(dim);
  button.focus();
}

// 대기열로 입장했을 때의 제한 시간. 끝나면 "순번 다시받기" 안내를 띄운다.
function startEntranceTimer() {
  if (!params.has('enteredAt')) return;
  const limit = Number(params.get('limit') || MOCK_CONFIG.entranceLimitSec);
  const endAt = Number(params.get('enteredAt')) + limit * 1000;
  const bar = el('div', 'entrance_time');
  bar.dataset.entranceTimeAlert = 'true';
  $('#root').prepend(bar);

  const tick = () => {
    const left = Math.max(Math.ceil((endAt - Date.now()) / 1000), 0);
    bar.textContent = left
      ? `남은 시간 ${Math.floor(left / 60)}분 ${left % 60}초 내에 예약을 완료해 주세요.`
      : '예약 가능 시간이 종료되었습니다.';
    if (left) return;
    clearInterval(timer);
    const layer = el('div', 'ly_info');
    const box = el('div', 'in_ly');
    const retry = el('a', 'btn_bottom', '예약 대기열 순번 다시받기');
    retry.href = pageUrl('waiting.html', { enteredAt: null });
    box.append(
      el('strong', 'in_ly_tit', '예약에 실패했습니다'),
      el('p', 'in_ly_dsc', '예약 제한 시간을 초과했습니다. 다시 대기해 주세요.'),
      retry,
    );
    layer.append(box);
    $('#modal-root').append(layer);
  };
  const timer = setInterval(tick, 1000);
  tick();
}
