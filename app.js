// ===== 탭 전환 =====
document.querySelectorAll('.flow-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.flow-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
    window.scrollTo(0, 0);
  });
});

// ===== 모의 BE 서버 (실제 네이버 GraphQL 구조) =====
const MockServer = {
  businessId: '472710',
  bizItemId: '7804183',
  businessTypeId: 12,

  // 날짜별 슬롯 데이터 (매진 포함)
  slotsByDate: {
    '2026-12-14': {
      '11:30:00': { unitStock: 4, unitBookingCount: 2 },
      '12:00:00': { unitStock: 4, unitBookingCount: 3 },
      '12:30:00': { unitStock: 4, unitBookingCount: 1 },
      '13:00:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
      '18:00:00': { unitStock: 4, unitBookingCount: 3 },
      '18:30:00': { unitStock: 4, unitBookingCount: 1 },
      '19:00:00': { unitStock: 4, unitBookingCount: 0 },
      '19:30:00': { unitStock: 4, unitBookingCount: 2 },
      '20:00:00': { unitStock: 4, unitBookingCount: 1 },
      '20:30:00': { unitStock: 4, unitBookingCount: 0 },
      '21:00:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
      '21:30:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
    },
    '2026-12-15': {
      '11:30:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
      '12:00:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
      '12:30:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
      '13:00:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
      '18:00:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
      '18:30:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
      '19:00:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
      '19:30:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
      '20:00:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
      '20:30:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
      '21:00:00': { unitStock: 4, unitBookingCount: 4 },  // 매진
      '21:30:00': { unitStock: 4, unitBookingCount: 4 },  // 매진 (전 회차 매진)
    },
    '2026-12-16': {
      '11:30:00': { unitStock: 4, unitBookingCount: 0 },
      '12:00:00': { unitStock: 4, unitBookingCount: 1 },
      '12:30:00': { unitStock: 4, unitBookingCount: 0 },
      '13:00:00': { unitStock: 4, unitBookingCount: 2 },
      '18:00:00': { unitStock: 4, unitBookingCount: 0 },
      '18:30:00': { unitStock: 4, unitBookingCount: 0 },
      '19:00:00': { unitStock: 4, unitBookingCount: 1 },
      '19:30:00': { unitStock: 4, unitBookingCount: 0 },
      '20:00:00': { unitStock: 4, unitBookingCount: 0 },
      '20:30:00': { unitStock: 4, unitBookingCount: 0 },
      '21:00:00': { unitStock: 4, unitBookingCount: 0 },
      '21:30:00': { unitStock: 4, unitBookingCount: 0 },
    },
  },

  // 일간 요약 (캘린더 표시용)
  dailySummary: {
    '2026-12-13': { stock: 20, bookingCount: 5, hasBookableSlots: true, isSaleDay: true },
    '2026-12-14': { stock: 48, bookingCount: 25, hasBookableSlots: true, isSaleDay: true },
    '2026-12-15': { stock: 48, bookingCount: 48, hasBookableSlots: false, isSaleDay: true }, // 전 회차 매진
    '2026-12-16': { stock: 48, bookingCount: 4, hasBookableSlots: true, isSaleDay: true },
    '2026-12-17': { stock: 48, bookingCount: 10, hasBookableSlots: true, isSaleDay: true },
    '2026-12-18': { stock: 48, bookingCount: 15, hasBookableSlots: true, isSaleDay: true },
    '2026-12-19': { stock: 48, bookingCount: 8, hasBookableSlots: true, isSaleDay: true },
    '2026-12-20': { stock: 48, bookingCount: 3, hasBookableSlots: true, isSaleDay: true },
    '2026-12-21': { stock: 48, bookingCount: 12, hasBookableSlots: true, isSaleDay: true },
    '2026-12-22': { stock: 48, bookingCount: 7, hasBookableSlots: true, isSaleDay: true },
    '2026-12-23': { stock: 48, bookingCount: 20, hasBookableSlots: true, isSaleDay: true },
    '2026-12-24': { stock: 48, bookingCount: 42, hasBookableSlots: true, isSaleDay: true },
    '2026-12-25': { stock: 0, bookingCount: 0, hasBookableSlots: false, isSaleDay: false }, // 휴무
    '2026-12-26': { stock: 48, bookingCount: 2, hasBookableSlots: true, isSaleDay: true },
    '2026-12-27': { stock: 48, bookingCount: 6, hasBookableSlots: true, isSaleDay: true },
    '2026-12-28': { stock: 48, bookingCount: 1, hasBookableSlots: true, isSaleDay: true },
    '2026-12-29': { stock: 48, bookingCount: 0, hasBookableSlots: true, isSaleDay: true },
    '2026-12-30': { stock: 48, bookingCount: 3, hasBookableSlots: true, isSaleDay: true },
    '2026-12-31': { stock: 48, bookingCount: 48, hasBookableSlots: false, isSaleDay: true }, // 매진
  },

  getSlots(dateStr) {
    if (this.slotsByDate[dateStr]) return this.slotsByDate[dateStr];
    const summary = this.dailySummary[dateStr];
    if (!summary || !summary.isSaleDay) return null;
    const times = ['11:30:00','12:00:00','12:30:00','13:00:00','18:00:00','18:30:00','19:00:00','19:30:00','20:00:00','20:30:00','21:00:00','21:30:00'];
    const slots = {};
    const perSlot = Math.floor(summary.bookingCount / times.length);
    const rem = summary.bookingCount % times.length;
    times.forEach((t, i) => {
      slots[t] = { unitStock: 4, unitBookingCount: Math.min(perSlot + (i < rem ? 1 : 0), 4) };
    });
    this.slotsByDate[dateStr] = slots;
    return slots;
  },

  // 하위 호환
  get slots() {
    const date = CalendarState.selectedDate || '2026-12-14';
    const daySlots = this.getSlots(date) || {};
    const result = {};
    for (const [time, data] of Object.entries(daySlots)) {
      result[date + ' ' + time] = { ...data, isUnitSaleDay: true };
    }
    return result;
  },

  existingBookings: [],

  // opName=schedule (일간 스케줄 조회)
  schedule(startDateTime, endDateTime) {
    console.log('%c[GraphQL] POST https://m.booking.naver.com/graphql?opName=schedule', 'color: #1976D2; font-weight: bold;');
    const request = {
      operationName: 'schedule',
      variables: {
        scheduleParams: {
          businessId: this.businessId,
          bizItemId: this.bizItemId,
          businessTypeId: this.businessTypeId,
          startDateTime,
          endDateTime,
        },
      },
      query: 'query schedule($scheduleParams: ScheduleParams) { schedule(input: $scheduleParams) { bizItemSchedule { daily { date summary { dateKey stock bookingCount hasBookableSlots isSaleDay __typename } __typename } saleStartDate saleEndDate __typename } __typename } }',
    };
    console.log(JSON.stringify(request, null, 2));

    const response = {
      data: {
        schedule: {
          bizItemSchedule: {
            saleStartDate: '2026-12-12',
            saleEndDate: '2027-03-12',
            daily: [
              { date: '2026-12-14', summary: { dateKey: '20261214', stock: 20, bookingCount: 12, hasBookableSlots: true, isSaleDay: true, __typename: 'DailySummary' }, __typename: 'DailySchedule' },
              { date: '2026-12-15', summary: { dateKey: '20261215', stock: 20, bookingCount: 5, hasBookableSlots: true, isSaleDay: true, __typename: 'DailySummary' }, __typename: 'DailySchedule' },
              { date: '2026-12-25', summary: { dateKey: '20261225', stock: 0, bookingCount: 0, hasBookableSlots: false, isSaleDay: false, __typename: 'DailySummary' }, __typename: 'DailySchedule' },
            ],
            __typename: 'BizItemSchedule',
          },
          __typename: 'Schedule',
        },
      },
    };
    console.log('%c[GraphQL Response] schedule', 'color: #03C75A; font-weight: bold;');
    console.log(JSON.stringify(response, null, 2));
    return response;
  },

  // opName=hourlySchedule (시간별 스케줄 조회)
  hourlySchedule(startDateTime, endDateTime) {
    console.log('%c[GraphQL] POST https://m.booking.naver.com/graphql?opName=hourlySchedule', 'color: #1976D2; font-weight: bold;');
    const request = {
      operationName: 'hourlySchedule',
      variables: {
        scheduleParams: {
          businessId: this.businessId,
          bizItemId: this.bizItemId,
          businessTypeId: this.businessTypeId,
          startDateTime,
          endDateTime,
        },
      },
      query: 'query hourlySchedule($scheduleParams: ScheduleParams) { schedule(input: $scheduleParams) { bizItemSchedule { hourly { unitStartTime unitBookingCount unitStock isUnitSaleDay __typename } __typename } __typename } }',
    };
    console.log(JSON.stringify(request, null, 2));

    const hourly = Object.entries(this.slots).map(([time, slot]) => ({
      unitStartTime: time,
      unitBookingCount: slot.unitBookingCount,
      unitStock: slot.unitStock,
      isUnitSaleDay: slot.isUnitSaleDay,
      __typename: 'HourlySlot',
    }));

    const response = {
      data: {
        schedule: {
          bizItemSchedule: {
            hourly,
            __typename: 'BizItemSchedule',
          },
          __typename: 'Schedule',
        },
      },
    };
    console.log('%c[GraphQL Response] hourlySchedule', 'color: #03C75A; font-weight: bold;');
    console.log(JSON.stringify(response, null, 2));
    return response;
  },

  // opName=business (업체 정보 + 제한)
  business() {
    console.log('%c[GraphQL] POST https://m.booking.naver.com/graphql?opName=business', 'color: #1976D2; font-weight: bold;');
    const response = {
      data: {
        business: {
          bookingAvailableCode: 'RI01',
          bookingAvailableValue: null,
        },
      },
    };
    console.log(JSON.stringify(response, null, 2));
    return response;
  },

  // opName=bizItems (상품 정보 + 1인당 제한)
  bizItems() {
    console.log('%c[GraphQL] POST https://m.booking.naver.com/graphql?opName=bizItems', 'color: #1976D2; font-weight: bold;');
    const response = {
      data: {
        bizItems: [{
          bizItemId: this.bizItemId,
          bookingCountSettingJson: {
            maxPersonBookingCount: 4,
          },
        }],
      },
    };
    console.log(JSON.stringify(response, null, 2));
    return response;
  },

  // 예약 제출 (GraphQL mutation이 아닌 웹 폼 기반 처리)
  submitBooking(input) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!input.bookerName || !input.bookerPhone) {
          reject({
            error: 'INVALID_INPUT',
            message: '예약자 정보를 입력해주세요.',
          });
          return;
        }

        const slot = this.slots[input.selectedSlot];
        if (!slot || slot.unitBookingCount >= slot.unitStock) {
          reject({
            error: 'SLOT_FULL',
            message: '회차 소진',
            slotInfo: {
              requestedTime: input.selectedSlot,
              unitStock: slot ? slot.unitStock : 0,
              unitBookingCount: slot ? slot.unitBookingCount : 0,
            },
          });
          return;
        }

        if (Math.random() < 0.1) {
          reject({
            errors: [{ message: 'BookingAPITooManyRequests', extensions: { classification: 'BOOKING_ERROR' } }],
          });
          return;
        }

        const bookingId = 'BK_20261214_' + String(Math.floor(Math.random() * 999999)).padStart(6, '0');
        slot.unitBookingCount++;

        const booking = {
          bookingId,
          status: 'BOOKING_CONFIRMED',
          bookingDateTime: `${CalendarState.selectedDate} ${CalendarState.selectedSlotTime || '18:00'}`,
          bizName: '치이카와샵 용산점',
          quantity: 1,
          bookerName: input.bookerName,
        };
        this.existingBookings.push(booking);

        resolve({
          redirectUrl: '?popup=bookingCompletion',
          booking,
        });
      }, 1500 + Math.random() * 1000);
    });
  },
};

