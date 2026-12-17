# Requisitos – Empréstimo de livros (versão 1)

Este documento lista as regras decididas pela diretora. Cada regra tem exemplos com datas e números para conferir se o sistema faz o que deve.

**Como ler os exemplos:** cada exemplo diz uma situação ("Dado") e o que o sistema deve fazer ("Acontece").

**Como contamos as datas:** o vencimento é a data do empréstimo mais 7 dias. Quem pega um livro em 01/03/2027 deve devolvê-lo até 08/03/2027. *(Precisa de confirmação: veja a pergunta no fim do documento.)*

---

## R1. Todo empréstimo dura 7 dias

| # | Dado | Acontece |
|---|------|----------|
| 1.1 | Um leitor pega um livro em 01/03/2027. | O sistema registra o vencimento em 08/03/2027. |
| 1.2 | Um leitor pega um livro em 26/03/2027. | O sistema registra o vencimento em 02/04/2027, passando para o mês seguinte. |

## R2. Cada leitor pode ter até 3 livros ao mesmo tempo

| # | Dado | Acontece |
|---|------|----------|
| 2.1 | O leitor está com 2 livros e pede o terceiro. | O empréstimo é feito. Agora ele está com 3 livros. |
| 2.2 | O leitor está com 3 livros e pede o quarto. | O empréstimo é recusado com a mensagem "limite de 3 livros atingido". |
| 2.3 | O leitor está com 3 livros, devolve 1 e pede outro. | O empréstimo é feito. Ele volta a ficar com 3 livros. |

## R3. Sem exemplar disponível, não há empréstimo

| # | Dado | Acontece |
|---|------|----------|
| 3.1 | A biblioteca tem 2 exemplares de um título, e 1 está emprestado. | O empréstimo é feito. Não sobra nenhum exemplar disponível. |
| 3.2 | A biblioteca tem 2 exemplares de um título, e os 2 estão emprestados. | O empréstimo é recusado com a mensagem "nenhum exemplar disponível". |
| 3.3 | Os 2 exemplares estão emprestados e um deles é devolvido. | O próximo pedido desse título é aceito. |

## R4. Quem tem livro atrasado não pega outro

Exemplo: livro emprestado em 01/03/2027, com vencimento em 08/03/2027.

| # | Dado | Acontece |
|---|------|----------|
| 4.1 | Em 08/03/2027 (dia do vencimento), o leitor ainda não devolveu e pede outro livro. | O empréstimo é feito, porque o livro ainda não está atrasado. |
| 4.2 | Em 09/03/2027 (dia seguinte ao vencimento), o leitor ainda não devolveu e pede outro livro. | O empréstimo é recusado com a mensagem "leitor com livro atrasado". |
| 4.3 | Em 10/03/2027, o leitor devolve o livro atrasado e pede outro. | O empréstimo é feito, porque ele não tem mais livro atrasado. |

## R5. Multa de R$ 1,00 por dia de atraso. Quem devolve no dia do vencimento não paga multa

Exemplo: livro emprestado em 01/03/2027, com vencimento em 08/03/2027.

| # | Dado | Acontece |
|---|------|----------|
| 5.1 | O livro é devolvido em 05/03/2027 (antes do vencimento). | Multa de R$ 0,00. |
| 5.2 | O livro é devolvido em 08/03/2027 (dia do vencimento). | Multa de R$ 0,00. |
| 5.3 | O livro é devolvido em 09/03/2027 (dia seguinte ao vencimento). | Multa de R$ 1,00. |
| 5.4 | O livro é devolvido em 12/03/2027 (4 dias depois do vencimento). | Multa de R$ 4,00. |

---

## Fora da versão 1

Estes itens **não** fazem parte desta versão:

- Login (entrar no sistema com usuário e senha)
- Cadastro de livros e de leitores
- Reserva de livros
- Renovação de empréstimos
- Pagamento da multa (a versão 1 só calcula o valor)

---

## Pergunta em aberto

**Como contar os 7 dias?** Se o livro sai em 01/03, o último dia para devolver sem multa é:

- **(a) 08/03:** a data do empréstimo mais 7 dias. É a forma que usamos nos exemplos acima.
- **(b) 07/03:** o dia do empréstimo conta como o primeiro dos 7 dias.

Se a resposta for (b), todas as datas de vencimento dos exemplos passam a ser um dia antes.
