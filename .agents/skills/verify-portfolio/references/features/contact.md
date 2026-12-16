# Contact without delivery

## Reach

Open `/contact`; leave all form fields unsubmitted.

## Drive

Load `/contact` and inspect heading, layout, labels, and contact actions. HTTP contracts compare canonical/social titles with the page heading.

## Observable success

Read-only contact page renders at both sizes and themes with no browser candidates.

## Prerequisites and limits

Never submit, click mailto, or test delivery here. The browser driver blocks non-GET/HEAD requests to `/api/contact`, `/__forms` and `/__forms.html`, but the sweep does not deliberately exercise that block. Run `bun run test:delivery` for offline checks of the API. Confirm persistence and email notification separately on Netlify with a labelled test. No scheduled smoke run should submit the form.
