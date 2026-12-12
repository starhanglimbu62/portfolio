# Render Static Site deployment and cutover

This is the owner-run procedure for the selected static portfolio deployment.
The Django/VPS deployment in older design notes is superseded; do not create a
Render web service or database for this site.

## Authorization and safety

Only the domain/repository owner should connect the GitHub repository to Render,
authorize integrations, edit Cloudflare DNS, verify domains, or approve cutover.
Do not share account credentials, API tokens, or recovery codes in chat or
commit them to the repository. No code or script in this project changes DNS.

The repository's root `CNAME` was removed at the owner's request to allow
publishing without asserting the old GitHub Pages custom domain. No DNS records
were changed. Keep the current Pages deployment, root `index.html`, and the
ability to restore the existing DNS configuration until every cutover check
below has passed. Save the current DNS values in the owner's own change record
before editing them.

## Create and deploy the static site

The repository includes `render.yaml`. Create one Render **Static Site** either
from that Blueprint or through the dashboard using the exact same values:

1. In the owner-authorized Render Dashboard, choose **New + → Static Site**.
   Connect `starhanglimbu62/portfolio` and select the intended production
   branch. If using a Blueprint instead, choose **New + → Blueprint**, connect
   the repository, and select its `render.yaml`.
2. Set or confirm:

   | Setting | Value |
   |---|---|
   | Service type | Static Site |
   | Plan | Free |
   | Root Directory | `frontend` |
   | Build Command | `npm ci && npm run build` |
   | Publish Directory | `dist` |

3. Create/deploy the site. Wait for the first deployment to finish successfully
   and note its Render-provided `onrender.com` URL. Do not add a backend, a
   database, a disk, environment secrets, or custom domains to `render.yaml`.

The SPA route fallback is configured in the Blueprint. If configuring it in the
dashboard instead, open the static site's **Redirects/Rewrites** settings and
add exactly one rule:

| Action | Source | Destination |
|---|---|---|
| Rewrite | `/*` | `/index.html` |

A rewrite keeps the browser URL unchanged and serves the React shell for
client-side routes. Do not add a redirect for this rule. If the Blueprint has
already created the rule, do not add a duplicate.

## Verify the Render URL before touching the custom domain

Use the Render URL in a browser and confirm the deployment serves the expected
site. Directly open and refresh `/`, `/about`, `/projects`, `/certifications`,
`/cv`, and `/contact`. Also open `/projects/not-a-known-project` and confirm
React displays its not-found state rather than a host-level 404. When verified
project slugs are later supplied, directly open and refresh at least one of
those detail URLs as well.

Check that styles, fonts, and any supplied public assets load after refresh;
navigation and the deliberate empty-content states render; the browser console
has no route or asset errors; and route titles, descriptions, canonical URLs,
and Open Graph URLs use the expected route and the absolute apex origin
`https://starhanglimbu.com.np`. Pages without an image must not emit an
`og:image` tag.

Do not proceed to DNS until this Render URL check passes. If any check fails,
fix and redeploy the static site first.

## Add the apex and `www` custom domains

After the Render URL passes:

1. In the Render service, open **Settings → Custom Domains** and add
   `starhanglimbu.com.np`. Render automatically adds the corresponding
   `www.starhanglimbu.com.np` domain and redirects it to the root/apex domain.
   Confirm both appear in the domain list and that the apex is the primary
   canonical host. Add the apex first: adding `www` first can instead make
   `www` primary. If the dashboard does not show the apex-to-`www` relationship
   and redirect direction stated above, stop and resolve that in Render before
   changing DNS.
2. Open each domain's Render-provided DNS instructions. In the owner's
   Cloudflare account, select `starhanglimbu.com.np`, go to **DNS → Records**,
   and apply only the exact record type, name, and target that Render currently
   displays. Do not copy example IPs or targets from this document or use
   guessed DNS values.
3. Keep Cloudflare proxying **DNS only** (gray cloud) during domain verification
   and certificate issuance. Review conflicting records, including `AAAA`,
   against Render's current instructions; preserve the prior values for
   rollback and do not remove unrelated records.
4. In Cloudflare, open **SSL/TLS → Overview** and use **Full** encryption for
   the Render origin. Do not use Flexible mode.
5. Return to **Render → Settings → Custom Domains** and click **Verify** for
   the apex and `www` domains. Wait until both are verified and Render reports
   managed TLS certificates as issued/valid. DNS propagation and certificate
   issuance may take time; retry verification after propagation rather than
   changing unrelated records.

Render automatically redirects HTTP traffic to HTTPS. Once Render has issued
and verified TLS, Cloudflare proxying may remain DNS-only or be enabled by the
owner. If enabling it, retain Cloudflare **Full** encryption and re-run every
domain, redirect, TLS, and route check. Do not configure a second `www` path
rewrite; the domain redirect is managed by Render.

## Owner-run cutover checklist

Proceed only after the Render URL, both custom domains, and managed certificates
are verified:

- [ ] `https://starhanglimbu.com.np/` loads the portfolio with a valid
  certificate and no browser security warning.
- [ ] `https://www.starhanglimbu.com.np/` redirects to the HTTPS apex URL; test
  a nested path such as `/projects` and confirm the final host is still the
  apex and the path still loads.
- [ ] `http://starhanglimbu.com.np/` and `http://www.starhanglimbu.com.np/`
  redirect to HTTPS.
- [ ] Apex and `www` certificates are valid in Render and in a browser.
- [ ] Direct navigation and refresh work for `/`, `/about`, `/projects`,
  `/certifications`, `/cv`, `/contact`, and an unknown route. Test a known
  project detail route if verified project content exists.
- [ ] The page's CSS, fonts, and available static assets load; there are no
  missing-asset requests or console errors.
- [ ] The root and nested pages show their correct title/description and
  absolute apex canonical/OG URL; `og:image` is absent where no image is set.
- [ ] The owner confirms the existing Pages deployment and prior DNS values
  remain available for rollback until these checks pass.

For command-line checks, inspect response headers and `Location` values without
following or bypassing TLS validation:

```bash
curl -sSIL https://www.starhanglimbu.com.np/projects
curl -sSIL http://starhanglimbu.com.np/
```

The first request should end on the HTTPS apex with the requested path intact;
the second should end on HTTPS. Cloudflare may challenge command-line clients,
so a challenge response is inconclusive; repeat the check in a normal browser.

Only after all checks pass may the owner disable the old Pages deployment or
remove its root `index.html`, if appropriate. The repository `CNAME` is already
absent; changing DNS or disabling Pages remains an owner decision, and this
checklist does not perform those actions.

## Official Render references

- [Static Sites](https://render.com/docs/static-sites)
- [Redirects and Rewrites](https://render.com/docs/redirects-rewrites)
- [Custom Domains](https://render.com/docs/custom-domains)
- [Configuring Cloudflare DNS](https://render.com/docs/configure-cloudflare-dns)
