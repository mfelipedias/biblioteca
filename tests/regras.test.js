import { describe, it, expect } from 'vitest';
import { emprestar, devolver, disponiveis, calcularMulta } from '../src/regras.js';

// ---------- Dados de apoio ----------

function criarEstado(emprestimos = []) {
  return {
    livros: [
      { id: 1, titulo: 'Dom Casmurro', quantidadeExemplares: 2 },
      { id: 2, titulo: 'O Cortiço', quantidadeExemplares: 1 },
      { id: 3, titulo: 'Iracema', quantidadeExemplares: 5 },
      { id: 4, titulo: 'Memórias Póstumas de Brás Cubas', quantidadeExemplares: 5 },
    ],
    leitores: [
      { id: 1, nome: 'Ana' },
      { id: 2, nome: 'Bruno' },
    ],
    emprestimos,
  };
}

// Empréstimo ainda não devolvido.
function emAberto(id, livroId, leitorId, emprestadoEm, previsto) {
  return { id, livroId, leitorId, emprestadoEm, previsto, devolvidoEm: null, multa: null };
}

// Acha o empréstimo que apareceu no estado novo.
function novoEmprestimo(antes, depois) {
  const idsAntigos = new Set(antes.emprestimos.map((e) => e.id));
  return depois.emprestimos.find((e) => !idsAntigos.has(e.id));
}

function livrosComLeitor(estado, leitorId) {
  return estado.emprestimos.filter((e) => e.leitorId === leitorId && e.devolvidoEm === null).length;
}

// ---------- R1 ----------

describe('R1: todo empréstimo dura 7 dias', () => {
  it('R1: empréstimo em 2027-03-01 vence em 2027-03-08, sem alterar o estado recebido', () => {
    const estado = criarEstado();
    const depois = emprestar(estado, { livroId: 1, leitorId: 1, hoje: '2027-03-01' });
    const novo = novoEmprestimo(estado, depois);

    expect(novo).toMatchObject({
      livroId: 1,
      leitorId: 1,
      emprestadoEm: '2027-03-01',
      previsto: '2027-03-08',
      devolvidoEm: null,
    });
    expect(estado.emprestimos).toHaveLength(0);
  });

  it('R1: virada de mês, empréstimo em 2027-03-26 vence em 2027-04-02', () => {
    const estado = criarEstado();
    const depois = emprestar(estado, { livroId: 1, leitorId: 1, hoje: '2027-03-26' });

    expect(novoEmprestimo(estado, depois).previsto).toBe('2027-04-02');
  });

  it('R1: virada de fevereiro, empréstimo em 2027-02-25 vence em 2027-03-04', () => {
    const estado = criarEstado();
    const depois = emprestar(estado, { livroId: 1, leitorId: 1, hoje: '2027-02-25' });

    expect(novoEmprestimo(estado, depois).previsto).toBe('2027-03-04');
  });

  it('R1: virada de ano, empréstimo em 2027-12-28 vence em 2028-01-04', () => {
    const estado = criarEstado();
    const depois = emprestar(estado, { livroId: 1, leitorId: 1, hoje: '2027-12-28' });

    expect(novoEmprestimo(estado, depois).previsto).toBe('2028-01-04');
  });
});

// ---------- R2 ----------

describe('R2: cada leitor pode ter até 3 livros ao mesmo tempo', () => {
  it('R2: aceita o terceiro livro e recusa o quarto', () => {
    const estado = criarEstado([
      emAberto(1, 3, 1, '2027-03-01', '2027-03-08'),
      emAberto(2, 4, 1, '2027-03-01', '2027-03-08'),
    ]);

    const comTres = emprestar(estado, { livroId: 1, leitorId: 1, hoje: '2027-03-02' });
    expect(livrosComLeitor(comTres, 1)).toBe(3);

    expect(() => emprestar(comTres, { livroId: 2, leitorId: 1, hoje: '2027-03-02' }))
      .toThrow('limite de 3 livros atingido');
  });

  it('R2: com 3 livros, devolve um e consegue pegar outro', () => {
    const estado = criarEstado([
      emAberto(1, 3, 1, '2027-03-01', '2027-03-08'),
      emAberto(2, 4, 1, '2027-03-01', '2027-03-08'),
      emAberto(3, 1, 1, '2027-03-01', '2027-03-08'),
    ]);

    const depoisDevolver = devolver(estado, { emprestimoId: 1, hoje: '2027-03-03' });
    const depoisEmprestar = emprestar(depoisDevolver, { livroId: 2, leitorId: 1, hoje: '2027-03-03' });

    expect(livrosComLeitor(depoisEmprestar, 1)).toBe(3);
  });

  it('R2: o limite é por leitor, os livros de outro leitor não contam', () => {
    const estado = criarEstado([
      emAberto(1, 3, 2, '2027-03-01', '2027-03-08'),
      emAberto(2, 4, 2, '2027-03-01', '2027-03-08'),
      emAberto(3, 1, 2, '2027-03-01', '2027-03-08'),
    ]);

    const depois = emprestar(estado, { livroId: 2, leitorId: 1, hoje: '2027-03-02' });

    expect(livrosComLeitor(depois, 1)).toBe(1);
  });
});

// ---------- R3 ----------

