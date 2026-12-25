# Agent notes

Checks run on Bellows, not hosted CI. Run this before you push:

```sh
bellows verify --repository daily-coding-problem/email-service --base origin/main --profile local
```

It installs with `pnpm install --frozen-lockfile` and runs `pnpm test` on Node 18 from the Flox environment in `.flox/`. The profile is `.bellows.yml`. Do not add `.github/workflows`.
