// Tela: só mostra o estado e chama as regras de src/regras.js.
import { emprestar, devolver, disponiveis, calcularMulta } from './regras.js';
import { estadoInicial } from './dados.js';
import { countBy } from 'lodash';

const CHAVE = 'biblioteca-estado';

const campoLeitor = document.querySelector('#campo-leitor');
const campoLivro = document.querySelector('#campo-livro');
const form = document.querySelector('#form-emprestimo');
const mensagem = document.querySelector('#mensagem');
const listaAcervo = document.querySelector('#lista-acervo');
const listaEmprestimos = document.querySelector('#lista-emprestimos');
const textoHoje = document.querySelector('#hoje');
const listaMaisEmprestados = document.querySelector('#lista-mais-emprestados');

let estado = carregar();

// ---------- Guardar e carregar ----------

function carregar() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE)) ?? estadoInicial;
  } catch {
    return estadoInicial;
  }
}

function salvar() {
  localStorage.setItem(CHAVE, JSON.stringify(estado));
}

// ---------- Datas e valores ----------

// Dia de hoje no fuso local, no formato AAAA-MM-DD.
function hoje() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

// 2027-03-08 -> 08/03/2027
function formatarData(data) {
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

// 3 -> R$ 3,00
function formatarReais(valor) {
  return `R$ ${valor.toFixed(2).replace('.', ',')}`;
}

// tipo: 'sucesso' ou 'erro' (muda só a cor da mensagem)
function avisar(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.dataset.tipo = tipo;
}

// ---------- Desenhar a tela ----------

function preencherCampos() {
  for (const leitor of estado.leitores) {
    campoLeitor.append(new Option(leitor.nome, leitor.id));
  }
  for (const livro of estado.livros) {
    campoLivro.append(new Option(livro.titulo, livro.id));
  }
}

function desenharAcervo() {
  listaAcervo.replaceChildren();
  for (const livro of estado.livros) {
    const livres = disponiveis(estado, livro.id);
    const palavra = livres > 1 ? 'disponíveis' : 'disponível';
    const item = document.createElement('li');
    item.className = livres > 0 ? 'livro' : 'livro esgotado';

    const titulo = document.createElement('span');
    titulo.className = 'titulo';
    titulo.textContent = livro.titulo;

    const contagem = document.createElement('span');
    contagem.className = 'contagem';
    contagem.textContent = `: ${livres} de ${livro.quantidadeExemplares} ${palavra}`;

    item.append(titulo, contagem);
    listaAcervo.append(item);
  }
}

function desenharEmprestimos() {
  listaEmprestimos.replaceChildren();
  const ativos = estado.emprestimos.filter((e) => e.devolvidoEm === null);

  if (ativos.length === 0) {
    const item = document.createElement('li');
    item.className = 'vazio';
    item.textContent = 'Nenhum empréstimo ativo.';
    listaEmprestimos.append(item);
    return;
  }

  for (const emprestimo of ativos) {
    const livro = estado.livros.find((l) => l.id === emprestimo.livroId);
    const leitor = estado.leitores.find((l) => l.id === emprestimo.leitorId);
    // Atrasado é quando já haveria multa se devolvesse hoje (R4/R5).
    const atrasado = calcularMulta(emprestimo.previsto, hoje()) > 0;

    const item = document.createElement('li');
    item.className = atrasado ? 'emprestimo atrasado' : 'emprestimo';

    const info = document.createElement('div');

    const titulo = document.createElement('p');
    titulo.className = 'titulo';
    titulo.textContent = livro.titulo;

    const detalhes = document.createElement('p');
    detalhes.className = 'detalhes';
    detalhes.textContent = `${leitor.nome} · devolver até ${formatarData(emprestimo.previsto)} `;

    if (atrasado) {
      const selo = document.createElement('span');
      selo.className = 'selo-atraso';
      selo.textContent = '(atrasado)';
      detalhes.append(selo);
    }

    info.append(titulo, detalhes);

    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'botao-secundario';
    botao.textContent = 'Devolver';
    botao.setAttribute('aria-label', `Devolver ${livro.titulo}`);
    botao.addEventListener('click', () => fazerDevolucao(emprestimo.id));

    item.append(info, botao);
    listaEmprestimos.append(item);
  }
}

// Conta todos os empréstimos de cada livro, inclusive os já devolvidos.
function desenharMaisEmprestados() {
  listaMaisEmprestados.replaceChildren();
  const totais = countBy(estado.emprestimos, 'livroId'); // { '2': 3, '1': 1 }

  const ranking = estado.livros
    .map((livro) => ({ titulo: livro.titulo, total: totais[livro.id] ?? 0 }))
    .filter((linha) => linha.total > 0)
    .sort((a, b) => b.total - a.total);

  if (ranking.length === 0) {
    const item = document.createElement('li');
    item.className = 'vazio';
    item.textContent = 'Nenhum empréstimo ainda.';
    listaMaisEmprestados.append(item);
    return;
  }

  for (const { titulo, total } of ranking) {
    const item = document.createElement('li');
    item.className = 'livro';
    const palavra = total === 1 ? 'empréstimo' : 'empréstimos';
    item.textContent = `${titulo}: ${total} ${palavra}`;
    listaMaisEmprestados.append(item);
  }
}

function desenhar() {
  desenharAcervo();
  desenharEmprestimos();
  desenharMaisEmprestados();
}

// ---------- Ações ----------

function fazerEmprestimo(evento) {
  evento.preventDefault();
  try {
    estado = emprestar(estado, {
      leitorId: Number(campoLeitor.value),
      livroId: Number(campoLivro.value),
      hoje: hoje(),
    });
    salvar();
    desenhar();
    avisar('Empréstimo registrado.', 'sucesso');
  } catch (erro) {
    avisar(erro.message, 'erro');
  }
}

function fazerDevolucao(emprestimoId) {
  try {
    estado = devolver(estado, { emprestimoId, hoje: hoje() });
    salvar();
    desenhar();
    const { multa } = estado.emprestimos.find((e) => e.id === emprestimoId);
    avisar(multa > 0 ? `Devolvido com multa de ${formatarReais(multa)}.` : 'Devolvido sem multa.', 'sucesso');
  } catch (erro) {
    avisar(erro.message, 'erro');
  }
}

form.addEventListener('submit', fazerEmprestimo);
textoHoje.textContent = `Hoje é ${formatarData(hoje())}`;
preencherCampos();
desenhar();
