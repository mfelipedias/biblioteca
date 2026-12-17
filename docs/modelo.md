# Modelo de dados – versão 1

Este modelo atende às regras R1 a R5 de [requisitos.md](requisitos.md).

## Diagrama

```mermaid
classDiagram

class Livro {
  +int id
  +String titulo
  +int quantidadeExemplares
}

class Leitor {
  +int id
  +String nome
}

class Emprestimo {
  +int id
  +Data emprestadoEm
  +Data previsto
  +Data devolvidoEm
  +Numero multa
}

Leitor "1" -- "0..*" Emprestimo
Livro "1" -- "0..*" Emprestimo
```

## Ligações

| Ligação | Lado | Cardinalidade | O que significa |
|---|---|---|---|
| Leitor – Emprestimo | lado do Leitor | 1 | Todo empréstimo pertence a exatamente um leitor. |
| Leitor – Emprestimo | lado do Emprestimo | 0..* | Um leitor pode não ter nenhum empréstimo ou ter vários ao longo do tempo. |
| Livro – Emprestimo | lado do Livro | 1 | Todo empréstimo é de exatamente um livro. |
| Livro – Emprestimo | lado do Emprestimo | 0..* | Um livro pode nunca ter sido emprestado ou ter sido emprestado várias vezes. |

**Atenção:** o "0..*" inclui empréstimos já devolvidos. O limite de 3 livros ao mesmo tempo (R2) não aparece na cardinalidade. Ele é uma regra que o sistema verifica antes de cada novo empréstimo.

## Por que cada atributo existe

| Classe | Atributo | Regra | Para que serve |
|---|---|---|---|
| Livro | id, titulo | – | Identificar o livro. |
| Livro | quantidadeExemplares | R3 | Saber quantos exemplares existem. Os disponíveis são essa quantidade menos os empréstimos do livro ainda não devolvidos. |
| Leitor | id, nome | – | Identificar o leitor. |
| Emprestimo | id | – | Identificar o empréstimo. |
| Emprestimo | emprestadoEm | R1 | Marcar o início dos 7 dias. |
| Emprestimo | previsto | R1, R4, R5 | Guardar o último dia sem atraso. Serve para saber se o leitor está atrasado (R4) e para contar os dias de multa (R5). |
| Emprestimo | devolvidoEm | R2, R3, R4, R5 | Fica vazia enquanto o livro não volta. Por isso mostra quantos livros o leitor tem em mãos (R2), quantos exemplares estão emprestados (R3) e se ainda há livro atrasado com ele (R4). Na devolução, é a data usada para calcular a multa (R5). |
| Emprestimo | multa | R5 | Fica vazia enquanto o livro não volta. Na devolução, guarda o valor em reais: R$ 1,00 × (dias entre previsto e devolvidoEm). Devolver até o dia previsto dá R$ 0,00. |

Datas são textos no formato AAAA-MM-DD (ex.: 2027-03-08).

No código, cada empréstimo também tem `livroId` e `leitorId`. Esses campos são as duas ligações do diagrama, por isso não aparecem como atributos.
