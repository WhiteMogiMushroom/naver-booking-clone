# 네이버 예약 시스템 메시지 구조 분석

## 1. 전체 구조 요약

```
사용자(브라우저)  ──HTTP──▶  네이버 서버  ──GraphQL──▶  예약 DB
       │                        │
       │   ◀── JSON 응답 ───    │
       │                        │
   [프론트엔드]              [백엔드]
   - 날짜/시간 UI 렌더링     - schedule, hourlySchedule
   - 매진 표시               - business, bizItems
   - 예약 제출               - submitBooking
   - 성공/실패 모달          - 쿠키 인증 (NID_AUT)
```

---

## 2. GraphQL API 메시지 구조

### 2-1. 엔드포인트

```
POST https://m.booking.naver.com/graphql?opName={operationName}
```

### 2-2. 공통 헤더

```http
Content-Type: application/json
Referer: https://m.booking.naver.com/
Cookie: NID_AUT=xxx; NID_SES=xxx; NID_JKL=xxx
User-Agent: Mozilla/5.0 ...
```

### 2-3. 일간 스케줄 조회 (schedule)

**요청:**
```json
{
  "operationName": "schedule",
  "variables": {
    "scheduleParams": {
      "businessId": "1595334",
      "businessTypeId": "12",
      "bizItemId": "8255196",
      "startDateTime": "2026-12-14T00:00:00+09:00",
      "endDateTime": "2026-12-14T00:00:00+09:00"
    }
  },
  "query": "query schedule($scheduleParams: ScheduleParams) { schedule(input: $scheduleParams) { bizItemSchedule { daily { date summary { dateKey stock bookingCount hasBookableSlots isSaleDay __typename } __typename } saleStartDate saleEndDate __typename } __typename } }"
}
```

**응답:**
```json
{
  "data": {
    "schedule": {
      "bizItemSchedule": {
        "saleStartDate": "2026-12-12",
        "saleEndDate": "2027-03-12",
        "daily": [
          {
            "date": "2026-12-14",
            "summary": {
              "dateKey": "20261214",
              "stock": 20,
              "bookingCount": 12,
              "hasBookableSlots": true,
              "isSaleDay": true
            }
          }
        ]
      }
    }
  }
}
```

### 2-4. 시간별 스케줄 조회 (hourlySchedule)

**요청:**
```json
{
  "operationName": "hourlySchedule",
  "variables": {
    "scheduleParams": {
      "businessId": "1595334",
      "businessTypeId": "12",
      "bizItemId": "8255196",
      "startDateTime": "2026-12-14T00:00:00+09:00",
      "endDateTime": "2026-12-14T00:00:00+09:00"
    }
  },
  "query": "query hourlySchedule($scheduleParams: ScheduleParams) { schedule(input: $scheduleParams) { bizItemSchedule { hourly { unitStartTime unitBookingCount unitStock isUnitSaleDay __typename } __typename } __typename } }"
}
```

**응답:**
```json
{
  "data": {
    "schedule": {
      "bizItemSchedule": {
        "hourly": [
          {
            "unitStartTime": "2026-12-14 11:00:00",
            "unitStock": 4,
            "unitBookingCount": 2,
            "isUnitSaleDay": true,
            "__typename": "HourlySlot"
          },
          {
            "unitStartTime": "2026-12-14 13:00:00",
            "unitStock": 4,
            "unitBookingCount": 4,
            "isUnitSaleDay": true,
            "__typename": "HourlySlot"
          }
        ]
      }
    }
  }
}
```

**필드 설명:**

| 필드 | 타입 | 설명 |
|------|------|------|
| `unitStartTime` | string | 회차 시작 시각 (KST, `%Y-%m-%d %H:%M:%S`) |
| `unitStock` | int | 해당 회차 총 재고 |
| `unitBookingCount` | int | 현재 예약된 수 |
| `isUnitSaleDay` | bool | 판매일 여부 |

**매진 판별:**
```
잔여석 = unitStock - unitBookingCount
매진 = (잔여석 == 0)
```

---

## 3. 인증 흐름

