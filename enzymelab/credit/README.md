# Peroxidase lab credit

The existing GitHub Pages student link stays available for practice. Only private links from the teacher's spreadsheet record credit. No Google identity or typed email is accepted from a student. Whoever starts with the private link first can use it on that browser profile. This does not establish who is at the keyboard. Share links privately.

## Installation

1. Keep the teacher workbook private. Its Students sheet uses A through I for school email, optional name, status, steps, correct count, first try count, elapsed duration, completed timestamp and private link. Format G as duration and H as date and time. Use one school email per row.
2. In Extensions → Apps Script replace Code.gs with the complete contents of Lab-Credit.txt. Save. Deploy a new web app executing as the teacher with anonymous Anyone access only if your organization permits it. If anonymous deployments are unavailable, consult school IT. Do not grant students access to the workbook.
3. Reload the sheet and select Lab credit → Create missing links. Authorize the script as teacher. Test a teacher row in a signed-out browser. Send each student their own complete column I URL privately, including its fragment. Open directly in a regular browser with local storage enabled.
4. Lab credit → Refresh progress updates all rows. Starting and completing also trigger updates. Elapsed time includes breaks. Select a single student row and replace its link to revoke browser access and retain server progress. Predictions stay in browser storage. Replacing a link cannot transfer them.
5. Keep entire rows together. Removing a row does not revoke access or erase saved progress. Replace the link before removing the row. Keep the Apps Script project private. It stores state keyed by email in script properties. Use a fresh sheet and script for a new assignment.

## Maintenance

Run `python3 build-credit.py` then `node test-credit.js` from this folder. The generated Lab-Credit.txt is the single-file installer. The preview needs a mock google.script bridge. Check manifest.json against the player when changing the scene order, durations or answers. Each record holds scene number, minimum seconds and canonical correct option (-1 for no question). Redeploy updated code as a new version of the existing deployment to preserve links. The credit player loads styles and rendering assets from the published class directory.

The server checks elapsed scene time and answer order, blocks stale revisions and repeated completions, and records wrong attempts. It cannot verify attention. Treat links as credentials. No roster, deployed script URL, workbook ID or browser secret belongs in this repository.
