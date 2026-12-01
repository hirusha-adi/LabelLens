# LabelLens

LabelLens reads ingredient labels and identifies food additives on the device. The Android and web apps include the full additive catalogue, detail pages, preference options and text recognition models.

## What's in this repository

| Path | What it is |
| --- | --- |
| [android/](android/) | The app. Kotlin and Jetpack Compose. No account: everything a person sets up stays on their phone. |
| [api/](api/) | The source dataset, the exporter for both apps and a standalone PostgreSQL-backed API. |
| [www/](www/) | The website: landing page and a web version of the app. |
| [fdroid/](fdroid/README.md) | F-Droid build recipe and submission instructions. |
| [docker-compose.yml](docker-compose.yml) | PostgreSQL for development. Everything it creates is named `labellens-*`. |
| [docker-compose.prod.yml](docker-compose.prod.yml) | The database, API and website for the server. See Deploy below. |
| [scripts/dev.sh](scripts/dev.sh) | Runs the Android app, web development server or standalone API. |
| [documents/](documents/) | Design handoffs and server notes. |

## Run it

With a phone or emulator connected, build and open the Android app. It works offline from the first launch.

```sh
scripts/dev.sh
```

Use `scripts/dev.sh --web` for web development, or `scripts/dev.sh --api-only` to run the standalone API with PostgreSQL.

To use the web app offline, open the production site once over HTTPS or localhost and wait for **Ready for offline use** in Profile. You can then close and reopen the app, search every entry and scan new photos offline. To try this locally, run `pnpm install && pnpm build && pnpm preview` in `www/` and open the address it prints.

## Deploy

The web app can be deployed on its own as a static site. See [www/README.md](www/README.md). To host the standalone API alongside it, use [docker-compose.prod.yml](docker-compose.prod.yml) on a server that already has Caddy in front.

On the server, in `/srv/hirusha-labellens/`:

```sh
git pull
cp .env.prod.example .env     # first time only, set POSTGRES_PASSWORD and WEB_DOMAIN
docker compose -f docker-compose.prod.yml up -d --build
```

Each `up` creates or updates the database tables and reloads the standalone API catalogue. For Android and the web, regenerate the shared snapshot with `cd api && pnpm export:app` after changing the dataset, then rebuild each client.

Then tell the server's Caddy about the two addresses, in `/etc/caddy/Caddyfile`, and reload it with `caddyr`:

```
label-lens.cc {
    reverse_proxy hirusha-labellens-web:3000
}

api.label-lens.cc {
    reverse_proxy hirusha-labellens-api:8787
}
```

| Container | What | Networks |
| --- | --- | --- |
| `hirusha-labellens-postgres` | PostgreSQL 17. Files in `./data/postgres` | `hirusha-labellens` only |
| `hirusha-labellens-setup` | Runs once per `up`: migrations, then seed. Exits | `hirusha-labellens` only |
| `hirusha-labellens-api` | The API, port 8787 | `intranet_1`, `hirusha-labellens` |
| `hirusha-labellens-web` | The website as static files, port 3000 | `intranet_1` |

No port is published on the host: the database is reachable only by the API, and the API and website only through Caddy.

Back up `./data/postgres`, or better `docker exec hirusha-labellens-postgres pg_dump -U labellens labellens`. The catalogue can always be rebuilt from the repository; the request log cannot.

See [android/README.md](android/README.md), [api/README.md](api/README.md) and [www/README.md](www/README.md) for each part.

## Licence

Copyright © 2026 Hirusha Adikari. You may redistribute and modify Label Lens under the GNU General Public License as published by the Free Software Foundation, either version 3 or, at your option, any later version. This grant covers the project's own code, documentation and assets, except where a separate licence is identified. See the [full licence](LICENSE).

Third-party material retains its original terms, including the fonts, icons, OCR engine and model, dependencies, and third-party material in the design handoffs. The additive dataset has its own [MIT licence](api/data/LICENSE).

Label Lens provides general information about food additives. Check the original label for ingredients and allergens.
