import { getAllEntries, getEntriesByType, getPokemon, getTypeNames } from './api.js';
import { TYPES, clearError, createCard, openDetail, setFavButton, setLoading, setStatus, showError } from './ui.js';

const PAGE_SIZE = 12;
const $ = (sel) => document.querySelector(sel);
const els = {
  form: $('#filters'), search: $('#search'), type: $('#type'), favToggle: $('#fav-toggle'),
  grid: $('#grid'), more: $('#more'), detail: $('#detail'),
};

const loadFavs = () => {
  try { return new Set(JSON.parse(localStorage.getItem('favs') ?? '[]')); } catch { return new Set(); }
};
const state = { source: [], filtered: [], shown: 0, onlyFav: false, favs: loadFavs(), token: 0 };
const saveFavs = () => { try { localStorage.setItem('favs', JSON.stringify([...state.favs])); } catch { /* ignora */ } };

const debounce = (fn, ms = 250) => {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
};

// Carrega a próxima "página" de cards da lista já filtrada.
const loadMore = async () => {
  const token = state.token;
  const slice = state.filtered.slice(state.shown, state.shown + PAGE_SIZE);
  if (!slice.length) {
    els.more.hidden = true;
    setStatus(state.onlyFav ? 'Você ainda não favoritou nenhum Pokémon aqui.' : 'Nenhum Pokémon encontrado. Tente outro nome ou tipo.');
    return;
  }
  setLoading(true);
  try {
    const data = await Promise.all(slice.map((e) => getPokemon(e.id)));
    if (token !== state.token) return; // filtro mudou durante a requisição
    state.shown += data.length;
    els.grid.append(...data.map((p) => createCard(p, state.favs.has(p.id))));
    els.more.hidden = state.shown >= state.filtered.length;
    setStatus(`Mostrando ${state.shown} de ${state.filtered.length} Pokémon.`);
  } catch (err) {
    if (token === state.token) showError(err.message, loadMore);
  } finally {
    if (token === state.token) setLoading(false);
  }
};

const applyFilters = () => {
  const q = els.search.value.trim().toLowerCase();
  state.token += 1;
  state.filtered = state.source.filter((e) =>
    (!q || e.name.includes(q) || String(e.id) === q) && (!state.onlyFav || state.favs.has(e.id)));
  state.shown = 0;
  els.grid.replaceChildren();
  clearError();
  setLoading(false);
  loadMore();
};

const loadSource = async () => {
  const token = ++state.token;
  els.grid.replaceChildren();
  els.more.hidden = true;
  clearError();
  setStatus('');
  setLoading(true);
  try {
    state.source = els.type.value ? await getEntriesByType(els.type.value) : await getAllEntries();
    if (token !== state.token) return;
    applyFilters();
  } catch (err) {
    if (token === state.token) { setLoading(false); showError(err.message, loadSource); }
  }
};

const fillTypes = async () => {
  try {
    const names = (await getTypeNames()).filter((n) => TYPES[n]);
    els.type.append(...names.map((n) => new Option(TYPES[n][0], n)));
  } catch { /* o filtro de tipo fica apenas com "Todos" */ }
};

// ----- Eventos -----
els.form.addEventListener('submit', (e) => e.preventDefault());
els.search.addEventListener('input', debounce(applyFilters));
els.type.addEventListener('change', loadSource);
els.more.addEventListener('click', loadMore);

els.favToggle.addEventListener('click', () => {
  state.onlyFav = !state.onlyFav;
  els.favToggle.setAttribute('aria-pressed', String(state.onlyFav));
  applyFilters();
});

els.grid.addEventListener('click', async (e) => {
  const favBtn = e.target.closest('[data-fav]');
  if (favBtn) {
    const id = Number(favBtn.dataset.fav);
    state.favs.has(id) ? state.favs.delete(id) : state.favs.add(id);
    saveFavs();
    setFavButton(favBtn, state.favs.has(id));
    if (state.onlyFav && !state.favs.has(id)) applyFilters();
    return;
  }
  const openBtn = e.target.closest('[data-id]');
  if (openBtn) {
    try { openDetail(await getPokemon(openBtn.dataset.id)); }
    catch (err) { showError(err.message, () => openBtn.click()); }
  }
});

els.detail.addEventListener('click', (e) => {
  if (e.target === els.detail || e.target.closest('[data-close]')) els.detail.close();
});

fillTypes();
loadSource();