```
① 비로그인 상태로 예약 페이지 접근
   GET /booking/12/bizes/1595334/items/8255196
   
② 서버: Cookie에 NID_AUT 없음 → 302 리다이렉트
   → Location: https://nid.naver.com/nidlogin.login?url=원래_예약_URL
   
③ 네이버 로그인 페이지 (CAPTCHA 포함)
   - 아이디 + 비밀번호 입력
   - CAPTCHA 통과 (사람만 가능)
   
④ 로그인 성공 → 쿠키 발급
   Set-Cookie: NID_AUT=xxx; NID_SES=xxx; NID_JKL=xxx
   
⑤ 302 리다이렉트 → 원래 예약 페이지로 복귀
   (이제 Cookie에 NID_AUT 있음 → 정상 접근)
```

### 매크로에서의 인증 처리

CAPTCHA 때문에 로그인 자체는 자동화 불가. 대신:

```
1. 사람이 브라우저에서 직접 로그인
2. 쿠키 추출 (save_cookies.py 등)
3. 매크로에 쿠키 주입:
   - 환경변수: NAVER_COOKIES_1="NID_AUT=xxx; NID_SES=xxx"
   - 또는 Playwright storage_state (JSON)
   - 또는 COOKIES_BUNDLE_JSON (여러 계정 묶음)
4. 쿠키 유효기간 → naver_sync로 주기적 갱신
```

---

## 4. 페이지 상태 분류

### 4-1. 열린 페이지 (정상)

```
상태: 예약 가능
URL:  /booking/12/bizes/1595334/items/8255196 → 200 OK
감지: body.innerText에 "날짜와 회차를 선택해 주세요" 포함
API:  schedule → daily 배열에 데이터 있음
UI:   캘린더 + 타임슬롯 렌더링됨
```

### 4-2. 오픈 전 (예약 오픈 대기)

```
상태: 페이지는 뜨지만 예약 불가 (오픈 시각 전)
감지: /예약\s*오픈|오픈\s*준비|오픈\s*예정/.test(body.innerText)
API:  schedule → daily: [] (빈 배열)
UI:   캘린더 없음, "예약 오픈 예정" 안내
매크로: _wait_open() → 300ms 간격 새로고침하며 대기
       _JS_UI_READY: calendar_days >= 10 || time_slots >= 1 이면 열림 판정
```

### 4-3. 운영 종료 (InvalidBusiness)

```
상태: 더 이상 운영하지 않는 페이지
URL:  → 302 → /error/ticket?type=InvalidBusiness
감지: 페이지 텍스트 "운영하지 않는 예매 페이지입니다"
API:  접근 자체가 차단됨
```

### 4-4. API ≠ 페이지 (업주 비공개)

```
상태: API에는 잔여석이 있지만 페이지는 비공개
API:  hourlySchedule → unitStock:4, unitBookingCount:2 (잔여 2석)
페이지: 302 → /error/ticket?type=InvalidBusiness
원인: 업주가 페이지 노출을 별도로 관리 (취소석 모은 후 일괄 오픈)
주의: 단순 HTTP GET으로는 열림/닫힘 판별 불가
```

### 4-5. 로그인 필요

```
상태: 비로그인 접근 → 로그인 리다이렉트
URL:  → 302 → nid.naver.com/nidlogin.login?url=...
감지: hostname === "nid.naver.com"
```

---

## 5. 매크로 동작 원리

### 5-1. 슬롯 감시 (cronoth/naver-booking-slot-watch)

```python
# 실제 매크로 코드 (naver.py)
GRAPHQL_URL = "https://m.booking.naver.com/graphql?opName=hourlySchedule"

HOURLY_SCHEDULE_QUERY = (
    "query hourlySchedule($scheduleParams: ScheduleParams) {"
    "  schedule(input: $scheduleParams) {"
    "    bizItemSchedule {"
    "      hourly {"
    "        unitStartTime unitBookingCount unitStock isUnitSaleDay __typename"
    "      } __typename"
    "    } __typename"
    "  }"
    "}"
)

# 응답 파싱 경로
payload["data"]["schedule"]["bizItemSchedule"]["hourly"]

# 각 슬롯에서 추출
slot["unitStock"]          → 총 재고
slot["unitBookingCount"]   → 예약된 수
slot["isUnitSaleDay"]      → 판매일 여부
remaining = max(stock - booking_count, 0)
```

