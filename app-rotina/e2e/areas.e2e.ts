import { expect, openAppOnTuesday, test } from './fixtures'

test('organiza os destinos por nível de uso e mantém ajustes globais', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openAppOnTuesday(page)
  await page.getByRole('button', { name: 'Abrir menu principal' }).click()

  const menu = page.getByRole('dialog', { name: 'Menu principal' })
  await expect(menu.getByRole('group', { name: 'Dia a dia' }).getByRole('button')).toHaveText(['Hoje', 'Semana', 'Treinos', 'Estudos', 'Delivery', 'Nutrição', 'Financeiro'])
  await expect(menu.getByRole('group', { name: 'Acompanhar' }).getByRole('button')).toHaveText(['Progresso', 'Análises financeiras'])
  await expect(menu.getByRole('group', { name: 'Planejar' }).getByRole('button')).toHaveText(['Planejamento financeiro', 'Plano alimentar', 'Plano de 30 dias'])
  await expect(menu.getByRole('group', { name: 'Avançado' }).getByRole('button')).toHaveText(['Patrimônio', 'Ferramentas financeiras'])
  await expect(menu.getByRole('button', { name: 'Ajustes', exact: true })).toBeVisible()
  await page.screenshot({ path: test.info().outputPath('areas-menu-390.png'), animations: 'disabled' })

  await menu.getByRole('button', { name: 'Estudos', exact: true }).click()
  await expect(page.getByRole('navigation', { name: 'Navegação de Dia a dia' }).getByRole('button', { name: 'Estudos' })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('heading', { name: 'Estudos', exact: true })).toBeVisible()
  await expect(page.getByRole('form', { name: 'Registro de estudo' })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Tipo de registro' })).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)

  await page.getByRole('button', { name: 'Abrir menu principal' }).click()
  await menu.getByRole('button', { name: 'Delivery', exact: true }).click()
  await expect(page.getByRole('navigation', { name: 'Navegação de Dia a dia' }).getByRole('button', { name: 'Delivery' })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('heading', { name: 'Delivery', exact: true })).toBeVisible()
  await expect(page.getByRole('form', { name: 'Turno de delivery' })).toBeVisible()
  await expect(page.getByRole('form', { name: 'Registro de estudo' })).not.toBeVisible()
})