// ===== 에러 패턴 → UI 메시지 맵핑 =====
const ERROR_MAP = {
  SLOT_FULL: {
    title: '예약에 실패했습니다',
    message: '선택하신 시간은 이미 마감되었습니다.',
    button: '다른 시간 선택',
  },
  BookingAPITooManyRequests: {
    title: '과다한 요청',
    message: '잠시 후 다시 시도해주세요.',
    button: '재시도',
  },
  InvalidBusiness: {
    title: '운영하지 않는 예매 페이지입니다',
    message: '이 업체의 예약 서비스가 종료되었습니다.',
    button: '돌아가기',
  },
  INVALID_INPUT: {
    title: '입력 정보를 확인해주세요',
    message: '예약자 정보를 입력해주세요.',
    button: '돌아가기',
  },
};

// ===== "다음" 버튼 → 확인 페이지 표시 =====
document.getElementById('btnReserve').addEventListener('click', () => {
  const name = document.getElementById('bookerName').value.trim();
  const phone = document.getElementById('bookerPhone').value.trim();

  if (!name || !phone) {
    alert('예약자 정보를 입력해주세요.');
    return;
  }

  const selDate = CalendarState.selectedDate;
  const selTime = CalendarState.selectedSlotTime;
  if (!selDate || !selTime) {
    alert('날짜와 시간을 선택해주세요.');
    return;
  }

  showConfirmation(selDate, selTime, name, phone);
});

