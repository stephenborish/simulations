# Simulation assignments

Students use the GitHub Pages assigned player. The classroom and practice URLs are unchanged. No Apps Script web app is needed. The private bound script uses teacher mail and spreadsheet access. Only the peroxidase lab is registered in this release.

## One-time setup by the operator

1. Publish the branch through the repository's usual Pages process. Check that the assigned page opens without signing in and asks for a private link when no fragment is supplied.
2. With school approval, create a Cloudflare Worker from GitHub using enzymelab/credit as the root, wrangler.jsonc as configuration and npx wrangler deploy as deploy command. Keep the worker name and Durable Object binding stable. Add a secret ADMIN_KEY with at least 32 random bytes. The API rejects requests until it has a key. Keep the key out of source control and chat.
3. In a private Google Sheet, replace the bound project's Code.gs with Teacher.gs. Never publish this script. Set HOST to the worker hostname without a scheme or slash and ADMIN_KEY to the matching secret in Project Settings → Script properties. Run initialize once for an empty workbook. Reload the sheet. Do not delete the salt property or share the project.
4. Test with a teacher address before adding students. Open the emailed URL in a signed-out browser. Verify a retry, refresh, completion, and that a second browser cannot claim the same link. Check Delivery, Progress and school mail filtering. Confirm Google mail permissions, student access to GitHub Pages and the worker domain, and school requirements for data retention before assigning.

## Daily use

Paste one school email, name and section per row on Roster. Open Simulations → Assign or remind, select sections and preview the recipients. Sending uses one message per address. Choose the same assignment to resume a partial batch. Use a distinct name for a fresh assignment. Students contacted today are excluded from reminders. Use Refresh progress for current counts. Only edit Roster.

Sent means the mail service accepted a request. It cannot prove delivery. The sender persists a Review marker before each call and stops on a mail error. Check with that recipient before manually resending. A replacement invalidates the old link, even if the new email fails. Resend the same link to recover. Removing a roster row does not cancel access. Completion and progress are held in the worker, not in browser storage. Predictions stay local.

## Data and limits

Roster and email logs stay in the private workbook and teacher mail system. The worker stores pseudonymous student-assignment keys, link tokens, browser keys, selections and timestamps. The hosting provider receives web requests including network metadata. Students must keep their unused links private. The first browser to begin claims a link, which does not establish identity or attention. The dashboard reads progress on refresh. The script allows at most 500 selected addresses per preview and stops batches early for time or quota limits.

## Maintenance

Run node check.mjs with Node 24 for isolated server and fake mail checks. Rebuild the peroxidase player with python3 build-credit.py when editing the player. Update manifest.json if scene order, duration or answers change. Each row holds a scene number, duration and canonical answer index or -1. Register each future simulation with a stable catalog ID, its assigned player path and matching manifest. The player must implement the credit bridge and retry controls. Keep released manifests stable for active assignments. Never place roster data, production tokens or secrets in this repository.
