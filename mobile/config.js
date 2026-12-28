// 모의 예약 페이지 설정 — 값은 모두 여기서 바꾼다.
const MOCK_CONFIG = {
  businessTypeId: 12,
  businessId: '1595334',
  bizItemId: '8255196',
  businessName: '치이카와샵 용산점',
  bizItemName: '치이카와샵 용산점 입장 예약',
  category: '팝업스토어',
  address: '서울 용산구 한강대로 405 용산아이파크몰 4F',
  priceName: '무료 입장권',
  booker: { name: '홍길동', phoneMasked: '010-12**-56**' },

  saleDays: 60,            // 오늘부터 며칠까지 예약을 받는지
  firstSlot: '11:00',
  lastSlot: '20:30',
  slotMinutes: 30,
  unitStock: 4,
  soldOutEvery: 5,         // N일마다 하루는 전 회차 매진
  holidays: { '12-25': '성탄절', '01-01': '새해 첫날' }, // 휴무일

  queueStart: 120,         // 처음 받는 대기순번
  queueStep: 12,           // 한 번에 줄어드는 순번
  queueTickMs: 400,
  entranceLimitSec: 1200,  // 대기열 입장 후 제한 시간(20분)
  submitDelayMs: 600,
};
