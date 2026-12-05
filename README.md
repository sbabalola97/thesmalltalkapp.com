# thesmalltalkapp.com

The website for Small Talk (Small Talk Technologies Inc.), served by GitHub Pages at https://thesmalltalkapp.com.

- `index.html`, `site.css`, `favicon.svg`, `img/`: the home page (redesigned December 2026 to match the app: Outfit, the card colors, the refined dark room).
- `waitlist.js`: the two waitlist forms on the home page. They post to `join_waitlist` on the production Supabase project, set in the `st-waitlist-url` and `st-waitlist-key` meta tags in `index.html` (the publishable key, public by design). Left empty, the forms run in preview mode (they send nothing and keep nothing) only on a local computer; on the live site they say the sign-up didn't go through, never that it did. The database side is the migration `supabase/migrations/20261205010000_waitlist.sql` in the app repository.
- `privacy.html`: generated from `BETA-PRIVACY-POLICY.md` in the app repository by `build-privacy.py`. Don't edit it by hand; change the policy and regenerate.
- `fonts/`: Outfit (everything, including the wordmark at 800), served from this site so no page loads third-party fonts (the privacy policy says so). They are Google Fonts' latin and latin-ext woff2 files, declared at the top of `site.css`, under the SIL Open Font License 1.1 (`fonts/OFL.txt`). Don't link fonts or other assets from third-party hosts.
- `CNAME`: the custom domain.