describe('R3: sem exemplar disponível, não há empréstimo', () => {
  it('R3: disponiveis conta os exemplares menos os empréstimos em aberto', () => {
    const estado = criarEstado([emAberto(1, 1, 2, '2027-03-01', '2027-03-08')]);

    expect(disponiveis(estado, 1)).toBe(1);
    expect(disponiveis(estado, 2)).toBe(1);
  });

  it('R3: com 2 exemplares e 1 emprestado, empresta o último e não sobra nenhum', () => {
    const estado = criarEstado([emAberto(1, 1, 2, '2027-03-01', '2027-03-08')]);

    const depois = emprestar(estado, { livroId: 1, leitorId: 1, hoje: '2027-03-02' });

    expect(disponiveis(depois, 1)).toBe(0);
  });

  it('R3: com todos os exemplares emprestados, recusa o empréstimo', () => {
    const estado = criarEstado([emAberto(1, 2, 2, '2027-03-01', '2027-03-08')]);

    expect(() => emprestar(estado, { livroId: 2, leitorId: 1, hoje: '2027-03-02' }))
      .toThrow('nenhum exemplar disponível');
  });

  it('R3: quando um exemplar é devolvido, volta a ficar disponível', () => {
    const estado = criarEstado([emAberto(1, 2, 2, '2027-03-01', '2027-03-08')]);

    const depoisDevolver = devolver(estado, { emprestimoId: 1, hoje: '2027-03-03' });
    expect(disponiveis(depoisDevolver, 2)).toBe(1);

    const depoisEmprestar = emprestar(depoisDevolver, { livroId: 2, leitorId: 1, hoje: '2027-03-03' });
    expect(disponiveis(depoisEmprestar, 2)).toBe(0);
  });
});

// ---------- R4 ----------

describe('R4: quem tem livro atrasado não pega outro', () => {
  const comLivroVencendoDia8 = () => criarEstado([emAberto(1, 3, 1, '2027-03-01', '2027-03-08')]);

  it('R4: no dia do vencimento (2027-03-08) ainda não está atrasado e pode pegar outro', () => {
    const estado = comLivroVencendoDia8();

    const depois = emprestar(estado, { livroId: 1, leitorId: 1, hoje: '2027-03-08' });

    expect(livrosComLeitor(depois, 1)).toBe(2);
  });

  it('R4: no dia seguinte ao vencimento (2027-03-09) está atrasado e não pode pegar outro', () => {
    const estado = comLivroVencendoDia8();

    expect(() => emprestar(estado, { livroId: 1, leitorId: 1, hoje: '2027-03-09' }))
      .toThrow('leitor com livro atrasado');
  });

  it('R4: depois de devolver o livro atrasado, pode pegar outro', () => {
    const estado = comLivroVencendoDia8();

    const depoisDevolver = devolver(estado, { emprestimoId: 1, hoje: '2027-03-10' });
    const depoisEmprestar = emprestar(depoisDevolver, { livroId: 1, leitorId: 1, hoje: '2027-03-10' });

    expect(livrosComLeitor(depoisEmprestar, 1)).toBe(1);
  });

  it('R4: o atraso de outro leitor não bloqueia', () => {
    const estado = criarEstado([emAberto(1, 3, 2, '2027-03-01', '2027-03-08')]);

    const depois = emprestar(estado, { livroId: 1, leitorId: 1, hoje: '2027-03-09' });

    expect(livrosComLeitor(depois, 1)).toBe(1);
  });
});

// ---------- R5 ----------

describe('R5: multa de R$ 1,00 por dia de atraso', () => {
  it('R5: calcularMulta é 0 antes e no dia do vencimento', () => {
    expect(calcularMulta('2027-03-08', '2027-03-05')).toBe(0);
    expect(calcularMulta('2027-03-08', '2027-03-08')).toBe(0);
  });

  it('R5: calcularMulta é 1 no dia seguinte e 4 quatro dias depois', () => {
    expect(calcularMulta('2027-03-08', '2027-03-09')).toBe(1);
    expect(calcularMulta('2027-03-08', '2027-03-12')).toBe(4);
  });

  it('R5: calcularMulta conta certo na virada de mês (2027-02-26 a 2027-03-02 são 4 dias)', () => {
    expect(calcularMulta('2027-02-26', '2027-03-02')).toBe(4);
    expect(calcularMulta('2027-03-31', '2027-04-01')).toBe(1);
  });

  it('R5: devolver no dia do vencimento preenche devolvidoEm e multa 0', () => {
    const estado = criarEstado([emAberto(1, 3, 1, '2027-03-01', '2027-03-08')]);

    const depois = devolver(estado, { emprestimoId: 1, hoje: '2027-03-08' });

    expect(depois.emprestimos.find((e) => e.id === 1)).toMatchObject({
      devolvidoEm: '2027-03-08',
      multa: 0,
    });
    expect(estado.emprestimos[0].devolvidoEm).toBeNull();
  });

  it('R5: devolver no dia seguinte ao vencimento gera multa 1', () => {
    const estado = criarEstado([emAberto(1, 3, 1, '2027-03-01', '2027-03-08')]);

    const depois = devolver(estado, { emprestimoId: 1, hoje: '2027-03-09' });

    expect(depois.emprestimos.find((e) => e.id === 1)).toMatchObject({
      devolvidoEm: '2027-03-09',
      multa: 1,
    });
  });

  it('R5: recusa devolver duas vezes o mesmo empréstimo', () => {
    const estado = criarEstado([emAberto(1, 3, 1, '2027-03-01', '2027-03-08')]);
    const depois = devolver(estado, { emprestimoId: 1, hoje: '2027-03-12' });

    expect(() => devolver(depois, { emprestimoId: 1, hoje: '2027-03-20' }))
      .toThrow('empréstimo já devolvido');
  });
});
