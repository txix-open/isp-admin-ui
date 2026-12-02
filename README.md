# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type aware lint rules:

- Configure the top-level `parserOptions` property like this:

```js
export default {
  // other rules...
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    project: ['./tsconfig.json', './tsconfig.node.json'],
    tsconfigRootDir: __dirname
  }
}
```

- Replace `plugin:@typescript-eslint/recommended` to `plugin:@typescript-eslint/recommended-type-checked` or `plugin:@typescript-eslint/strict-type-checked`
- Optionally add `plugin:@typescript-eslint/stylistic-type-checked`
- Install [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react) and add `plugin:react/recommended` & `plugin:react/jsx-runtime` to the `extends` list
1
## Локальная альфа-сборка

Используйте Node.js 24 (`nvm use`), затем `npm ci` и `npm run build`.
Приложение собирается Vite 8.4 (Rolldown/Oxc). Зависимости isp-ui-kit и isp-admin-ui-kit установлены из архивов в `vendor/`; сохраняйте их вместе с package-lock.json.
Monaco 0.58 использует публичные пути workers в src/index.tsx.
TypeScript 6, ESLint 9 и ReDoc 2 оставлены для совместимости текущих плагинов и собственного рендера документации.

CSS колонок и SimpleBar уже входит в isp-ui-kit: повторные импорты и прямые зависимости приложения удалены. Node-полифилы и дополнительные overrides приложению больше не нужны.
Версии исходников и контрольные суммы обоих архивов: [vendor/README.md](vendor/README.md).

После обновления UI-пакетов запустите `npx playwright install chromium`, затем `npm run test:smoke`. Проверка собирает production-бандл и открывает его в Chromium на 1440 и 375 px с локальными API-ответами: вход, JSON Schema, ReDoc/Mermaid и настоящий Monaco в редакторе конфигурации, включая JSON worker и ошибки типов по схеме.
