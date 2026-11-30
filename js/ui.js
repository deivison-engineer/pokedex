// Funções de renderização e manipulação do DOM.
export const TYPES = {
  normal: ['Normal', '#d3d3c4'], fire: ['Fogo', '#ffb38a'], water: ['Água', '#9cc9ff'],
  electric: ['Elétrico', '#ffe270'], grass: ['Planta', '#a8e0a0'], ice: ['Gelo', '#b8ecf0'],
  fighting: ['Lutador', '#f0a0a0'], poison: ['Veneno', '#d8a8e8'], ground: ['Terra', '#e8d098'],
  flying: ['Voador', '#c4c8f8'], psychic: ['Psíquico', '#ffa8c8'], bug: ['Inseto', '#d0e07a'],
  rock: ['Pedra', '#d8c888'], ghost: ['Fantasma', '#c0a8d8'], dragon: ['Dragão', '#b8a0ff'],
  dark: ['Sombrio', '#b8a898'], steel: ['Aço', '#c8d0d8'], fairy: ['Fada', '#f8c0e0'],
};
const STATS = {
  hp: 'PS', attack: 'Ataque', defense: 'Defesa',
  'special-attack': 'Atq. especial', 'special-defense': 'Def. especial', speed: 'Velocidade',
};

const $ = (sel) => document.querySelector(sel);
const fmtName = (n) => n.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const art = (p) => p.sprites.other?.['official-artwork']?.front_default || p.sprites.front_default || '';

const chips = (p) => `<div class="types">${p.types.map(({ type }) => {
  const [label, color] = TYPES[type.name] ?? [type.name, '#ddd'];
  return `<span class="chip" style="--c:${color}">${label}</span>`;
}).join('')}</div>`;

export const createCard = (p, isFav) => {
  const li = document.createElement('li');
  li.className = 'card';
  li.innerHTML = `
    <button class="card__open" type="button" data-id="${p.id}">
      <img src="${art(p)}" alt="Ilustração do Pokémon ${fmtName(p.name)}" loading="lazy" width="130" height="130">
      <span class="card__num">#${String(p.id).padStart(4, '0')}</span>
      <h2>${fmtName(p.name)}</h2>
      ${chips(p)}
    </button>
    <button class="card__fav" type="button" data-fav="${p.id}" aria-pressed="${isFav}"
      aria-label="Favoritar ${fmtName(p.name)}">${isFav ? '♥' : '♡'}</button>`;
  return li;
};

export const setFavButton = (btn, isFav) => {
  btn.setAttribute('aria-pressed', String(isFav));
  btn.textContent = isFav ? '♥' : '♡';
};

export const setLoading = (on) => {
  $('#loader').hidden = !on;
  $('#grid').setAttribute('aria-busy', String(on));
  $('#more').disabled = on;
};

export const setStatus = (msg) => { $('#status').textContent = msg; };

export const showError = (msg, onRetry) => {
  const box = $('#error');
  box.innerHTML = `<span></span><button class="btn" type="button">Tentar novamente</button>`;
  box.firstElementChild.textContent = msg;
  box.lastElementChild.addEventListener('click', () => { clearError(); onRetry(); });
  box.hidden = false;
};
export const clearError = () => { $('#error').hidden = true; };

export const openDetail = (p) => {
  const dlg = $('#detail');
  const stats = p.stats.map((s) => `
    <li class="stat"><span>${STATS[s.stat.name] ?? s.stat.name}</span><strong>${s.base_stat}</strong>
    <div class="bar" aria-hidden="true"><span style="width:${Math.min(100, (s.base_stat / 160) * 100)}%"></span></div></li>`).join('');
  dlg.innerHTML = `
    <div class="detail__body">
      <div class="detail__head">
        <img src="${art(p)}" alt="Ilustração do Pokémon ${fmtName(p.name)}">
        <div><h2 id="detail-title">${fmtName(p.name)} <small>#${p.id}</small></h2>${chips(p)}</div>
      </div>
      <dl>
        <dt>Altura</dt><dd>${(p.height / 10).toFixed(1)} m</dd>
        <dt>Peso</dt><dd>${(p.weight / 10).toFixed(1)} kg</dd>
        <dt>Habilidades</dt><dd>${p.abilities.map((a) => fmtName(a.ability.name)).join(', ')}</dd>
      </dl>
      <ul class="stats" aria-label="Atributos base">${stats}</ul>
      <button class="btn" type="button" data-close>Fechar</button>
    </div>`;
  dlg.showModal();
};
