const byId = id => document.getElementById(id);
if (byId('nextPhoto')) {
  const track = document.querySelector('.track');
  function movePhoto(step) {
    const index = Math.round(track.scrollLeft / track.clientWidth);
    const next = (index + step + track.children.length) % track.children.length;
    track.scrollTo({left: next * track.clientWidth, behavior: 'smooth'});
  }
  byId('backPhoto').onclick = () => movePhoto(-1);
  byId('nextPhoto').onclick = () => movePhoto(1);
  const checks = [...document.querySelectorAll('.checklist input')];
  const key = 'tamAnVisit:' + location.pathname;
  let previous = [];
  try { previous = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
  function update() {
    const state = checks.map(input => input.checked);
    byId('progress').textContent = 'Đã kiểm tra ' + state.filter(Boolean).length + '/' + checks.length;
    try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
  }
  checks.forEach((input,i) => {
    input.checked = Boolean(previous[i]);
    input.onchange = update;
  });
  byId('clearChecks').onclick = () => {
    checks.forEach(input => input.checked = false);
    update();
  };
  update();
}
byId('draft').onsubmit = event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  byId('draftText').textContent = 'Bản nháp chưa gửi · Tôi là ' + data.get('name') + ', muốn được tư vấn về ' + document.title + '. Xin liên hệ qua ' + data.get('email') + '.';
};
let favorites = new Set();
try { favorites = new Set(JSON.parse(localStorage.getItem('tamAnSaved') || '[]')); } catch {}
function syncFavorites() {
  byId('total').textContent = favorites.size;
  document.querySelectorAll('[data-save]').forEach(button => {
    const on = favorites.has(button.dataset.save);
    button.setAttribute('aria-pressed', String(on));
    button.textContent = (on ? '♥' : '♡') + (button.classList.contains('heart') ? '' : on ? ' Đã lưu' : ' Lưu tin');
  });
}
syncFavorites();
document.querySelectorAll('[data-save]').forEach(button => {
  button.onclick = () => {
    const id = button.dataset.save;
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    try { localStorage.setItem('tamAnSaved', JSON.stringify([...favorites])); } catch {}
    syncFavorites();
    if (byId('cards')) render();
  };
});
byId('menu').onclick = () => byId('menu').setAttribute('aria-expanded', byId('nav').classList.toggle('open'));
const share = document.querySelector('.share');
if (share) share.onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    byId('status').textContent = 'Đã sao chép liên kết.';
  } catch { byId('status').textContent = location.href; }
};
const list = byId('cards');
const cards = [...document.querySelectorAll('#cards .card')];
let mode = new URLSearchParams(location.search).get('mode') || 'sale';
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
function render() {
  const city = byId('city').value;
  const kind = byId('kind').value;
  const query = plain(byId('q').value.trim());
  const sort = byId('sort').value;
  const visible = cards.filter(card => {
    const data = card.dataset;
    return (mode === 'saved' ? favorites.has(data.id) : data.mode === mode)
      && (!city || data.city === city) && (!kind || data.type === kind)
      && plain(card.textContent + ' ' + data.type).includes(query);
  });
  if (sort) visible.sort((a,b) => a.dataset.mode.localeCompare(b.dataset.mode) ||
      (a.dataset.price-b.dataset.price)*(sort === 'asc' ? 1 : -1));
  list.replaceChildren(...visible);
  byId('heading').textContent = mode === 'saved' ? 'Tin đã lưu' : mode === 'rent' ? 'Nhà đất cho thuê' : 'Nhà đất nổi bật';
  byId('count').textContent = visible.length ? visible.length + ' tin minh họa' : mode === 'saved' && !favorites.size ? 'Bấm ♡ trên tin để lưu vào đây.' : 'Chưa có tin phù hợp.';
  document.querySelectorAll('.modes button').forEach(b => b.classList.toggle('on',b.dataset.mode === mode));
}
if (list) {
  const slides = [[3,'Phòng khách nhìn ra thành phố'],[1,'Hiên nhà hiện đại'],[20,'Biệt thự bên hồ bơi']];
  let current = 0;
  function slide(step) {
    current = (current + step + slides.length) % slides.length;
    byId('cover').src = 'img' + slides[current][0] + '.jpg';
    byId('cover').alt = slides[current][1];
  }
  byId('prev').onclick = () => slide(-1);
  byId('next').onclick = () => slide(1);
  document.querySelectorAll('.modes button').forEach(button => button.onclick = () => {
    mode = button.dataset.mode;
    history.replaceState(null,'','?mode='+mode);
    render();
  });
  byId('search').onsubmit = e => { e.preventDefault(); render(); byId('list').scrollIntoView(); };
  byId('sort').onchange = render;
  byId('reset').onclick = () => {
    byId('search').reset();
    byId('sort').value = '';
    if (mode === 'saved') { mode = 'sale'; history.replaceState(null,'','./#list'); }
    render();
  };
  render();
}
