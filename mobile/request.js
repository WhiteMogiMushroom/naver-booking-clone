// 예약 내용 확인 화면
const date = dateFromUrl();
const time = params.get('slot');

function setupForm() {
  if (params.get('form') !== '1') return;
  $('.custom_form').hidden = false;
  const toggle = $('.Dropdown__dropdown_btn');
  const list = $('.Dropdown__list');
  toggle.addEventListener('click', () => {
    list.hidden = !list.hidden;
    toggle.setAttribute('aria-expanded', String(!list.hidden));
  });
  list.querySelectorAll('button').forEach((option) => {
    const choose = () => {
      toggle.replaceChildren(el('span', 'value', option.textContent));
      toggle.dataset.value = option.textContent;
      list.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    };
    option.addEventListener('click', choose);
    // 실제 페이지는 React라서, 매크로가 직접 호출하는 onClick 속성을 똑같이 둔다
    option.__reactProps$mock = { onClick: choose };
  });
}

function setupFold(button) {
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
  });
}

async function submit() {
  const button = $('.RequestFooter__btn_request__P31Pn');
  if (button.getAttribute('aria-disabled') === 'true') return;
  if (params.get('form') === '1' && !$('.Dropdown__dropdown_btn').dataset.value) {
    showToast('필수 항목을 선택해 주세요.');
    return;
  }
  button.setAttribute('aria-disabled', 'true');
  const response = await submitBooking(date, time);
  if (response.bookingId) {
    location.replace(pageUrl('complete.html', {
      popup: 'bookingCompletion',
      bookingId: response.bookingId,
      startDateTime: `${date}T00:00:00+09:00`,
      slot: time,
    }));
    return;
  }
  button.setAttribute('aria-disabled', 'false');
  if (response.error === 'ratelimit') {
    showDialog('요청이 많아 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.', '확인');
  } else {
    showDialog('선택하신 시간은 이미 마감되었습니다. 다른 시간을 선택해 주세요.', '확인', goBack);
  }
}

function goBack() {
  location.href = pageUrl('index.html', { startDateTime: `${date}T00:00:00+09:00` });
}

if (!guardEntry()) {
  if (params.get('login') === '0') {
    location.replace(`login.html${location.search}`);
  } else if (!date || !time || !findSlot(date, time)) {
    location.replace(pageUrl('index.html'));
  } else {
    $('.StatusCard__card_title__MHWmx').textContent = MOCK_CONFIG.bizItemName;
    $('.StatusCard__date__UWu63').prepend(formatDate(date));
    $('.StatusCard__time__FIJov').textContent = formatTime(time);
    $('.ChargeList__name__PPwA0').textContent = MOCK_CONFIG.priceName;
    $('.UserDetailsForm__name__ytX\\+W').textContent = MOCK_CONFIG.booker.name;
    $('.UserDetailsForm__phone__sYjZH').prepend(MOCK_CONFIG.booker.phoneMasked);
    $('.seller_name').textContent = MOCK_CONFIG.businessName;
    $('.seller_address').textContent = MOCK_CONFIG.address;
    document.querySelectorAll('[aria-controls]').forEach(setupFold);
    $('.UserDetailsForm__check_btn__7ayg3').addEventListener('click', () => showToast('모의 연락처입니다.'));
    document.querySelectorAll('.go_back').forEach((b) => b.addEventListener('click', goBack));
    $('.RequestFooter__btn_request__P31Pn').addEventListener('click', submit);
    setupForm();
    startEntranceTimer();
  }
}
