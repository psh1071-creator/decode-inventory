/* DECODE: 상품상세에서 재고표 기준 1개 남은 사이즈에 "— LAST 1" 표시 (2026-12-17)
   데이터: GitHub Pages last1.json (inventory_dashboard/build.py가 재고표 바뀔 때마다 갱신)
   카페24 스킨 head.html 또는 layout 하단에 <script src=".../last1.js"></script>로 넣음 */
(function () {
  var URL = 'https://psh1071-creator.github.io/decode-inventory/last1.json';
  var LABEL = ' — LAST 1';
  function productNo() {
    var s = document.querySelector('select[option_product_no]');
    if (s) return s.getAttribute('option_product_no');
    if (window.iProductNo) return String(window.iProductNo);
    var m = location.search.match(/product_no=(\d+)/) || location.pathname.match(/\/(\d+)\/category\//);
    return m ? m[1] : null;
  }
  function sizeOf(text) { return text.replace(/\[.*?\]/g, '').replace(/\(.*?\)/g, '').trim().toUpperCase(); }
  function apply(sizes) {
    var hit = false;
    document.querySelectorAll('select[option_product_no] option').forEach(function (o) {
      var v = o.value;
      if (!v || v.charAt(0) === '*' || o.disabled) return;
      if (o.textContent.indexOf('LAST 1') >= 0 || o.textContent.indexOf('품절') >= 0) return;
      if (sizes.indexOf(sizeOf(o.textContent)) >= 0) { o.textContent = o.textContent.replace(/\s+$/, '') + LABEL; hit = true; }
    });
    if (sizes.indexOf('*') >= 0 && !document.querySelector('.dhm-last1')) {
      var h = document.querySelector('.headingArea h2, .headingArea h1, .infoArea h2, .infoArea h1');
      if (h) {
        var b = document.createElement('span');
        b.className = 'dhm-last1';
        b.textContent = 'LAST 1';
        b.style.cssText = 'display:inline-block;margin-left:8px;padding:2px 6px;font-size:11px;font-weight:600;letter-spacing:.05em;border:1px solid currentColor;vertical-align:middle;';
        h.appendChild(b); hit = true;
      }
    }
    return hit;
  }
  function run() {
    if (location.pathname.indexOf('/product/') < 0) return;
    var no = productNo();
    if (!no) return;
    fetch(URL + '?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var sizes = (d.items || {})[no];
        if (!sizes || !sizes.length) return;
        apply(sizes);
        // 옵션 고른 뒤 아래 '선택한 상품' 줄에는 LAST 1 문구가 따라오지 않게 지움 (드롭다운에만 표시)
        var strip = function () {
          document.querySelectorAll('#totalProducts .product span, .totalProducts .product span, p.product span').forEach(function (e) {
            if (e.textContent.indexOf(LABEL) >= 0) e.textContent = e.textContent.replace(LABEL, '');
          });
        };
        new MutationObserver(strip).observe(document.body, { childList: true, subtree: true });
        // 옵션이 늦게 그려지는 스킨 대비 몇 번 더 시도
        var n = 0, t = setInterval(function () { apply(sizes); if (++n > 10) clearInterval(t); }, 500);
      })
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
/* 2026-12-21: 실측 가이드 그림이 들어간 Size & Fit 칸은 높이 제한(22vh 스크롤) 해제 */
(function () {
  var st = document.createElement('style');
  st.textContent = '#accordion .accordion-content.dhm-sizeguide{max-height:none !important;overflow-y:visible !important;}';
  (document.head || document.documentElement).appendChild(st);
  function mark() {
    var imgs = document.querySelectorAll('#accordion img[src*="size_guide_"]');
    for (var i = 0; i < imgs.length; i++) {
      var c = imgs[i].closest('.accordion-content');
      if (c) c.classList.add('dhm-sizeguide');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mark); else mark();
})();
