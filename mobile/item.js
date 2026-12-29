// 날짜·회차 선택 화면
const view = { year: 0, month: 0, date: null, time: null };

function renderCalendar() {
  const { year, month } = view;
  $('.MonthCalendar__calendar_title').textContent = `${year}.${pad(month)}`;

  const today = new Date();
  $('[data-click-code="calendar.prevmonth"]').disabled =
    year * 12 + month <= today.getFullYear() * 12 + today.getMonth() + 1;

  const cells = Array.from({ length: new Date(year, month - 1, 1).getDay() }, () => el('td'));
  const lastDay = new Date(year, month, 0).getDate();
  for (let d = 1; d <= lastDay; d++) cells.push(dateCell(`${year}-${pad(month)}-${pad(d)}`));
  while (cells.length % 7) cells.push(el('td'));

  const rows = [];
  for (let i = 0; i < cells.length; i += 7) {
    const tr = el('tr');
    tr.append(...cells.slice(i, i + 7));
    rows.push(tr);
  }
  $('.MonthCalendar__body').replaceChildren(...rows);
}

function dateCell(dateStr) {
  const status = dayStatus(dateStr);
  const disabled = status === 'past' || status === 'off';
  const selected = view.date === dateStr;
  const isToday = dayOffset(dateStr) === 0;

  const td = el('td', disabled ? 'disabled' : '');
  const button = el('button', `MonthCalendar__date ${status}${selected ? ' on' : ''}${isToday ? ' today' : ''}`);
  button.type = 'button';
  button.dataset.clickCode = 'calendar.date';
  button.disabled = disabled;
  button.setAttribute('aria-pressed', String(selected));
  button.append(el('span', 'num', String(Number(dateStr.slice(8)))));

  const label = MOCK_CONFIG.holidays[dateStr.slice(5)]
    || (status === 'soldout' ? '매진' : isToday ? '오늘' : '');
  if (label) button.append(el('span', 'label', label));

  button.addEventListener('click', () => {
    if (status === 'soldout') showToast('선택한 날짜는 예약이 불가합니다');
    else selectDate(dateStr);
  });
  td.append(button);
  return td;
}

function moveMonth(delta) {
  const d = new Date(view.year, view.month - 1 + delta, 1);
  view.year = d.getFullYear();
  view.month = d.getMonth() + 1;
  renderCalendar();
}

function selectDate(dateStr) {
  view.date = dateStr;
  view.time = null;
  const url = new URL(location.href);
  url.searchParams.set('startDateTime', `${dateStr}T00:00:00+09:00`);
  history.replaceState(null, '', url);
  renderCalendar();
  renderSlots();
}

function renderSlots() {
  const guide = $('.schedule_guide');
  const area = $('.GridSlotPicker__root');
  $('.count_section').hidden = !view.time;
  $('.NextButton__btn_next').disabled = !view.time;

  if (!view.date) {
    guide.textContent = '날짜와 회차를 선택해 주세요.';
    area.replaceChildren();
    return;
  }
  const d = parseDate(view.date);
  const day = `${d.getMonth() + 1}. ${d.getDate()}(${DOW[d.getDay()]})`;
  guide.textContent = view.time ? `${day} · ${formatTime(view.time)}` : `${day} · 회차를 선택해 주세요.`;

  const slots = getSlots(view.date);
  if (!slots.length) {
    area.replaceChildren(el('p', 'no_time', '예약 가능한 시간이 없습니다. 다른 날짜를 선택해 주세요.'));
    return;
  }
  const list = el('ul', 'GridSlotPicker__list');
  slots.forEach((slot) => {
    const soldOut = isSoldOut(slot);
    const li = el('li', soldOut ? 'GridSlotPicker__unselectable__B8Yxk' : '');
    const button = el('button', 'GridSlotPicker__btn_time__lMKk+', formatTime(slot.time));
    button.type = 'button';
    button.disabled = soldOut;
    button.setAttribute('aria-pressed', String(view.time === slot.time));
    if (soldOut) button.append(el('span', 'state', '매진'));
    button.addEventListener('click', () => { view.time = slot.time; renderSlots(); });
    li.append(button);
    list.append(li);
  });
  area.replaceChildren(list);
}

function goNext() {
  const slot = findSlot(view.date, view.time);
  if (!slot || isSoldOut(slot)) {
    view.time = null;
    showDialog('선택하신 시간은 이미 마감되었습니다. 다른 시간을 선택해 주세요.', '확인', renderSlots);
    return;
  }
  location.href = pageUrl('request.html', {
    startDateTime: `${view.date}T00:00:00+09:00`,
    slot: view.time,
  });
}

function showPreOpen() {
  const openAt = new Date(Number(params.get('openAt')));
  const date = `${String(openAt.getFullYear()).slice(2)}. ${formatDate(toDateStr(openAt))}`;
  $('.preopen_date').textContent = `${date} ${pad(openAt.getHours())}:${pad(openAt.getMinutes())}`;
  $('.preopen').hidden = false;
  const timer = setInterval(() => {
    const left = Math.max(Math.ceil((openAt - Date.now()) / 1000), 0);
    $('.preopen_left').textContent =
      `${pad(Math.floor(left / 3600))}:${pad(Math.floor(left / 60) % 60)}:${pad(left % 60)}`;
    if (left) return;
    clearInterval(timer);
    $('.preopen').remove();
    showBooking();
  }, 200);
}

function showBooking() {
  $('.booking').hidden = false;
  $('.NextButton__step_area').hidden = false;
  const date = dateFromUrl();
  const base = date ? parseDate(date) : new Date();
  view.year = base.getFullYear();
  view.month = base.getMonth() + 1;
  if (date && dayStatus(date) === 'open') {
    selectDate(date);
  } else {
    renderCalendar();
    renderSlots();
  }
}

function selectTab(name) {
  document.querySelectorAll('[role="tab"]').forEach((tab) => {
    tab.setAttribute('aria-selected', String(tab.dataset.tab === name));
  });
  document.querySelectorAll('[role="tabpanel"]').forEach((panel) => {
    panel.hidden = panel.id !== `panel-${name}`;
  });
  $('.NextButton__step_area').hidden = name !== 'booking' || !isOpen();
}

if (!guardEntry()) {
  $('.biz_name').textContent = MOCK_CONFIG.bizItemName;
  $('.biz_category').textContent = MOCK_CONFIG.category;
  document.querySelectorAll('.biz_address').forEach((n) => { n.textContent = MOCK_CONFIG.address; });
  $('.price_name').textContent = MOCK_CONFIG.priceName;
  $('[data-click-code="calendar.prevmonth"]').addEventListener('click', () => moveMonth(-1));
  $('[data-click-code="calendar.nextmonth"]').addEventListener('click', () => moveMonth(1));
  $('.NextButton__btn_next').addEventListener('click', goNext);
  document.querySelectorAll('[role="tab"]').forEach((tab) => {
    tab.addEventListener('click', () => selectTab(tab.dataset.tab));
  });
  startEntranceTimer();
  if (isOpen()) showBooking();
  else showPreOpen();
}
