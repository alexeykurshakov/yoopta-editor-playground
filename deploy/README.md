# Deploying the playground to staging.hypetrek.com/editor

Three pieces:

1. **`next.config.ts`** — `basePath` driven by `NEXT_PUBLIC_BASE_PATH`. Keep
   it empty for local dev (`npm run dev`); set it to `/editor` for staging.
2. **`deploy/nginx/staging.hypetrek.com.conf`** — terminates TLS,
   forwards `/editor` (and `/editor/_next/static/*`) to the Node app.
3. **`deploy/systemd/yoopta-playground.service`** — keeps `next start`
   alive on port 3000 with `NEXT_PUBLIC_BASE_PATH=/editor`.

Adjust `User`, `WorkingDirectory`, and node binary path in the systemd
unit to match the AWS host (defaults assume Ubuntu, `/srv/yoopta-editor-playground`,
system `npm`).

## First-time bootstrap on the AWS box

```bash
# 1. Code
sudo mkdir -p /srv && sudo chown ubuntu:ubuntu /srv
cd /srv && git clone <this repo> yoopta-editor-playground
cd yoopta-editor-playground

# 2. Build with the right basePath baked in
NEXT_PUBLIC_BASE_PATH=/editor npm ci --legacy-peer-deps
NEXT_PUBLIC_BASE_PATH=/editor npm run build

# 3. systemd unit
sudo cp deploy/systemd/yoopta-playground.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now yoopta-playground
sudo systemctl status yoopta-playground   # verify it's listening on 127.0.0.1:3000

# 4. nginx site
sudo cp deploy/nginx/staging.hypetrek.com.conf \
        /etc/nginx/sites-available/staging.hypetrek.com.conf
sudo ln -s /etc/nginx/sites-available/staging.hypetrek.com.conf \
           /etc/nginx/sites-enabled/staging.hypetrek.com.conf

# 5. TLS via certbot (the conf already references /etc/letsencrypt/live/…)
sudo certbot --nginx -d staging.hypetrek.com

# 6. Reload
sudo nginx -t && sudo systemctl reload nginx
```

Smoke test: `curl -I https://staging.hypetrek.com/editor` should return
`200` once the app is up. Open `https://staging.hypetrek.com/editor` in
a browser to confirm the editor renders with the right asset paths.

## Updating

```bash
cd /srv/yoopta-editor-playground
git pull
NEXT_PUBLIC_BASE_PATH=/editor npm ci --legacy-peer-deps
NEXT_PUBLIC_BASE_PATH=/editor npm run build
sudo systemctl restart yoopta-playground
```

## Notes & gotchas

- `basePath` must be set **at build time** — it's compiled into the
  client bundle, the manifest, and asset URLs. Setting it only at
  runtime gets you broken `_next/static` links.
- The mock uploader uses `URL.createObjectURL(file)`, which produces
  blob URLs that live only in the user's tab. There is no real upload
  endpoint, so no S3 / CloudFront wiring is needed for staging.
- If you later move to root-domain hosting (e.g. `editor.hypetrek.com`),
  drop `NEXT_PUBLIC_BASE_PATH`, rebuild, and switch the nginx
  `location /editor { … }` to a plain `location / { … }` server block
  on the new host.
- The 25 MB `client_max_body_size` covers image uploads in the gallery
  block. Bump it if you add video / file uploads in production.