### 5-2. 자동 예약 (DuckOnDesk/naver-booking-monitor)

```python
# 1. 쿠키로 Playwright 브라우저 열기
context.add_cookies(naver_cookies)

# 2. 오픈 대기
_wait_open(page, url)  # 300ms 간격 새로고침

# 3. 오픈 감지
_JS_UI_READY = "days >= 10 || times >= 1"  # 달력 or 시간대 보이면 열림

# 4. 날짜 선택 → 시간 선택 → CTA 클릭
button_texts = ["동의하고 예약", "예약하기", "바로예약", ...]

# 5. 완료 감지
_SUCCESS_TEXT = ["예약이확정", "예약완료되었", ...]
예약번호 = /예약\s*번호\s*[:.]?\s*([0-9]{4,})/
```

### 5-3. 매진 속도 (실전 관찰)

```
치이카와샵 용산점 (2024~2025 관찰 데이터):
- 평일 오후: 17석 → 22초 완판
- 주말 오전: 8석 → 4초 완판
- 오픈 직후: 1~3초 내 전 회차 매진
- 취소표: 평균 0.3초 내 소진
```

---

## 6. 클론 vs 실제 비교 (31항목 대조 결과)

| 구분 | 항목 | 일치 |
|------|------|------|
| **엔드포인트** | `m.booking.naver.com/graphql?opName={name}` | O |
| **쿼리 구조** | operationName, query, variables | O |
| **요청 변수** | scheduleParams 5개 필드 | O |
| **응답 경로** | `data.schedule.bizItemSchedule.hourly[]` | O |
| **응답 필드** | unitStartTime, unitStock, unitBookingCount, isUnitSaleDay | O |
| **시간 형식** | `%Y-%m-%d %H:%M:%S` (KST) | O |
| **매진 판별** | `stock - bookingCount == 0` | O |
| **HTTP 헤더** | Content-Type, Referer | O |
| **인증 쿠키** | NID_AUT, NID_SES | O |
| **오픈전 감지** | _JS_NOT_OPEN 정규식, _JS_UI_READY, 300ms 폴링 | O |
| **CTA 버튼** | "동의하고 예약하기" | O |
| **완료 감지** | "예약이 확정되었습니다", 예약번호 패턴 | O |

### 동일한 것

- **메시지 구조 (JSON 요청/응답)**: 매크로의 파서에 클론의 응답 JSON을 넣으면 동일하게 파싱됨
- **UI 텍스트 패턴**: 매크로가 감지하는 텍스트가 클론 DOM에 그대로 존재
- **인증 흐름**: 302 리다이렉트 → nid.naver.com → 쿠키 발급 → 복귀

### 다른 것

- **실제 HTTP 통신**: 클론은 MockServer (브라우저 JS), 실제 서버 없음
- **쿠키 인증**: localStorage 시뮬레이션, 실제 Naver 쿠키 아님
- **접근 방식**: file:// 또는 GitHub Pages, 외부 매크로가 직접 접속 불가

---

## 7. 결론

> 매크로의 엔드포인트와 변수만 클론 주소로 바꾸면 동일한 메시지 구조로 동작한다.
> 단, CAPTCHA가 로그인에 포함되어 있어 인증 자동화는 불가능하며,
> 실제 매크로는 사람이 먼저 로그인하여 획득한 쿠키(토큰)를 주입하는 방식을 사용한다.

```
매크로가 자동화하는 것:  API 호출 + 응답 파싱 + 예약 클릭
사람이 해야 하는 것:     로그인 (CAPTCHA) + 쿠키 추출
```

---

## 참고 소스

- `cronoth/naver-booking-slot-watch` — GraphQL 슬롯 감시 매크로
- `DuckOnDesk/naver-booking-monitor` — Playwright 자동 예약 매크로
- 네이버 예약 모바일: `m.booking.naver.com`
