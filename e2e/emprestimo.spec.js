import { test, expect } from '@playwright/test';

// Cada teste abre um navegador limpo, então o localStorage começa vazio.

async function emprestar(page, leitor, livro) {
  await page.getByLabel('Leitor').selectOption(leitor);
  await page.getByLabel('Livro').selectOption(livro);
  await page.getByRole('button', { name: 'Emprestar' }).click();
}

test('empresta e devolve um livro no prazo', async ({ page }) => {
  await page.goto('/');

  await emprestar(page, 'Ana', 'O Cortiço');
  await expect(page.getByRole('status')).toHaveText('Empréstimo registrado.');
  await expect(page.getByText('O Cortiço: 0 de 1 disponível')).toBeVisible();

  await page.getByRole('button', { name: 'Devolver O Cortiço' }).click();
  await expect(page.getByRole('status')).toHaveText('Devolvido sem multa.');
  await expect(page.getByText('O Cortiço: 1 de 1 disponível')).toBeVisible();
  await expect(page.getByText('Nenhum empréstimo ativo.')).toBeVisible();
});

test('recusa um livro que já está emprestado', async ({ page }) => {
  await page.goto('/');

  await emprestar(page, 'Ana', 'O Cortiço');
  await expect(page.getByRole('status')).toHaveText('Empréstimo registrado.');

  await emprestar(page, 'Bruno', 'O Cortiço');
  await expect(page.getByRole('status')).toHaveText('nenhum exemplar disponível');
  await expect(page.getByText('O Cortiço: 0 de 1 disponível')).toBeVisible();
});

test('cobra multa de R$ 3,00 de quem devolve com 3 dias de atraso', async ({ page }) => {
  // Empresta em 01/03/2027: o prazo vence em 08/03/2027.
  await page.clock.setFixedTime(new Date('2027-03-01T10:00:00'));
  await page.goto('/');

  await emprestar(page, 'Ana', 'O Cortiço');
  await expect(page.getByText('devolver até 08/03/2027')).toBeVisible();

  // Volta em 11/03/2027: 3 dias depois do vencimento.
  await page.clock.setFixedTime(new Date('2027-03-11T10:00:00'));
  await page.reload();
  await expect(page.getByText('(atrasado)')).toBeVisible();

  await page.getByRole('button', { name: 'Devolver O Cortiço' }).click();
  await expect(page.getByRole('status')).toHaveText('Devolvido com multa de R$ 3,00.');
});