// ===== 확인 페이지 표시 =====
function showConfirmation(date, time, name, phone) {
  const d = new Date(date);
  const dow = ['일','월','화','수','목','금','토'][d.getDay()];
  const dateText = date.replace(/-/g, '.') + ' (' + dow + ')';
  const timeText = time.substring(0, 5);

  document.getElementById('confirmDateText').textContent = dateText;
  document.getElementById('confirmTimeText').textContent = timeText;
  document.getElementById('confirmNameText').textContent = name;
  document.getElementById('confirmPhoneText').textContent = name === '홍길동' ? '010-****-5678' : phone;

  // 폼 초기화
  document.getElementById('confirmAgreeAll').checked = false;
  document.querySelectorAll('.confirm-sub-chk').forEach(cb => cb.checked = false);
  const dd = document.getElementById('confirmDropdown');
  if (dd) dd.selectedIndex = 0;

  document.getElementById('confirmPage').classList.add('show');
  window.scrollTo(0, 0);

  console.log('%c[FE] 확인 페이지 표시', 'color: #1976D2; font-weight: bold;');
  console.log('선택: ' + date + ' ' + time);
}

function hideConfirmation() {
  document.getElementById('confirmPage').classList.remove('show');
}

// ===== 확인 페이지: 전체 동의 체크박스 =====
document.addEventListener('DOMContentLoaded', () => {
  const agreeAll = document.getElementById('confirmAgreeAll');
  if (agreeAll) {
    agreeAll.addEventListener('change', () => {
      document.querySelectorAll('.confirm-sub-chk').forEach(cb => {
        cb.checked = agreeAll.checked;
      });
    });
  }
});

// ===== 확인 페이지: 동의하고 예약하기 =====
async function confirmAndSubmit() {
  const dropdown = document.getElementById('confirmDropdown');
  if (dropdown && !dropdown.value) {
    alert('추가 정보를 선택해주세요.');
    return;
  }

  const subChecks = document.querySelectorAll('.confirm-sub-chk');
  const allChecked = [...subChecks].every(cb => cb.checked);
  if (!allChecked) {
    alert('모든 약관에 동의해주세요.');
    return;
  }

  const selDate = CalendarState.selectedDate;
  const selTime = CalendarState.selectedSlotTime;
  const selSlotKey = selDate + ' ' + selTime;
  const name = document.getElementById('bookerName').value.trim();
  const phone = document.getElementById('bookerPhone').value.trim();

  // GraphQL API 호출 시뮬레이션
  MockServer.schedule(selDate + 'T00:00:00+09:00', selDate + 'T23:59:59+09:00');
  const hourlyResp = MockServer.hourlySchedule(selDate + 'T00:00:00+09:00', selDate + 'T00:00:00+09:00');
  MockServer.business();
  MockServer.bizItems();

  const slots = hourlyResp.data.schedule.bizItemSchedule.hourly;
  const selectedSlot = slots.find(s => s.unitStartTime === selSlotKey);
  if (selectedSlot) {
    const remaining = Math.max(selectedSlot.unitStock - selectedSlot.unitBookingCount, 0);
    console.log('%c[FE] ' + selTime.substring(0,5) + ' 슬롯: ' + remaining + '석 남음', 'color: #FF8A00;');
  }

  hideConfirmation();
  showModal('modalLoading');
  updateLoadingText('예약 정보를 확인하고 있습니다...');
  setTimeout(() => updateLoadingText('예약을 처리하고 있습니다...'), 800);

  const submitData = {
    businessId: MockServer.businessId,
    bizItemId: MockServer.bizItemId,
    businessTypeId: MockServer.businessTypeId,
    selectedSlot: selSlotKey,
    quantity: 1,
    bookerName: name,
    bookerPhone: phone.replace(/-/g, ''),
    agreements: { privacy: true, thirdParty: true },
  };

  console.log('%c[FE → BE] 예약 제출', 'color: #1976D2; font-weight: bold;');
  console.log(JSON.stringify(submitData, null, 2));

  try {
    const response = await MockServer.submitBooking(submitData);
    closeModal('modalLoading');
    const booking = response.booking;

    console.log('%c[성공] ?popup=bookingCompletion', 'color: #03C75A; font-weight: bold;');
    console.log(JSON.stringify(response, null, 2));

    document.getElementById('resultBookingId').textContent = booking.bookingId;
    document.getElementById('resultDateTime').textContent = selDate + ' ' + (selTime || '');
    document.getElementById('resultName').textContent = booking.bookerName;
    showModal('modalSuccess');
  } catch (errorResponse) {
    closeModal('modalLoading');
    const code = errorResponse.error || (errorResponse.errors && errorResponse.errors[0].message) || 'UNKNOWN';
    const errorInfo = ERROR_MAP[code] || ERROR_MAP.BookingAPITooManyRequests;

    document.getElementById('failReason').textContent = errorInfo.message;
    document.getElementById('failCode').textContent = code;
    document.getElementById('failMsg').textContent = errorResponse.message || errorInfo.message;
    document.querySelector('#modalFail .btn-modal-primary').textContent = errorInfo.button;
    showModal('modalFail');

    console.log('%c[실패] 에러 응답', 'color: #FF4D4D; font-weight: bold;');
    console.log(JSON.stringify(errorResponse, null, 2));
  }
}

