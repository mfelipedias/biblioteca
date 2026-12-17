# Biblioteca escolar

Sistema simples de empréstimo de livros para uma escola, feito em aula.
Controla empréstimos, devoluções, atrasos e multa, seguindo as regras de [docs/requisitos.md](docs/requisitos.md):

- todo empréstimo dura 7 dias;
- cada leitor pode ter até 3 livros ao mesmo tempo;
- sem exemplar disponível, não há empréstimo;
- quem tem livro atrasado não pega outro;
- multa de R$ 1,00 por dia de atraso.

Feito em JavaScript puro com [Vite](https://vite.dev/). Os dados ficam no `localStorage` do navegador.

## Como rodar

Precisa do [Node.js](https://nodejs.org/) instalado.

```bash
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente http://localhost:5173).

## Como testar

Testes das regras (Vitest):

```bash
npm test
```

Testes de tela (Playwright). Na primeira vez, instale o navegador:

```bash
npx playwright install chromium
npm run test:e2e
```

> No Windows, abra o terminal na pasta com a letra do drive maiúscula (`C:\...`).
> Com `c:\...` minúsculo, o Vitest falha com o erro `Cannot read properties of undefined (reading 'config')`.

## Onde está cada coisa

| Pasta / arquivo | O que tem |
|---|---|
| `docs/` | Regras do negócio e modelo de dados |
| `src/regras.js` | As regras, em funções puras |
| `src/main.js`, `index.html`, `src/estilo.css` | A tela |
| `src/dados.js` | Livros e leitores iniciais |
| `tests/` | Testes das regras |
| `e2e/` | Testes de tela |
