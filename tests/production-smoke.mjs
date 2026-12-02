import { chromium, expect } from '@playwright/test'
import { readFile, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../build', import.meta.url))
const types = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
}
const server = createServer(async (req, res) => {
  try {
    if (new URL(req.url, 'http://localhost').pathname === '/config.js') {
      res.setHeader('Content-Type', 'text/javascript')
      res.end(
        'window.config = {ENABLE_PASSWORD_LOGIN: true, ENABLE_OAUTH_LOGIN: false, CLIENT_NAME: "isp-admin-ui", APP_TOKEN: "alpha-smoke"};'
      )
      return
    }
    let file = path.resolve(
      root,
      '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    )
    if (!file.startsWith(root + path.sep) && file !== root) {
      res.writeHead(403)
      res.end()
      return
    }
    try {
      if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html')
    } catch {
      file = path.join(root, 'index.html')
    }
    res.setHeader(
      'Content-Type',
      types[path.extname(file)] || 'application/octet-stream'
    )
    res.end(await readFile(file))
  } catch (e) {
    res.writeHead(500)
    res.end(e.message)
  }
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const url = `http://127.0.0.1:${server.address().port}`
const browser = await chromium.launch()
const reports = []
try {
  for (const width of [1440, 375]) {
    const page = await browser.newPage({
      viewport: { width, height: width < 768 ? 812 : 1000 }
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route('**/api/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{}'
      })
    )
    await page.goto(url, { waitUntil: 'networkidle' })
    await page
      .getByRole('heading', { name: 'Вход', exact: true })
      .waitFor({ timeout: 20000 })
    await expect(page.locator('#login-email')).toHaveAttribute(
      'autocomplete',
      'username'
    )
    await expect(page.locator('#login-password')).toHaveAttribute(
      'autocomplete',
      'current-password'
    )
    await page.locator('#login-email').fill('autocomplete-check')
    await page.locator('#login-password').fill('fixture-password')
    await expect(page.locator('#login-email')).toHaveValue('autocomplete-check')
    await expect(page.locator('#login-password')).toHaveValue(
      'fixture-password'
    )
    if (errors.length) throw new Error(JSON.stringify(errors))
    reports.push({
      width,
      url: page.url(),
      heading: 'Вход',
      uncaughtErrors: errors.length
    })
    await page.close()
  }

  for (const width of [1440, 375]) {
    const page = await browser.newPage({
      viewport: { width, height: width < 768 ? 812 : 1000 }
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(() =>
      localStorage.setItem('USER_TOKEN', 'local-smoke-token')
    )
    const schema = {
      title: 'Проверочная схема',
      type: 'object',
      properties: { payload: { $ref: '#/definitions/Message' } },
      definitions: {
        Message: {
          type: 'object',
          properties: {
            smokeField: { type: 'string', description: 'Reference resolved' }
          }
        }
      }
    }
    const module = {
      id: '1',
      name: 'smoke-service',
      active: true,
      configs: [],
      createdAt: '2026-01-01T00:00:00Z',
      lastConnectedAt: '2026-01-01T00:00:00Z',
      requiredModules: [],
      configSchema: schema,
      status: [
        {
          id: '1',
          version: '1.0.0',
          libVersion: '1.0.0',
          establishedAt: '2026-01-01T00:00:00Z',
          address: { ip: '127.0.0.1', port: '8080' },
          endpoints: [
            {
              path: 'smoke/swagger',
              httpMethod: 'GET',
              extra: {},
              inner: false,
              userAuthRequired: false
            }
          ]
        }
      ]
    }
    await page.route('**/api/**', (route) => {
      const pathname = new URL(route.request().url()).pathname
      let data = []
      if (pathname.endsWith('/get_profile'))
        data = {
          email: 'smoke@example.test',
          firstName: 'Тест',
          lastName: 'Обновлений',
          role: 'ADMIN',
          roles: [1],
          roleNames: ['Администратор'],
          permissions: [
            'profile_view',
            'module_view',
            'module_configuration_add',
            'module_configuration_edit'
          ],
          idleTimeoutMs: 3600000
        }
      else if (pathname.endsWith('/get_design'))
        data = { name: 'Dependency smoke', primaryColor: '#1677ff' }
      else if (pathname.endsWith('/get_modules_info')) data = [module]
      else if (pathname.endsWith('/get_by_module_id')) data = { schema }
      else if (pathname.endsWith('/get_configs_by_module_id'))
        data = [
          {
            id: '7',
            moduleId: '1',
            name: 'Проверка отступов',
            data: {},
            active: false,
            commonConfigs: [],
            version: 78,
            valid: true,
            description: '',
            createdAt: '2026-11-30T12:49:52Z',
            updatedAt: '2026-11-30T12:49:52Z'
          }
        ]
      else if (pathname.endsWith('/get_config_by_id'))
        data = {
          id: '7',
          moduleId: '1',
          name: 'Monaco regression',
          data: { payload: { smokeField: 'initial' } },
          active: false,
          commonConfigs: [],
          version: 1,
          valid: true,
          description: '',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z'
        }
      else if (pathname.endsWith('/smoke/swagger'))
        data = {
          openapi: '3.0.3',
          info: {
            title: 'Dependency smoke API',
            version: '1.0.0',
            description:
              '```mermaid\\nflowchart LR\\n Browser-->API\\n```'.replaceAll(
                '\\n',
                '\n'
              )
          },
          paths: {
            '/ping': {
              get: {
                summary: 'Ping',
                responses: { 200: { description: 'OK' } }
              }
            }
          }
        }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(data)
      })
    })
    await page.goto(url + '/modules/1/configurations', {
      waitUntil: 'networkidle'
    })
    if (width === 1440) {
      const date = page
        .locator('.active-configurations-table .admin-table-date')
        .first()
      await expect(date).toBeVisible()
      const [day, time] = await date.locator('span').all()
      const dayBox = await day.boundingBox()
      const timeBox = await time.boundingBox()
      expect(timeBox.y).toBeGreaterThanOrEqual(dayBox.y + dayBox.height + 1)
      const status = page
        .locator('.active-configurations-table .admin-table-status')
        .first()
      await expect(status).toContainText('Корректная')
      const iconBox = await status.locator('.anticon').boundingBox()
      const labelBox = await status
        .locator(':scope > span:last-child')
        .boundingBox()
      expect(labelBox.x - iconBox.x - iconBox.width).toBeGreaterThanOrEqual(5)
      reports.push({
        width,
        tableSpacing: 'date/time stacked; status icon separated'
      })
    }
    await page
      .getByRole('button', { name: 'Текущая схема', exact: true })
      .click({ timeout: 30000 })
    const dialog = page.getByRole('dialog', { name: 'Текущая схема' })
    await dialog
      .getByText('smokeField', { exact: false })
      .first()
      .waitFor({ timeout: 20000 })
    if (await dialog.getByText('Не удалось отобразить схему').count())
      throw Error('Schema parser failed')
    reports.push({
      width,
      schema: 'internal $ref resolved in production bundle'
    })
    await page.goto(url + '/modules/1/swagger', { waitUntil: 'networkidle' })
    await page.locator('.swagger-page__mermaid svg').waitFor({ timeout: 30000 })
    if (errors.length) throw Error(JSON.stringify(errors))
    reports.push({
      width,
      redoc: 'rendered',
      mermaid: 'SVG rendered',
      uncaughtErrors: 0
    })
    const workers = []
    page.on('worker', (worker) => workers.push(worker.url()))
    await page.goto(url + '/1/configEditor/7', { waitUntil: 'networkidle' })
    await page
      .getByText('Редактор кода', { exact: true })
      .click({ timeout: 20000 })
    const editor = page.locator('.monaco-editor .view-lines').first()
    await editor.waitFor({ timeout: 20000 })
    await editor.click()
    await page.keyboard.press('ControlOrMeta+A')
    await page.keyboard.insertText('{"payload":{"smokeField":42}}')
    await page
      .locator('.monaco-editor .squiggly-error')
      .first()
      .waitFor({ timeout: 30000 })
    if (!workers.some((url) => url.includes('json.worker')))
      throw Error('JSON worker did not start')
    if (
      await page
        .getByText('Unexpected Application Error!', { exact: false })
        .count()
    )
      throw Error('Configuration editor crashed')
    if (errors.length) throw Error(JSON.stringify(errors))
    reports.push({
      width,
      configurationEditor: 'mounted',
      schemaValidation: 'type error highlighted by real JSON worker',
      uncaughtErrors: 0
    })
    await page.close()
  }
  console.log(JSON.stringify(reports, null, 2))
} finally {
  await browser.close()
  await new Promise((resolve) => server.close(resolve))
}
