// Regras do negócio: veja docs/requisitos.md.
// Funções puras: não alteram o estado recebido e não leem a data do sistema.

export const PRAZO_DIAS = 7; // R1
export const LIMITE_LIVROS = 3; // R2
export const MULTA_POR_DIA = 1; // R5 (em reais)

const UM_DIA_MS = 24 * 60 * 60 * 1000;

// Datas são textos AAAA-MM-DD. Usamos UTC para o fuso horário não mudar o dia.
function somarDias(data, dias) {
  const d = new Date(`${data}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

function diasEntre(inicio, fim) {
  return Math.round((Date.parse(`${fim}T00:00:00Z`) - Date.parse(`${inicio}T00:00:00Z`)) / UM_DIA_MS);
}

function emAberto(emprestimo) {
  return emprestimo.devolvidoEm === null;
}

export function calcularMulta(previsto, hoje) {
  return Math.max(0, diasEntre(previsto, hoje)) * MULTA_POR_DIA;
}

export function disponiveis(estado, livroId) {
  const livro = estado.livros.find((l) => l.id === livroId);
  const emprestados = estado.emprestimos.filter((e) => e.livroId === livroId && emAberto(e)).length;
  return livro.quantidadeExemplares - emprestados;
}

export function emprestar(estado, { livroId, leitorId, hoje }) {
  const doLeitor = estado.emprestimos.filter((e) => e.leitorId === leitorId && emAberto(e));

  if (doLeitor.some((e) => hoje > e.previsto)) {
    throw new Error('leitor com livro atrasado');
  }
  if (doLeitor.length >= LIMITE_LIVROS) {
    throw new Error(`limite de ${LIMITE_LIVROS} livros atingido`);
  }
  if (disponiveis(estado, livroId) <= 0) {
    throw new Error('nenhum exemplar disponível');
  }

  const novo = {
    id: Math.max(0, ...estado.emprestimos.map((e) => e.id)) + 1,
    livroId,
    leitorId,
    emprestadoEm: hoje,
    previsto: somarDias(hoje, PRAZO_DIAS),
    devolvidoEm: null,
    multa: null,
  };

  return { ...estado, emprestimos: [...estado.emprestimos, novo] };
}

export function devolver(estado, { emprestimoId, hoje }) {
  const emprestimo = estado.emprestimos.find((e) => e.id === emprestimoId);

  if (!emAberto(emprestimo)) {
    throw new Error('empréstimo já devolvido');
  }

  const devolvido = { ...emprestimo, devolvidoEm: hoje, multa: calcularMulta(emprestimo.previsto, hoje) };

  return {
    ...estado,
    emprestimos: estado.emprestimos.map((e) => (e.id === emprestimoId ? devolvido : e)),
  };
}
