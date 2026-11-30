# Pokédex

Aplicação web responsiva e acessível que consome a [PokeAPI](https://pokeapi.co/).

## Funcionalidades
- Busca por nome (parcial) ou número, filtro por tipo e paginação ("Carregar mais")
- Detalhes do Pokémon em modal (`<dialog>`): altura, peso, habilidades e atributos
- Favoritos salvos no `localStorage`
- Indicador de carregamento, tratamento de erros com botão "Tentar novamente" e cache de requisições

## Tecnologias
HTML5 semântico · CSS3 (Grid + Flexbox, mobile-first) · JavaScript ES6+ (módulos, arrow functions, async/await, fetch)

## Como rodar localmente
Módulos ES exigem um servidor local: `python -m http.server 8000` e abra http://localhost:8000
