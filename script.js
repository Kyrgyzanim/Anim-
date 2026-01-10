// Простой клиентский рендер, поиск, фильтр по жанру и избранное (localStorage)
const DATA_URL = 'data/anime.json';

let allData = [];
let showingFav = false;

const catalog = document.getElementById('catalog');
const searchInput = document.getElementById('search');
const genreFilter = document.getElementById('genreFilter');
const showFavBtn = document.getElementById('showFav');
const stats = document.getElementById('stats');
const empty = document.getElementById('empty');
const cardTpl = document.getElementById('cardTpl');

function loadData() {
  fetch(DATA_URL)
    .then(r => r.json())
    .then(data => {
      allData = data;
      populateGenres();
      render();
    })
    .catch(err => {
      console.error(err);
      stats.textContent = 'Ошибка загрузки данных.';
    });
}

function populateGenres() {
  const s = new Set();
  allData.forEach(a => a.genres.forEach(g => s.add(g)));
  Array.from(s).sort().forEach(g => {
    const o = document.createElement('option');
    o.value = g;
    o.textContent = g;
    genreFilter.appendChild(o);
  });
}

function getFavIds() {
  try {
    return JSON.parse(localStorage.getItem('anim_fav') || '[]');
  } catch {
    return [];
  }
}

function toggleFav(id) {
  const fav = new Set(getFavIds());
  if (fav.has(id)) fav.delete(id); else fav.add(id);
  localStorage.setItem('anim_fav', JSON.stringify(Array.from(fav)));
  render();
}

function render() {
  const q = searchInput.value.trim().toLowerCase();
  const genre = genreFilter.value;
  const favIds = new Set(getFavIds());

  let list = allData.filter(a => {
    if (showingFav && !favIds.has(a.id)) return false;
    if (genre && !a.genres.includes(genre)) return false;
    if (q && !(a.title.toLowerCase().includes(q) || (a.orig_title || '').toLowerCase().includes(q))) return false;
    return true;
  });

  catalog.innerHTML = '';
  if (!list.length) {
    empty.classList.remove('hidden');
  } else {
    empty.classList.add('hidden');
  }

  list.forEach(a => {
    const node = cardTpl.content.cloneNode(true);
    const img = node.querySelector('img');
    const h3 = node.querySelector('h3');
    const p = node.querySelector('p');
    const meta = node.querySelector('div > div.text-xs');
    const favBtn = node.querySelector('.favBtn');
    const openBtn = node.querySelector('.openBtn');

    img.src = a.poster;
    img.alt = a.title;
    h3.textContent = a.title;
    p.textContent = a.description;
    meta.textContent = `${a.year} • ${a.genres.join(', ')} • ⭐ ${a.rating}`;

    favBtn.textContent = favIds.has(a.id) ? '❤ В избранном' : '❤';
    favBtn.addEventListener('click', () => toggleFav(a.id));
    openBtn.addEventListener('click', () => alert(`${a.title} (${a.year})\n\n${a.description}`));

    catalog.appendChild(node);
  });

  stats.textContent = `Показано: ${list.length} / Всего: ${allData.length}`;
}

searchInput.addEventListener('input', render);
genreFilter.addEventListener('change', render);
showFavBtn.addEventListener('click', () => {
  showingFav = !showingFav;
  showFavBtn.textContent = showingFav ? 'Показать все' : 'Избранное';
  render();
});

// Инициализация
loadData();
