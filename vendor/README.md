# UI packages for redesign alpha

Both archives are installed from this directory. Their exact integrity values are also pinned in package-lock.json. No npm release was published.

| Archive | Source branch | Source commit | SHA-256 |
| --- | --- | --- | --- |
| isp-ui-kit-3.0.1.tgz | column-redesign | [5fa7f4f](https://gitlab.txix.ru/isp/isp-ui-kit/-/commit/5fa7f4f4562eca0f4636fe8eb27567a35db9859a) | 8abebc111d7a663ffb53d9c9f9579168206063fe1052a2777dbec59fb29ba688 |
| isp-admin-ui-kit-3.0.0.tgz | redesign-form-saving | [8261b39](https://gitlab.txix.ru/isp/isp-admin-ui-kit/-/commit/8261b392d82e2e7880420fefb5f7f232ca2e7b92) | ffa12b4d8565fb57415156452ae9deb361412b86254ec26e83acb6b568518eda |

Use Node.js 24 (nvm use), npm ci and npm run build. Docker copies vendor before installing dependencies.

To refresh: build isp-ui-kit with npm run build and pack it with npm pack --ignore-scripts; build isp-admin-ui-kit with npm run build:prod and pack it with npm pack --ignore-scripts. Copy both archives here and install them explicitly to update lockfile integrity values.

The admin kit declares the base kit as a peer dependency. Its development dependency is pinned to a Git commit; no vendor archive is stored in the admin-kit repository. The application installs both archives directly, without cloning Git repositories during installation.

The admin archive contains production CJS/ESM bundles and TypeScript declarations without source maps or test fixtures.

Refreshed on 2026-12-02 from the sources recorded in the commits above: configurable FormInput/FormInputPassword autocomplete (boolean or native string, false by default) and explicit login autofill. Versions are unchanged; package-lock.json pins the refreshed archive integrity values.
