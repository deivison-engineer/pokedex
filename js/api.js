// Camada de acesso à PokeAPI (https://pokeapi.co). Inclui cache em memória.
const BASE = 'https://pokeapi.co/api/v2';
const cache = new Map();

const request = async (path) => {
  if (cache.has(path)) return cache.get(path);

  let res;
  try {
    res = await fetch(`${BASE}${path}`);
  } catch {
    throw new Error('Não foi possível conectar à API. Verifique sua internet.');
  }
  if (!res.ok) {
    throw new Error(res.status === 404 ? 'Pokémon não encontrado.' : `A API respondeu com erro ${res.status}.`);
  }
  const data = await res.json();
  cache.set(path, data);
  return data;
};

const idFromUrl = (url) => Number(url.split('/').filter(Boolean).pop());
const toEntries = (list) => list.map(({ name, url }) => ({ name, id: idFromUrl(url) }));

export const getPokemon = (idOrName) => request(`/pokemon/${idOrName}`);

// Lista leve (nome + id) de todos os Pokémon; detalhes são buscados sob demanda.
export const getAllEntries = async () => {
  const { results } = await request('/pokemon?limit=1025');
  return toEntries(results).filter((e) => e.id <= 1025);
};

export const getTypeNames = async () => (await request('/type')).results.map((t) => t.name);

export const getEntriesByType = async (type) => {
  const { pokemon } = await request(`/type/${type}`);
  return toEntries(pokemon.map((p) => p.pokemon))
    .filter((e) => e.id <= 1025)
    .sort((a, b) => a.id - b.id);
};
