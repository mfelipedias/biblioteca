# Biblioteca escolar

Projeto usado em aula: mantenha tudo pequeno e fácil de ler.

## Regras do negócio

- As regras estão em [docs/requisitos.md](docs/requisitos.md) e o modelo em [docs/modelo.md](docs/modelo.md).
- Não invente regra. Se faltar ou houver contradição, pergunte.

## Código

- JavaScript puro com módulos ES (`import`/`export`). Sem framework de tela, sem banco de dados, sem servidor próprio.
- `src/regras.js` só tem funções puras: sem tela, sem `localStorage` e sem ler a data do sistema. O dia de hoje chega como parâmetro.
- Datas são textos no formato `AAAA-MM-DD` (ex.: `2027-03-08`).
- Não instale dependência nova sem perguntar.

## Idioma

- Textos, testes e mensagens de commit em português.

## Antes de dizer que terminou

- Rode `npm test` e confira que passou.
