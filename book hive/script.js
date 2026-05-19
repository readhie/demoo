let tbrList = [];
let savedQuotes = [];
let currentMood = 'all';
let currentBook = null;

function starsHTML(r) {
  const full = Math.floor(r), half = r % 1 >= .5;
  let s = '★'.repeat(full) + (half ? '½' : '') + ' ' + r;
  return s;
}

function renderAll() {
  const container = document.getElementById('sectionsContainer');
  container.innerHTML = '';
  const search = document.getElementById('searchInput').value.toLowerCase().trim();
  let anyVisible = false;

  for (const [genre, bks] of Object.entries(books)) {
    const filtered = bks.filter(b => {
      const matchMood = currentMood === 'all' || b.mood === currentMood;
      const matchSearch = !search || b.title.toLowerCase().includes(search) || b.desc.toLowerCase().includes(search) || (b.vibe && b.vibe.toLowerCase().includes(search));
      return matchMood && matchSearch;
    });
    if (!filtered.length) continue;
    anyVisible = true;

    const sec = document.createElement('div');
    sec.className = 'section';
    sec.innerHTML = `<div class="section-header"><h2>${genre}</h2><span class="genre-tag">${filtered.length} books</span></div><div class="grid" id="grid-${genre.replace(/\W/g,'')}"></div>`;
    container.appendChild(sec);

    const grid = sec.querySelector('.grid');
    filtered.forEach(b => {
      const isAdded = tbrList.some(x => x.id === b.id);
      const card = document.createElement('div');
      card.className = 'card';
      card.onclick = () => openModal(b);
      card.innerHTML = `
        ${b.best ? '<span class="best-tag">🏆 Bestseller</span>' : ''}
        <img src="${b.img}" alt="${b.title}" onerror="this.src='https://via.placeholder.com/165x200/f5d9c8/c05e30?text=📚'">
        <div class="card-body">
          <h4>${b.title}</h4>
          <p>${b.desc}</p>
          <div class="card-footer">
            <span class="stars">${starsHTML(b.rating)}</span>
            <button class="add-btn ${isAdded?'added':''}" onclick="event.stopPropagation();addTBR(this,'${b.id}')">${isAdded?'✓ Added':'+ TBR'}</button>
          </div>
        </div>`;
      grid.appendChild(card);
    });
  }
  document.getElementById('noResults').style.display = anyVisible ? 'none' : 'block';
} 

function addTBR(btn, id) {
  const book = Object.values(books).flat().find(b => b.id === id);
  if (!book) return;
  if (tbrList.some(x => x.id === id)) {
    tbrList = tbrList.filter(x => x.id !== id);
    showToast(`"${book.title}" removed from TBR`);
  } else {
    tbrList.push(book);
    showToast(`"${book.title}" added to TBR! 📌`);
  }
  updateTBRPanel();
  renderAll();
  if (currentBook && currentBook.id === id) updateModalBtn();
}

function updateTBRPanel() {
  document.getElementById('tbrCount').textContent = tbrList.length;
  const el = document.getElementById('tbrList');
  if (!tbrList.length) { el.innerHTML = '<p class="tbr-empty">No books added yet! Start exploring ✨</p>'; return; }
  el.innerHTML = tbrList.map(b =>
    `<div class="tbr-item">${b.title}<span class="rm" onclick="addTBR(null,'${b.id}')">✕</span></div>`
  ).join('');
}

function openModal(b) {
  currentBook = b;
  document.getElementById('mImg').src = b.img;
  document.getElementById('mTitle').textContent = b.title;
  document.getElementById('mStars').textContent = '⭐ ' + b.rating + ' — ' + b.vibe;
  document.getElementById('mDesc').textContent = b.longDesc;
  const chips = document.getElementById('mChips');
  chips.innerHTML = b.tropes.map(t => `<span class="chip">${t}</span>`).join('');
  updateModalBtn();
  document.getElementById('overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function updateModalBtn() {
  const btn = document.getElementById('mAddBtn');
  const added = tbrList.some(x => x.id === currentBook.id);
  btn.textContent = added ? '✓ In TBR List' : 'Add to TBR';
  btn.className = 'modal-add-btn' + (added ? ' added' : '');
}

function modalAddTBR() {
  if (!currentBook) return;
  addTBR(null, currentBook.id);
}

function closeModal() {
  document.getElementById('overlay').classList.remove('open');
  document.body.style.overflow = '';
  currentBook = null;
}

function handleOverlayClick(e) {
  if (e.target === document.getElementById('overlay')) closeModal();
}

function saveQuote() {
  if (!currentBook || !currentBook.quote) return;
  if (savedQuotes.includes(currentBook.quote)) { showToast('Quote already saved!'); return; }
  savedQuotes.push(currentBook.quote);
  renderQuotes();
  showToast('Quote saved! 💬');
}

function renderQuotes() {
  const el = document.getElementById('quotesList');
  if (!savedQuotes.length) { el.innerHTML = '<p class="quotes-empty">Open a book popup and save a quote!</p>'; return; }
  el.innerHTML = savedQuotes.map((q,i) =>
    `<div class="quote-item">"${q}" <span class="rm-quote" onclick="removeQuote(${i})">✕</span></div>`
  ).join('');
}

function removeQuote(i) {
  savedQuotes.splice(i,1);
  renderQuotes();
}

function filterMood(mood, btn) {
  currentMood = mood;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderAll();
}

function toggleDark() {
  document.body.classList.toggle('dark');
  const btn = document.querySelector('.dark-btn');
  btn.textContent = document.body.classList.contains('dark') ? '☀️ Light' : '🌙 Dark';
}

function scrollToTBR() {
  document.getElementById('tbrPanel').scrollIntoView({behavior:'smooth'});
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

function setupBOTD() {
  const allBooks = Object.values(books).flat();
  const b = allBooks[Math.floor(Math.random() * allBooks.length)];
  window._botdBook = b;
  document.getElementById('botd').innerHTML = `
    <img src="${b.img}" alt="${b.title}" onerror="this.src='https://via.placeholder.com/72x100/f5d9c8/c05e30?text=📚'">
    <div class="botd-info">
      <div class="label">✨ Book of the Day</div>
      <h3>${b.title}</h3>
      <p>${b.vibe}</p>
      <div class="stars">⭐ ${b.rating}</div>
    </div>`;
}

function openBOTD() {
  if (window._botdBook) openModal(window._botdBook);
}

document.getElementById('searchInput').addEventListener('input', renderAll);

setupBOTD();
renderAll();