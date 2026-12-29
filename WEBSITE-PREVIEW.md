# Cosmitto Healthcare website preview

- Preview project: `cosmitto-healthcare-preview`
- Repository: `Cosmittohealthcare/CHGWEB`
- Preview branch: `website-refresh-2027`
- Build command: `npm run build`
- Build output: `dist`
- Preview URL: `https://cosmitto-healthcare-preview.pages.dev`
- Forms submit through the separate preview Worker API and send notifications to `info@cosmittohealthcare.com`.
- Form submissions are protected by Cloudflare Turnstile and a honeypot field.
- Candidate applications collect profile details; candidates email resumes separately to `info@cosmittohealthcare.com`.
- No R2 bucket or candidate document storage is used.
- Microsoft 365 root-domain email records are left unchanged.
- Production Worker `chgweb`, the live domain, and the `main` branch are unchanged pending review and explicit approval.
