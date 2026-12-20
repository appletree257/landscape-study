{
  const root = document.documentElement;
  const body = document.body;

  // ---------- 모바일 서랍 메뉴 ----------
  const side = document.getElementById('side');
  const menuBtn = document.querySelector('.menu-btn');
  const closeBtn = document.querySelector('.side-close');
  const scrim = document.querySelector('.scrim');
  const openMenu = () => {
    body.classList.add('menu-open');
    scrim.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    closeBtn.focus({ preventScroll: true });
  };
  const closeMenu = () => {
    body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.focus({ preventScroll: true });
  };
  menuBtn?.addEventListener('click', openMenu);
  closeBtn?.addEventListener('click', closeMenu);
  scrim?.addEventListener('click', closeMenu);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && body.classList.contains('menu-open')) closeMenu();
  });

  // ---------- 그리드 / 목록 보기 전환 (브라우저에 기억) ----------
  const segBtns = [...document.querySelectorAll('[data-set-view]')];
  const syncSeg = () => {
    const v = root.dataset.view || 'grid';
    segBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setView === v)));
  };
  segBtns.forEach((b) => b.addEventListener('click', () => {
    root.dataset.view = b.dataset.setView;
    try { localStorage.setItem('view', b.dataset.setView); } catch (e) {}
    syncSeg();
  }));
  syncSeg();

  // ---------- 표의 행 전체를 클릭 영역으로 ----------
  document.addEventListener('click', (e) => {
    const tr = e.target.closest('tr[data-href]');
    if (!tr || e.target.closest('a, button')) return;
    if (window.getSelection && String(window.getSelection())) return; // 글자 선택 중이면 이동 안 함
    window.location.href = tr.dataset.href;
  });

  // ---------- 프로젝트 이미지 슬라이더 ----------
  for (const box of document.querySelectorAll('[data-slider]')) {
    const track = box.querySelector('.slides');
    const n = track.children.length;
    const cur = box.querySelector('.sl-cur');
    const idx = () => Math.round(track.scrollLeft / track.clientWidth);
    const go = (i) => track.scrollTo({ left: ((i + n) % n) * track.clientWidth, behavior: 'smooth' });
    box.querySelector('.sl-prev')?.addEventListener('click', () => go(idx() - 1));
    box.querySelector('.sl-next')?.addEventListener('click', () => go(idx() + 1));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); }
    });
    if (cur) track.addEventListener('scroll', () => { cur.textContent = idx() + 1; }, { passive: true });
  }

  // ---------- 이미지 확대 보기 ----------
  const links = [...document.querySelectorAll('a.zoom')];
  if (links.length) {
    const lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', '이미지 크게 보기');
    lb.innerHTML =
      '<div class="lb-top"><span class="lb-count num"></span><button type="button" class="lb-close" aria-label="닫기">✕</button></div>' +
      '<div class="lb-stage"><img alt=""><button type="button" class="lb-prev" aria-label="이전 이미지">←</button><button type="button" class="lb-next" aria-label="다음 이미지">→</button></div>' +
      '<p class="lb-cap"></p>';
    body.appendChild(lb);
    const stage = lb.querySelector('.lb-stage');
    const img = stage.querySelector('img');
    const count = lb.querySelector('.lb-count');
    const cap = lb.querySelector('.lb-cap');
    const close = lb.querySelector('.lb-close');
    let at = 0, zoomed = false, opener = null;

    const unzoom = () => { zoomed = false; stage.classList.remove('is-zoomed'); img.style.transform = ''; img.style.transformOrigin = ''; };
    // 넘기기는 자주 쓰는 동작이라 애니메이션 없이 즉시 교체
    const show = (i) => {
      at = (i + links.length) % links.length;
      const a = links[at];
      unzoom();
      img.src = a.getAttribute('href');
      img.alt = a.dataset.caption || '';
      cap.textContent = a.dataset.caption || '';
      count.textContent = (at + 1) + ' / ' + links.length;
      for (const d of [1, -1]) { const p = new Image(); p.src = links[(at + d + links.length) % links.length].getAttribute('href'); }
    };
    const open = (i) => {
      opener = document.activeElement;
      show(i);
      lb.classList.add('is-open');
      body.classList.add('lock');
      close.focus({ preventScroll: true });
    };
    const hide = () => {
      lb.classList.remove('is-open');
      body.classList.remove('lock');
      unzoom();
      opener?.focus({ preventScroll: true });
    };
    links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); open(i); }));
    close.addEventListener('click', hide);
    lb.querySelector('.lb-prev').addEventListener('click', () => show(at - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(at + 1));
    stage.addEventListener('click', (e) => {
      if (e.target === stage) return hide();
      if (e.target !== img) return;
      if (zoomed) return unzoom();
      const r = img.getBoundingClientRect();
      img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
      img.style.transform = 'scale(2.2)';
      zoomed = true;
      stage.classList.add('is-zoomed');
    });
    stage.addEventListener('mousemove', (e) => {
      if (!zoomed) return;
      const r = stage.getBoundingClientRect();
      img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
    });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') hide();
      else if (e.key === 'ArrowLeft') show(at - 1);
      else if (e.key === 'ArrowRight') show(at + 1);
      else if (e.key === 'Tab') {
        const f = [...lb.querySelectorAll('button')].filter((b) => b.offsetParent);
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    // 휴대폰: 좌우로 밀어서 넘기기 (빠르게 튕겨도 넘어가도록 속도도 함께 봄)
    let x0 = null, t0 = 0;
    stage.addEventListener('touchstart', (e) => { if (e.touches.length > 1 || zoomed) { x0 = null; return; } x0 = e.touches[0].clientX; t0 = Date.now(); }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      const v = Math.abs(dx) / Math.max(1, Date.now() - t0);
      if (Math.abs(dx) > 50 || (Math.abs(dx) > 12 && v > 0.11)) show(at + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }
}