// ===== 모달 헬퍼 =====
function showModal(id) {
  document.getElementById(id).classList.add('show');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('show');
}

function updateLoadingText(text) {
  document.getElementById('loadingText').textContent = text;
}

// ===== 닫힌 페이지 시뮬레이션 =====
let preopenTimer = null;
let queueTimer = null;

function enterQueue() {
  document.getElementById('queueEntry').style.display = 'none';
  document.getElementById('queueWaiting').style.display = '';

  const now = new Date();
  const timeStr = now.getFullYear().toString().slice(2) + '.' +
    String(now.getMonth() + 1).padStart(2, '0') + '.' +
    String(now.getDate()).padStart(2, '0') + ' ' +
    String(now.getHours()).padStart(2, '0') + ':' +
    String(now.getMinutes()).padStart(2, '0') + ':' +
    String(now.getSeconds()).padStart(2, '0');
  document.getElementById('queueAccessTime').textContent = timeStr;

  let queueNum = Math.floor(Math.random() * 3000) + 500;
  document.getElementById('queueNumber').textContent = queueNum;

  console.log('%c[대기열] 대기순번 발급: ' + queueNum, 'color: #FF8A00; font-weight: bold;');

  queueTimer = setInterval(() => {
    const decrease = Math.floor(Math.random() * 80) + 20;
    queueNum = Math.max(0, queueNum - decrease);
    document.getElementById('queueNumber').textContent = queueNum;

    if (queueNum === 0) {
      clearInterval(queueTimer);
      queueTimer = null;
      console.log('%c[대기열] 입장 완료! → 예약 페이지 전환', 'color: #03C75A; font-weight: bold;');
      simulatePage('open');
    }
  }, 1000);
}

function simulatePage(state) {
  document.querySelectorAll('.closed-sim-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.closed-page-overlay').forEach(o => o.classList.remove('show'));

  if (preopenTimer) { clearInterval(preopenTimer); preopenTimer = null; }

  if (queueTimer) { clearInterval(queueTimer); queueTimer = null; }

  const map = {
    open:    { btn: 'btnPageOpen',    overlay: null },
    preopen: { btn: 'btnPagePreopen', overlay: 'closedPreopen' },
    closed:  { btn: 'btnPageClosed',  overlay: 'closedInvalidBusiness' },
    blocked: { btn: 'btnPageBlocked', overlay: 'closedBlocked' },
    login:   { btn: 'btnPageLogin',   overlay: 'closedLogin' },
    queue:   { btn: 'btnPageQueue',   overlay: 'closedQueue' },
  };

  const cfg = map[state];
  if (!cfg) return;

  document.getElementById(cfg.btn).classList.add('active');

  // URL 바 업데이트
  const urlText = document.getElementById('urlText');
  if (urlText) {
    const urlMap = {
      open: 'm.booking.naver.com/booking/12/bizes/1595334/items/8255196?area=ple&lang=ko&theme=place',
      preopen: 'm.booking.naver.com/booking/12/bizes/1595334/items/8255196',
      closed: 'm.booking.naver.com/error/ticket?type=InvalidBusiness&url=/booking/12/bizes/1595334',
      blocked: 'm.booking.naver.com/error/ticket?type=InvalidBusiness&url=/booking/12/bizes/1595334',
      login: 'nid.naver.com/nidlogin.login?url=m.booking.naver.com/booking/12/bizes/1595334/items/8255196',
      queue: 'm.booking.naver.com/booking/12/bizes/1595334/items/8255196 (대기열)',
    };
    urlText.textContent = urlMap[state] || urlMap.open;
  }

  if (cfg.overlay) {
    document.getElementById(cfg.overlay).classList.add('show');

    if (state === 'preopen') {
      console.log('%c[오픈 전] booking_window_status 확인', 'color: #9C27B0; font-weight: bold;');
      console.log('booking_open_datetime: "2026-12-15T20:00:00+09:00"');
      console.log('현재 시각: ' + new Date().toISOString());
      console.log('판정: booking_open_datetime > now → 오픈 전');
      console.log('');
      console.log('%c[GraphQL] opName=schedule 응답 (닫힌 상태)', 'color: #1976D2; font-weight: bold;');
      console.log(JSON.stringify({
        data: { schedule: { bizItemSchedule: {
          saleStartDate: '2026-12-15', saleEndDate: '2027-01-31',
          daily: [], __typename: 'BizItemSchedule',
        }, __typename: 'Schedule' } }
      }, null, 2));
      console.log('daily: [] → 아직 판매 시작 전이므로 빈 배열');
      console.log('');
      console.log('%c[FE 감지] _JS_NOT_OPEN 패턴 매칭', 'color: #FF8A00; font-weight: bold;');
      console.log('body.innerText 검사: /예약\\s*오픈|오픈\\s*준비|오픈\\s*예정/.test(text) → true');
      console.log('_JS_UI_READY: calendar_days=0, time_slots=0 → false (UI 준비 안됨)');

      startPreopenCountdown();

    } else if (state === 'blocked') {
      console.log('%c[API≠페이지] 빈자리 있지만 페이지 차단', 'color: #FF8A00; font-weight: bold;');
      console.log('%c[GraphQL] opName=hourlySchedule → 정상 응답', 'color: #1976D2; font-weight: bold;');
      console.log(JSON.stringify({
        data: { schedule: { bizItemSchedule: { hourly: [
          { unitStartTime: '2026-12-14 15:00:00', unitStock: 4, unitBookingCount: 2, isUnitSaleDay: true },
          { unitStartTime: '2026-12-14 15:30:00', unitStock: 4, unitBookingCount: 3, isUnitSaleDay: true },
        ] } } }
      }, null, 2));
      console.log('%c[FE] 잔여석: 15:00=2석, 15:30=1석 (총 3석)', 'color: #03C75A;');
      console.log('');
      console.log('%c[페이지 접근] 302 → /error/ticket?type=InvalidBusiness', 'color: #FF4D4D; font-weight: bold;');
      console.log('⚠️ API는 빈자리를 반환하지만 페이지 노출은 업주가 별도로 관리');
      console.log('⚠️ 단순 HTTP GET으로는 열림/닫힘 판별 불가 (항상 200)');
      console.log('⚠️ 실전: 취소석 1~2시간 쌓인 후 운영 측이 수동으로 한꺼번에 오픈');

    } else if (state === 'closed') {
      console.log('%c[리다이렉트] 닫힌 페이지 감지', 'color: #FF4D4D; font-weight: bold;');
      console.log('요청: /booking/12/bizes/472710/items/7804183');
      console.log('→ HTTP 302 → /error/ticket?type=InvalidBusiness');
      console.log('페이지 텍스트: "운영하지 않는 예매 페이지입니다"');
      console.log('감지 패턴 매칭: _CLOSED_TEXT_PATTERNS[0]');

    } else if (state === 'login') {
      console.log('%c[로그인 리다이렉트]', 'color: #1976D2; font-weight: bold;');
      console.log('요청: /booking/12/bizes/472710/items/7804183');
      console.log('→ HTTP 302 → nid.naver.com/nidlogin.login?url=...');
      console.log('감지: URL hostname === "nid.naver.com"');

    } else if (state === 'queue') {
      document.getElementById('queueEntry').style.display = '';
      document.getElementById('queueWaiting').style.display = 'none';
      console.log('%c[대기열] 동시 접속자 과다 → 대기열 페이지 표시', 'color: #FF8A00; font-weight: bold;');
      console.log('감지: "대기순번을 발급" 또는 "나의 대기순서" 텍스트');
      console.log('⚠️ 대기열 진입 후 페이지 새로고침/클릭 금지 (순번 유실 위험)');
    }
  } else {
    console.log('%c[페이지 상태] 정상 (열림)', 'color: #03C75A; font-weight: bold;');
    console.log('열림 감지 텍스트: "날짜와 회차를 선택해 주세요"');
    console.log('%c[GraphQL] opName=schedule 응답 (열린 상태)', 'color: #1976D2; font-weight: bold;');
    console.log(JSON.stringify({
      data: { schedule: { bizItemSchedule: {
        saleStartDate: '2026-12-12', saleEndDate: '2027-03-12',
        daily: [
          { date: '2026-12-14', summary: { stock: 20, bookingCount: 12, hasBookableSlots: true, isSaleDay: true } },
        ],
        __typename: 'BizItemSchedule',
      }, __typename: 'Schedule' } }
    }, null, 2));
  }
}

