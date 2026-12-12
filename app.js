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

  slots: {
    '2026-12-14 11:30:00': { unitStock: 4, unitBookingCount: 2, isUnitSaleDay: true },
    '2026-12-14 12:00:00': { unitStock: 4, unitBookingCount: 3, isUnitSaleDay: true },
    '2026-12-14 12:30:00': { unitStock: 4, unitBookingCount: 1, isUnitSaleDay: true },
    '2026-12-14 13:00:00': { unitStock: 4, unitBookingCount: 4, isUnitSaleDay: true },
    '2026-12-14 18:00:00': { unitStock: 4, unitBookingCount: 3, isUnitSaleDay: true },
    '2026-12-14 18:30:00': { unitStock: 4, unitBookingCount: 1, isUnitSaleDay: true },
    '2026-12-14 19:00:00': { unitStock: 4, unitBookingCount: 0, isUnitSaleDay: true },
    '2026-12-14 19:30:00': { unitStock: 4, unitBookingCount: 2, isUnitSaleDay: true },
    '2026-12-14 20:00:00': { unitStock: 4, unitBookingCount: 1, isUnitSaleDay: true },
    '2026-12-14 20:30:00': { unitStock: 4, unitBookingCount: 0, isUnitSaleDay: true },
    '2026-12-14 21:00:00': { unitStock: 4, unitBookingCount: 4, isUnitSaleDay: true },
    '2026-12-14 21:30:00': { unitStock: 4, unitBookingCount: 4, isUnitSaleDay: true },
  },

  existingBookings: [],

  // opName=schedule (일간 스케줄 조회)
  schedule(startDateTime, endDateTime) {
    console.log('%c[GraphQL] POST /graphql?opName=schedule', 'color: #1976D2; font-weight: bold;');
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
    console.log('%c[GraphQL] POST /graphql?opName=hourlySchedule', 'color: #1976D2; font-weight: bold;');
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
    console.log('%c[GraphQL] POST /graphql?opName=business', 'color: #1976D2; font-weight: bold;');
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
    console.log('%c[GraphQL] POST /graphql?opName=bizItems', 'color: #1976D2; font-weight: bold;');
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
          bookingDateTime: '2026-12-14 18:00',
          bizName: '라 쿠치나 다이닝',
          partySize: input.partySize,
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

// ===== 예약 버튼 핸들러 =====
document.getElementById('btnReserve').addEventListener('click', async () => {
  const name = document.getElementById('bookerName').value.trim();
  const phone = document.getElementById('bookerPhone').value.trim();

  if (!name || !phone) {
    alert('예약자 정보를 입력해주세요.');
    return;
  }

  // Step 1: schedule 조회 (일간)
  MockServer.schedule('2026-12-12T00:00:00+09:00', '2027-03-12T23:59:59+09:00');

  // Step 2: hourlySchedule 조회 (시간별)
  const hourlyResp = MockServer.hourlySchedule('2026-12-14T00:00:00+09:00', '2026-12-14T00:00:00+09:00');

  // Step 3: business 조회 (제한)
  MockServer.business();

  // Step 4: bizItems 조회 (1인당 제한)
  MockServer.bizItems();

  // 슬롯 가용성 확인
  const slots = hourlyResp.data.schedule.bizItemSchedule.hourly;
  const selectedSlot = slots.find(s => s.unitStartTime === '2026-12-14 18:00:00');
  if (selectedSlot) {
    const remaining = Math.max(selectedSlot.unitStock - selectedSlot.unitBookingCount, 0);
    console.log(`%c[FE] 18:00 슬롯: ${remaining}석 남음 (${selectedSlot.unitStock} - ${selectedSlot.unitBookingCount})`, 'color: #FF8A00;');
  }

  showModal('modalLoading');
  updateLoadingText('예약 정보를 확인하고 있습니다...');

  setTimeout(() => {
    updateLoadingText('예약을 처리하고 있습니다...');
  }, 800);

  // Step 5: 예약 제출 (웹 폼 기반)
  const submitData = {
    businessId: MockServer.businessId,
    bizItemId: MockServer.bizItemId,
    businessTypeId: MockServer.businessTypeId,
    selectedSlot: '2026-12-14 18:00:00',
    partySize: 2,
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
    document.getElementById('resultParty').textContent = `성인 ${booking.partySize}명`;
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
});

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

function simulatePage(state) {
  document.querySelectorAll('.closed-sim-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.closed-page-overlay').forEach(o => o.classList.remove('show'));

  if (preopenTimer) { clearInterval(preopenTimer); preopenTimer = null; }

  const map = {
    open:    { btn: 'btnPageOpen',    overlay: null },
    preopen: { btn: 'btnPagePreopen', overlay: 'closedPreopen' },
    closed:  { btn: 'btnPageClosed',  overlay: 'closedInvalidBusiness' },
    blocked: { btn: 'btnPageBlocked', overlay: 'closedBlocked' },
    login:   { btn: 'btnPageLogin',   overlay: 'closedLogin' },
  };

  const cfg = map[state];
  if (!cfg) return;

  document.getElementById(cfg.btn).classList.add('active');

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
