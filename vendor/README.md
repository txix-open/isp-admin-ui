# Admin UI kit alpha package

- Package: `isp-admin-ui-kit@3.0.0`
- Source branch: `redesign-form-saving`
- Source commit: `2a39e7b4b38ebbca7d97f509b8c032251e298f9f`
- SHA-256: `09de5669110a47f91593e5652b4b33f6ec1256be8755611c7f8d4c79fd1737ac`

Built with `npm run build:prod` and `npm pack`. The archive contains production CJS/ESM bundles and TypeScript declarations, without source maps or test fixtures.

Install using `npm ci` from the application root. `package.json` and `package-lock.json` pin the archive in this directory. Docker copies `vendor/` before installing dependencies.

To return to a published release, install the desired registry version of `isp-admin-ui-kit` and regenerate the lock-file.