// 오픈 전 카운트다운 (데모: 10초)
function startPreopenCountdown() {
  let remaining = 10;
  const daysEl = document.getElementById('cdDays');
  const hoursEl = document.getElementById('cdHours');
  const minsEl = document.getElementById('cdMins');
  const secsEl = document.getElementById('cdSecs');
  const barEl = document.getElementById('preopenAutoBar');

  if (!secsEl) return;

  function updateDisplay() {
    if (daysEl) daysEl.textContent = '0';
    if (hoursEl) hoursEl.textContent = '0';
    if (minsEl) minsEl.textContent = '0';
    if (secsEl) secsEl.textContent = String(remaining);
    if (barEl) barEl.querySelector('span').textContent =
      `데모: ${remaining}초 후 자동 열림 (_wait_open 300ms 간격)`;
  }

  updateDisplay();

  preopenTimer = setInterval(() => {
    remaining--;
    if (remaining <= 0) {
      clearInterval(preopenTimer);
      preopenTimer = null;
      forceOpen();
    } else {
      updateDisplay();
    }
  }, 1000);
}

// 닫힌 → 열린 전환
function forceOpen() {
  if (preopenTimer) { clearInterval(preopenTimer); preopenTimer = null; }

  console.log('%c[_wait_open] 페이지 오픈 감지!', 'color: #03C75A; font-weight: bold;');
  console.log('_JS_UI_READY: calendar_days=28, time_slots=12 → true');
  console.log('body.innerText: "날짜와 회차를 선택해 주세요" 발견');
  console.log('');
  console.log('%c[전환] 닫힌 → 열린', 'color: #03C75A; font-weight: bold; font-size: 14px;');
  console.log('%c[GraphQL] opName=schedule 재조회 (열린 상태)', 'color: #1976D2; font-weight: bold;');
  console.log(JSON.stringify({
    data: { schedule: { bizItemSchedule: {
      saleStartDate: '2026-12-15', saleEndDate: '2027-01-31',
      daily: [
        { date: '2026-12-15', summary: { stock: 50, bookingCount: 0, hasBookableSlots: true, isSaleDay: true } },
        { date: '2026-12-16', summary: { stock: 50, bookingCount: 3, hasBookableSlots: true, isSaleDay: true } },
      ],
      __typename: 'BizItemSchedule',
    }, __typename: 'Schedule' } }
  }, null, 2));

  const preopen = document.getElementById('closedPreopen');
  if (preopen) {
    preopen.classList.add('preopen-opening');
    const banner = preopen.querySelector('.preopen-banner-title');
    if (banner) banner.textContent = '예약이 오픈되었습니다!';
    const btn = preopen.querySelector('.preopen-btn-disabled');
    if (btn) {
      btn.textContent = '예약하기';
      btn.disabled = false;
      btn.style.background = '#03C75A';
      btn.style.cursor = 'pointer';
    }
    const timeLabel = document.getElementById('preopenTimeLabel');
    if (timeLabel) timeLabel.textContent = '오픈 완료!';
    const autoBar = document.getElementById('preopenAutoBar');
    if (autoBar) autoBar.style.display = 'none';

    setTimeout(() => {
      preopen.classList.remove('show', 'preopen-opening');
      simulatePage('open');
    }, 2500);
  }
}

