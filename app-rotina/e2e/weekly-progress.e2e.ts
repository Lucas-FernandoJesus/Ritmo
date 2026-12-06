import { expect, goToTab, openAppAt, openAppOnTuesday, restoreBackup, test } from './fixtures'
import { readFile } from 'node:fs/promises'

const fridayRequired = [
  'Acordar, banheiro e água',
  'Arrumar a cama e vestir roupa de exercício',
  'Banho e higiene',
  'Café da manhã',
  'Pegar marmita e itens de trabalho',
  'Trabalho presencial',
  'Lavar louça e deixar a cozinha funcional',
  'Preparar o essencial para amanhã',
  'Comer e descansar após o trabalho',
]

async function showFullDay(page: import('@playwright/test').Page) {
  const button = page.getByRole('region', { name: 'Ao longo do dia' }).getByRole('button', { name: 'Ver dia inteiro', exact: true })
  if (await button.isVisible()) await button.click()
}

test('explica quando ainda não existe uma semana anterior comparável', async ({ page }) => {
  await openAppOnTuesday(page)
  await expect(page.getByRole('region', { name: 'Progresso desta semana' })).toContainText('Ainda sem base anterior para comparar.')
})

test('fecha o dia com todas as obrigatórias, ignora opcionais e reage a uma atividade pulada', async ({ page }) => {
  await openAppAt(page, '2026-09-25T10:00:00-03:00')
  await showFullDay(page)

  const skippedTitle = 'Comer e descansar após o trabalho'
  const skippedCard = page.getByRole('article').filter({ hasText: skippedTitle })
  await skippedCard.getByRole('button', { name: 'Pular', exact: true }).click()

  for (const title of fridayRequired.filter((item) => item !== skippedTitle)) {
    await page.getByRole('button', { name: `Concluir ${title}`, exact: true }).click()
  }

  const weekly = page.getByRole('region', { name: 'Progresso desta semana' })
  await expect(weekly).toContainText('Até hoje: 0 de 5 dias concluídos')
  await expect(weekly).toContainText('8 de 70 atividades obrigatórias · 11%')
  await expect(weekly).toContainText('8 de 9 obrigatórias concluídas hoje')
  await expect(page.getByRole('button', { name: 'Concluir Muay Thai leve ou descanso', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Concluir Delivery de sexta', exact: true })).toBeVisible()

  await page.getByRole('button', { name: `Concluir ${skippedTitle}`, exact: true }).click()

  await expect(weekly).toContainText('Até hoje: 1 de 5 dias concluídos')
  await expect(weekly).toContainText('9 de 70 atividades obrigatórias · 13%')
  await expect(weekly).toContainText('Dia concluído')

  await goToTab(page, 'Progresso')
  await expect(page.getByRole('region', { name: 'Progresso desta semana' })).toContainText('Até hoje: 1 de 5 dias concluídos')
  await expect(page.getByText('0 de 19 passos registrados', { exact: true })).toHaveCount(0)

  await goToTab(page, 'Plano de 30 dias')
  await expect(page.getByRole('heading', { name: 'Plano inicial de 30 dias', exact: true })).toBeVisible()
  await expect(page.getByText('0 de 19 passos registrados', { exact: true })).toBeVisible()
  await page.getByRole('checkbox').first().click()
  await expect(page.getByRole('checkbox').first()).toBeChecked()
  await expect(page.getByText('1 de 19 passos registrados', { exact: true })).toBeVisible()
  await page.reload()
  await goToTab(page, 'Plano de 30 dias')
  await expect(page.getByText('1 de 19 passos registrados', { exact: true })).toBeVisible()
})

test('preserva snapshots passados quando o modo atual muda', async ({ page }) => {
  await openAppOnTuesday(page)

  const reducedMode = page.getByRole('group', { name: 'Intensidade da rotina' })
    .getByRole('button', { name: /^Reduzido/ })
  await reducedMode.click()
  await expect(reducedMode).toHaveAttribute('aria-pressed', 'true')
  await page.reload()

  const snapshots = await page.evaluate(async () => new Promise<Array<{
    localDate?: string
    mode?: string
    activities?: Array<{ routineItemId?: string }>
  }>>((resolve, reject) => {
    const request = indexedDB.open('rotina-local')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const database = request.result
      const transaction = database.transaction('dailySnapshots', 'readonly')
      const snapshotsRequest = transaction.objectStore('dailySnapshots').getAll()
      transaction.onerror = () => reject(transaction.error)
      transaction.oncomplete = () => {
        resolve(snapshotsRequest.result)
        database.close()
      }
    }
  }))

  expect(snapshots).toHaveLength(7)
  expect(snapshots).toContainEqual(expect.objectContaining({ localDate: '2026-09-21', mode: 'normal' }))
  expect(snapshots).toContainEqual(expect.objectContaining({
    localDate: '2026-09-22',
    mode: 'reduzido',
    activities: expect.arrayContaining([expect.objectContaining({ routineItemId: 'strength' })]),
  }))
  expect(snapshots.find((item) => item.localDate === '2026-09-22')?.activities)
    .not.toContainEqual(expect.objectContaining({ routineItemId: 'programming' }))
})

test('oferece a conclusão do estudo, respeita cancelamento e não duplica conclusão', async ({ page }) => {
  await openAppOnTuesday(page)
  await goToTab(page, 'Estudos')

  const area = page.getByRole('combobox')
  const minutes = page.getByLabel('Minutos')
  const content = page.getByLabel('Conteúdo')
  await area.selectOption('Programação')
  await minutes.fill('30')
  await content.fill('Exercícios de TypeScript')

  const canceledOffer = page.waitForEvent('dialog')
  const canceledSave = page.getByRole('button', { name: 'Salvar registro', exact: true }).click()
  const canceledDialog = await canceledOffer
  expect(canceledDialog.type()).toBe('confirm')
  expect(canceledDialog.message()).toContain('Programação — prática e exercícios')
  await canceledDialog.dismiss()
  await canceledSave
  await expect(page.getByText('Programação: Exercícios de TypeScript', { exact: true })).toBeVisible()

  await goToTab(page, 'Hoje')
  await showFullDay(page)
  await expect(page.getByRole('button', { name: 'Concluir Programação — prática e exercícios', exact: true })).toBeVisible()

  await goToTab(page, 'Estudos')
  await minutes.fill('20')
  await content.fill('Testes automatizados')
  const acceptedOffer = page.waitForEvent('dialog')
  const acceptedSave = page.getByRole('button', { name: 'Salvar registro', exact: true }).click()
  const acceptedDialog = await acceptedOffer
  expect(acceptedDialog.message()).toContain('Programação — prática e exercícios')
  await acceptedDialog.accept()
  await acceptedSave

  await goToTab(page, 'Hoje')
  await showFullDay(page)
  await expect(page.getByRole('button', { name: 'Desmarcar Programação — prática e exercícios', exact: true })).toBeVisible()

  await goToTab(page, 'Estudos')
  await minutes.fill('10')
  await content.fill('Revisão final')
  const unexpectedDialogs: string[] = []
  const captureUnexpectedDialog = async (dialog: { message: () => string, dismiss: () => Promise<void> }) => {
    unexpectedDialogs.push(dialog.message())
    await dialog.dismiss()
  }
  page.on('dialog', captureUnexpectedDialog)
  await page.getByRole('button', { name: 'Salvar registro', exact: true }).click()
  await expect(page.getByText('Programação: Revisão final', { exact: true })).toBeVisible()
  page.off('dialog', captureUnexpectedDialog)
  expect(unexpectedDialogs).toEqual([])
})

test('corrige um estudo existente sem criar outra sessão', async ({ page }) => {
  await openAppOnTuesday(page)
  await goToTab(page, 'Estudos')
  page.on('dialog', (dialog) => { void dialog.dismiss() })

  await page.getByLabel('Minutos').fill('30')
  await page.getByLabel('Conteúdo').fill('Texto inicial')
  await page.getByRole('button', { name: 'Salvar registro', exact: true }).click()
  await expect(page.getByText('Inglês: Texto inicial', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Editar estudo' }).click()
  await page.getByLabel('Minutos').fill('45')
  await page.getByLabel('Conteúdo').fill('Texto corrigido')
  await page.getByRole('button', { name: 'Salvar alterações do estudo' }).click()
  await expect(page.getByText('Inglês: Texto corrigido', { exact: true })).toBeVisible()
  await expect(page.getByText('Inglês: Texto inicial', { exact: true })).toHaveCount(0)
  await page.reload()
  await goToTab(page, 'Estudos')
  await expect(page.getByText('Inglês: Texto corrigido', { exact: true })).toBeVisible()
  const logs = await page.evaluate(async () => new Promise<Array<{ minutes: number }>>((resolve, reject) => {
    const request = indexedDB.open('rotina-local')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const database = request.result
      const transaction = database.transaction('studyLogs', 'readonly')
      const all = transaction.objectStore('studyLogs').getAll()
      transaction.onerror = () => reject(transaction.error)
      transaction.oncomplete = () => { resolve(all.result as Array<{ minutes: number }>); database.close() }
    }
  }))
  expect(logs).toHaveLength(1)
  expect(logs[0].minutes).toBe(45)
})

test('cancela e confirma a exclusão de estudos offline, responsiva e refletida no backup', async ({ page, context }) => {
  await openAppOnTuesday(page)
  await goToTab(page, 'Estudos')
  await page.getByLabel('Minutos').fill('20')
  await page.getByLabel('Conteúdo').fill('Leitura para remover')
  await page.getByRole('button', { name: 'Salvar registro', exact: true }).click()
  const log = page.getByText('Inglês: Leitura para remover', { exact: true })
  await expect(log).toBeVisible()

  page.once('dialog', dialog => { void dialog.dismiss() })
  await page.getByRole('button', { name: /Excluir estudo/ }).click()
  await expect(log).toBeVisible()

  await goToTab(page, 'Ajustes')
  const initialDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exportar backup JSON', exact: true }).click()
  const initialBackup = await readFile((await (await initialDownload).path())!)
  await page.evaluate(async () => navigator.serviceWorker.ready)
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  await goToTab(page, 'Estudos')
  await page.setViewportSize({ width: 320, height: 740 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const deleteStudy = page.getByRole('button', { name: /Excluir estudo/ })
  expect(await deleteStudy.evaluate(element => { const rect = element.getBoundingClientRect(); return rect.width >= 24 && rect.height >= 24 })).toBe(true)
  page.once('dialog', dialog => { void dialog.accept() })
  await deleteStudy.click()
  await expect(log).toHaveCount(0)
  await page.reload()
  await goToTab(page, 'Estudos')
  await expect(page.getByText('Inglês: Leitura para remover', { exact: true })).toHaveCount(0)

  await goToTab(page, 'Ajustes')
  const deletedDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exportar backup JSON', exact: true }).click()
  const deletedBackup = await readFile((await (await deletedDownload).path())!)
  expect((JSON.parse(deletedBackup.toString('utf8')) as { studyLogs: unknown[] }).studyLogs).toEqual([])

  await restoreBackup(page, { name: 'antes.json', mimeType: 'application/json', buffer: initialBackup })
  await expect(page.getByRole('heading', { name: 'Um dia de cada vez.', exact: true })).toBeVisible()
  await goToTab(page, 'Estudos')
  await expect(page.getByText('Inglês: Leitura para remover', { exact: true })).toBeVisible()
  await goToTab(page, 'Ajustes')
  await restoreBackup(page, { name: 'depois.json', mimeType: 'application/json', buffer: deletedBackup })
  await expect(page.getByRole('heading', { name: 'Um dia de cada vez.', exact: true })).toBeVisible()
  await goToTab(page, 'Estudos')
  await expect(page.getByText('Inglês: Leitura para remover', { exact: true })).toHaveCount(0)
})

test('oferece a conclusão da atividade financeira aplicável', async ({ page }) => {
  await openAppAt(page, '2026-09-23T10:00:00-03:00')
  await goToTab(page, 'Delivery')
  await page.getByRole('button', { name: 'Registrar despesa no Financeiro' }).click()
  const form = page.getByRole('form', { name: 'Registrar saída', exact: true })
  await form.getByLabel('Descrição', { exact: true }).fill('Mercado')
  await form.getByLabel('Valor (R$)', { exact: true }).fill('4250')

  const offer = page.waitForEvent('dialog')
  const save = form.getByRole('button', { name: 'Salvar saída', exact: true }).click()
  const dialog = await offer
  expect(dialog.message()).toContain('Revisão semanal de finanças')
  await dialog.accept()
  await save

  await goToTab(page, 'Hoje')
  await showFullDay(page)
  await expect(page.getByRole('button', { name: 'Desmarcar Revisão semanal de finanças', exact: true })).toBeVisible()
})

test('usa o horário para oferecer o turno de delivery inequívoco', async ({ page }) => {
  await openAppAt(page, '2026-09-26T10:00:00-03:00')
  await goToTab(page, 'Delivery')

  await page.getByLabel('Início').fill('18:30')
  await page.getByLabel('Fim').fill('20:00')
  await expect(page.getByLabel('Horas em turno')).toHaveValue('1.5')
  await page.getByLabel('Quilômetros').fill('30')
  await page.getByLabel('Receita bruta (R$)').fill('10000')
  await page.getByLabel('Combustível (R$)').fill('1500')
  await page.getByLabel('Reserva manutenção (R$)').fill('500')
  await page.getByLabel('Outras despesas (R$)').fill('0')
  await page.getByLabel('Cansaço').selectOption('1')
  await page.getByLabel('Braço').selectOption('habitual')

  const offer = page.waitForEvent('dialog')
  const save = page.getByRole('button', { name: 'Salvar turno', exact: true }).click()
  const dialog = await offer
  expect(dialog.message()).toContain('Delivery — turno da noite')
  await dialog.accept()
  await save

  await goToTab(page, 'Hoje')
  await showFullDay(page)
  await expect(page.getByRole('button', { name: 'Desmarcar Delivery — turno da noite', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Concluir Delivery — turno do almoço', exact: true })).toBeVisible()
})