// ===== 동적 캘린더 & 슬롯 렌더링 =====
const CalendarState = {
  year: 2026,
  month: 12,  // 1-indexed
  selectedDate: null,
  selectedSlotTime: null,
};

function changeMonth(delta) {
  CalendarState.month += delta;
  if (CalendarState.month > 12) { CalendarState.month = 1; CalendarState.year++; }
  if (CalendarState.month < 1) { CalendarState.month = 12; CalendarState.year--; }
  CalendarState.selectedDate = null;
  CalendarState.selectedSlotTime = null;
  renderCalendar();
  renderTimeSlots();
}

const HOLIDAYS = {
  '2026-12-25': '성탄절',
  '2027-01-01': '새해 첫날',
};

function renderCalendar() {
  const y = CalendarState.year, m = CalendarState.month;
  document.getElementById('calMonth').textContent = y + '.' + String(m).padStart(2, '0');

  const firstDay = new Date(y, m - 1, 1).getDay();
  const daysInMonth = new Date(y, m, 0).getDate();
  const today = new Date();
  const todayStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');

  const startDT = y + '-' + String(m).padStart(2, '0') + '-01T00:00:00+09:00';
  const endDT = y + '-' + String(m).padStart(2, '0') + '-' + String(daysInMonth).padStart(2, '0') + 'T23:59:59+09:00';
  console.log('%c[GraphQL] POST https://m.booking.naver.com/graphql?opName=schedule', 'color: #1976D2; font-weight: bold;');
  console.log(JSON.stringify({
    operationName: 'schedule',
    variables: { scheduleParams: {
      businessId: MockServer.businessId, bizItemId: MockServer.bizItemId,
      businessTypeId: MockServer.businessTypeId,
      startDateTime: startDT, endDateTime: endDT,
    }},
  }, null, 2));

  // URL 바 업데이트
  const urlText = document.getElementById('urlText');
  if (urlText) {
    urlText.textContent = 'm.booking.naver.com/booking/12/bizes/1595334/items/8255196?startDateTime=' + startDT + '&area=ple&lang=ko&theme=place';
  }

  let html = '';
  let dayCount = 0;

  html += '<tr>';
  for (let i = 0; i < firstDay; i++) {
    html += '<td class="cal-empty"></td>';
    dayCount++;
  }

  for (let d = 1; d <= daysInMonth; d++) {
    if (dayCount > 0 && dayCount % 7 === 0) html += '</tr><tr>';

    const dateStr = y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    const dow = new Date(y, m - 1, d).getDay();
    const summary = MockServer.dailySummary[dateStr];
    const isPast = dateStr < todayStr;
    const isToday = dateStr === todayStr;
    const isSelected = dateStr === CalendarState.selectedDate;
    const holiday = HOLIDAYS[dateStr];

    let cls = 'cal-day';
    if (dow === 0) cls += ' sun';
    if (dow === 6) cls += ' sat';
    if (isPast) cls += ' past';
    else if (isSelected) cls += ' selected';
    else if (isToday) cls += ' today';
    else if (!summary || !summary.isSaleDay) cls += ' disabled';
    else if (!summary.hasBookableSlots) cls += ' soldout';
    else cls += ' available';

    const clickable = !isPast && summary && summary.isSaleDay;

    html += '<td class="' + cls + '" data-date="' + dateStr + '"';
    if (clickable) html += ' onclick="selectDate(\'' + dateStr + '\')"';
    html += '>';
    html += '<span class="cal-day-num">' + d + '</span>';
    if (isToday) html += '<span class="cal-day-label today-label">오늘</span>';
    if (holiday) html += '<span class="cal-day-label holiday-label">' + holiday + '</span>';
    if (summary && !summary.hasBookableSlots && summary.isSaleDay && !isSelected && !isPast) {
      html += '<span class="cal-day-label full-label">매진</span>';
    }
    html += '</td>';
    dayCount++;
  }

  while (dayCount % 7 !== 0) {
    html += '<td class="cal-empty"></td>';
    dayCount++;
  }
  html += '</tr>';

  document.getElementById('calDays').innerHTML = html;

  const hint = document.getElementById('calApiHint');
  if (hint) {
    const availCount = Object.values(MockServer.dailySummary).filter(s =>
      s.hasBookableSlots && s.isSaleDay
    ).length;
    const fullCount = Object.values(MockServer.dailySummary).filter(s =>
      !s.hasBookableSlots && s.isSaleDay
    ).length;
    hint.innerHTML = '<code>opName=schedule</code> → ' +
      '<span class="text-green">' + availCount + '일 예약 가능</span>, ' +
      '<span class="text-red">' + fullCount + '일 매진</span>';
  }
}

function selectDate(dateStr) {
  CalendarState.selectedDate = dateStr;
  CalendarState.selectedSlotTime = null;
  renderCalendar();

  // 날짜/회차 헤더 업데이트
  const headerLabel = document.getElementById('dateSlotLabel');
  if (headerLabel) {
    const d = new Date(dateStr);
    const dow = ['일','월','화','수','목','금','토'][d.getDay()];
    const mm = d.getMonth() + 1;
    const dd = d.getDate();
    headerLabel.textContent = mm + '.' + dd + '(' + dow + ') · 회차를 선택해 주세요.';
  }

  // hourlySchedule API 호출
  const startDT = dateStr + 'T00:00:00+09:00';
  console.log('%c[GraphQL] POST https://m.booking.naver.com/graphql?opName=hourlySchedule', 'color: #1976D2; font-weight: bold;');
  console.log(JSON.stringify({
    operationName: 'hourlySchedule',
    variables: { scheduleParams: {
      businessId: MockServer.businessId, bizItemId: MockServer.bizItemId,
      businessTypeId: MockServer.businessTypeId,
      startDateTime: startDT, endDateTime: startDT,
    }},
    query: 'query hourlySchedule($scheduleParams: ScheduleParams) { schedule(input: $scheduleParams) { bizItemSchedule { hourly { unitStartTime unitBookingCount unitStock isUnitSaleDay __typename } __typename } __typename } }',
  }, null, 2));

  const daySlots = MockServer.getSlots(dateStr);
  if (daySlots) {
    const hourly = Object.entries(daySlots).map(([time, s]) => ({
      unitStartTime: dateStr + ' ' + time,
      unitBookingCount: s.unitBookingCount,
      unitStock: s.unitStock,
      isUnitSaleDay: true,
      __typename: 'HourlySlot',
    }));
    console.log('%c[GraphQL Response] hourlySchedule', 'color: #03C75A; font-weight: bold;');
    console.log(JSON.stringify({ data: { schedule: { bizItemSchedule: { hourly, __typename: 'BizItemSchedule' }, __typename: 'Schedule' } } }, null, 2));

    const totalSlots = hourly.length;
    const fullSlots = hourly.filter(h => h.unitStock <= h.unitBookingCount).length;
    const availSlots = totalSlots - fullSlots;
    console.log('%c[FE] ' + dateStr + ': 총 ' + totalSlots + '회차, 매진 ' + fullSlots + ', 예약 가능 ' + availSlots, 'color: #FF8A00; font-weight: bold;');
  } else {
    console.log('%c[GraphQL Response] hourlySchedule → 슬롯 데이터 없음', 'color: #888;');
  }

  renderTimeSlots();
}

function renderTimeSlots() {
  const container = document.getElementById('timeSlots');
  const guide = document.getElementById('slotGuide');
  const dateStr = CalendarState.selectedDate;

  if (!dateStr) {
    container.innerHTML = '';
    guide.textContent = '날짜를 선택하면 시간이 표시됩니다';
    guide.style.display = '';
    return;
  }

  const daySlots = MockServer.getSlots(dateStr);
  const summary = MockServer.dailySummary[dateStr];

  if (!daySlots) {
    if (summary && !summary.isSaleDay) {
      container.innerHTML = '<div class="no-time-message"><span class="no-time-icon">📅</span>휴무일입니다</div>';
    } else {
      container.innerHTML = '<div class="no-time-message"><span class="no-time-icon">⏰</span>예약 가능한 시간이 없습니다.<br><span class="no-time-sub">다른 날짜를 선택해 주세요.</span></div>';
    }
    guide.style.display = 'none';
    return;
  }

  guide.style.display = 'none';
  let html = '';
  const allFull = Object.values(daySlots).every(s => s.unitBookingCount >= s.unitStock);

  for (const [time, slot] of Object.entries(daySlots)) {
    const remaining = Math.max(slot.unitStock - slot.unitBookingCount, 0);
    const isFull = remaining === 0;
    const displayTime = time.substring(0, 5);
    const isSelected = CalendarState.selectedSlotTime === time;

    let cls = 'time-slot GridSlotPicker__btn_time';
    if (isFull) cls += ' soldout GridSlotPicker__unselectable__B8Yxk';
    else if (isSelected) cls += ' selected';

    html += '<button class="' + cls + '"' +
      ' aria-pressed="' + (isSelected ? 'true' : 'false') + '"' +
      (isFull ? ' disabled' : ' onclick="selectSlot(\'' + time + '\')"') +
      '><span class="slot-time">' + displayTime + '</span>' +
      '<span class="slot-remain ' + (isFull ? 'slot-full' : (remaining <= 1 ? 'slot-few' : '')) + '">' +
      (isFull ? '매진' : '잔여 ' + remaining + '석') +
      '</span></button>';
  }

  if (allFull) {
    html = '<div class="all-full-notice">전 회차 매진<br><span>다른 날짜를 선택해 주세요</span></div>' + html;
  }

  container.innerHTML = html;
}

function selectSlot(time) {
  CalendarState.selectedSlotTime = time;
  const dateStr = CalendarState.selectedDate;
  const slot = MockServer.slotsByDate[dateStr][time];
  const remaining = slot.unitStock - slot.unitBookingCount;

  console.log('%c[FE] 슬롯 선택: ' + dateStr + ' ' + time, 'color: #03C75A; font-weight: bold;');
  console.log('unitStock: ' + slot.unitStock + ', unitBookingCount: ' + slot.unitBookingCount + ' → 잔여 ' + remaining + '석');

  renderTimeSlots();
}

// ===== 로그인 상태 관리 =====
const AuthState = {
  get isLoggedIn() {
    return localStorage.getItem('naver_booking_login') === 'true';
  },
  login() {
    localStorage.setItem('naver_booking_login', 'true');
    console.log('%c[로그인 완료]', 'color: #03C75A; font-weight: bold;');
    console.log('nid.naver.com → 인증 성공 → 예약 페이지로 302 리다이렉트');
    console.log('Set-Cookie: NID_AUT=...; NID_SES=...; NID_JKL=...');
    console.log('');
  },
  logout() {
    localStorage.removeItem('naver_booking_login');
    console.log('%c[로그아웃]', 'color: #FF4D4D; font-weight: bold;');
    console.log('세션 쿠키 삭제: NID_AUT, NID_SES, NID_JKL');
  },
};

function updateLoginUI() {
  const textEl = document.getElementById('loginStatusText');
  const btnEl = document.getElementById('loginToggleBtn');
  if (!textEl || !btnEl) return;

  if (AuthState.isLoggedIn) {
    textEl.textContent = '로그인됨 (NID_AUT ✓)';
    textEl.style.color = '#03C75A';
    btnEl.textContent = '로그아웃';
    btnEl.onclick = doLogout;
  } else {
    textEl.textContent = '비로그인 (NID_AUT ✗)';
    textEl.style.color = '#FF4D4D';
    btnEl.textContent = '로그인';
    btnEl.onclick = doLogin;
  }
}

function checkLoginAndInit() {
  updateLoginUI();
  if (!AuthState.isLoggedIn) {
    console.log('%c[페이지 접근] 비로그인 상태 감지', 'color: #FF8A00; font-weight: bold;');
    console.log('요청: /booking/12/bizes/1595334/items/8255196');
    console.log('→ HTTP 302 → nid.naver.com/nidlogin.login?url=...');
    console.log('감지: document.cookie에 NID_AUT 없음');
    simulatePage('login');
    return;
  }
  console.log('%c[페이지 접근] 로그인 상태 확인 완료', 'color: #03C75A; font-weight: bold;');
  console.log('NID_AUT=***; NID_SES=***; → 인증 유효');
  simulatePage('open');
}

function doLogin() {
  AuthState.login();
  updateLoginUI();
  const loginOverlay = document.getElementById('closedLogin');
  if (loginOverlay) {
    loginOverlay.classList.add('preopen-opening');
    setTimeout(() => {
      loginOverlay.classList.remove('show', 'preopen-opening');
      simulatePage('open');
    }, 800);
  }
}

function doLogout() {
  AuthState.logout();
  updateLoginUI();
  simulatePage('login');
}

// ===== 탭 전환 (프로그래밍 방식) =====
function switchTab(tabName) {
  document.querySelectorAll('.flow-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  const btn = document.querySelector('.flow-tab[data-tab="' + tabName + '"]');
  if (btn) btn.classList.add('active');
  const panel = document.getElementById('tab-' + tabName);
  if (panel) panel.classList.add('active');
  if (tabName === 'mybook') showMybookList();
  window.scrollTo(0, 0);
}

// ===== 내 예약 서브뷰 전환 =====
function hideAllMybookViews() {
  document.querySelectorAll('#tab-mybook .mybook-view').forEach(v => v.classList.remove('active'));
}

function showMybookList() {
  hideAllMybookViews();
  const list = document.getElementById('mybookList');
  if (list) list.classList.add('active');
  const flowSection = document.getElementById('mybookFlowSection');
  if (flowSection) flowSection.style.display = 'none';
  console.log('[GraphQL] POST https://m.booking.naver.com/graphql?opName=myBookings');
}

function showBookingDetail(id) {
  hideAllMybookViews();
  const detail = document.getElementById('mybookDetail-' + id);
  if (detail) detail.classList.add('active');
  const flowSection = document.getElementById('mybookFlowSection');
  if (flowSection) flowSection.style.display = 'none';
  console.log('[GraphQL] POST https://m.booking.naver.com/graphql?opName=bookingDetail → bookingId=' + id);
}

function showCancelConfirm(id) {
  hideAllMybookViews();
  const cancel = document.getElementById('mybookCancel');
  if (cancel) cancel.classList.add('active');
  const flowSection = document.getElementById('mybookFlowSection');
  if (flowSection) flowSection.style.display = 'none';
}

function submitCancel() {
  const reason = document.querySelector('input[name="cancelReason"]:checked');
  const reasonText = reason ? reason.parentElement.textContent.trim() : '단순 변심';
  const reasonValue = reason ? reason.value : 'CHANGE_OF_MIND';

  console.log('[GraphQL] POST https://m.booking.naver.com/graphql?opName=cancelBooking');
  console.log('  variables:', JSON.stringify({
    bookingId: 'BK_20261214_143052',
    cancelReason: reasonValue,
    cancelReasonText: reasonText
  }));

  const doneDate = document.getElementById('cancelDoneDate');
  const doneReason = document.getElementById('cancelDoneReason');
  if (doneDate) doneDate.textContent = new Date().toISOString().slice(0, 10).replace(/-/g, '.');
  if (doneReason) doneReason.textContent = reasonText;

  hideAllMybookViews();
  const done = document.getElementById('mybookCancelDone');
  if (done) done.classList.add('active');
  const flowSection = document.getElementById('mybookFlowSection');
  if (flowSection) flowSection.style.display = 'block';

  console.log('[GraphQL] Response: { data: { cancelBooking: { status: "CANCELLED" } } }');
}

// ===== 내 예약 필터 =====
document.querySelectorAll('.mybook-filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mybook-filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    document.querySelectorAll('.mybook-card').forEach(card => {
      if (filter === 'all' || card.dataset.status === filter) {
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// ===== 내부 탭 전환 (예약하기/상세정보/리뷰) =====
function switchInnerTab(tabName) {
  document.querySelectorAll('.booking-inner-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.booking-inner-content').forEach(c => c.classList.remove('active'));
  const btn = document.querySelector('.booking-inner-tab[data-inner="' + tabName + '"]');
  if (btn) btn.classList.add('active');
  const panel = document.getElementById('inner' + tabName.charAt(0).toUpperCase() + tabName.slice(1));
  if (panel) panel.classList.add('active');
  const bottomBar = document.querySelector('#tab-form .bottom-bar');
  if (bottomBar) bottomBar.style.display = tabName === 'reserve' ? '' : 'none';
}

// ===== URL 날짜 파라미터 파싱 (Priority 1: startDateTime) =====
function parseStartDateTime() {
  const params = new URLSearchParams(window.location.search);
  const startDT = params.get('startDateTime');
  if (!startDT) return null;
  const match = startDT.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  console.log('%c[URL] startDateTime 파라미터 감지: ' + startDT, 'color: #9C27B0; font-weight: bold;');
  return { year: parseInt(match[1]), month: parseInt(match[2]), day: parseInt(match[3]), dateStr: match[0], raw: startDT };
}

// 초기 렌더링
const urlDate = parseStartDateTime();
if (urlDate) {
  CalendarState.year = urlDate.year;
  CalendarState.month = urlDate.month;
  console.log('%c[URL] 캘린더 자동 이동: ' + urlDate.year + '.' + String(urlDate.month).padStart(2, '0'), 'color: #9C27B0;');
}
renderCalendar();
if (urlDate) {
  selectDate(urlDate.dateStr);
  console.log('%c[URL] 날짜 자동 선택: ' + urlDate.dateStr + ' → 시간 슬롯 즉시 표시', 'color: #03C75A; font-weight: bold;');
} else {
  selectDate('2026-12-14');
}
checkLoginAndInit();
