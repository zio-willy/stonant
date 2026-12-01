STONANT — Professional homepage v3 (with private contact form)

Files:
- index.html
- assets/stonant-logo-transparent.png
- assets/music-circuit-pattern.svg
- functions/api/contact.js

The contact form sends submissions to stonant@asterkarma.com through Resend.
The recipient address is not included in the public page source. The form endpoint
is a Cloudflare Pages Function at POST /api/contact.

IMPORTANT — one-time setup required before the form can deliver messages:
1. Create/sign in to a Resend account.
2. Verify a sender domain in Resend (recommended: asterkarma.com, if you control
   its DNS). Add the DNS records Resend provides at the DNS host for asterkarma.com.
3. Choose a sender address on that verified domain, e.g. STONANT <website@asterkarma.com>.
4. In Cloudflare, open the Pages project serving stonant.com:
   Settings > Variables and Secrets > Add.
   Add these as encrypted secrets:
   - RESEND_API_KEY = your Resend API key
   - STONANT_FROM_EMAIL = STONANT <website@asterkarma.com>
5. Redeploy the Pages project so the Function receives the secrets.

The destination is fixed server-side as stonant@asterkarma.com. Do not put the
Resend API key in index.html or any public file.

Deployment:
Upload/deploy the contents of this folder to the ROOT of the same Cloudflare Pages
project. Do not upload the enclosing folder. Make sure the functions/ directory
is included in the deployed project. If you deploy by direct upload, use a
Cloudflare Pages deployment method that supports Pages Functions; a static-only
asset upload will show the form but cannot send mail.

The existing main CTA still points to https://hyperfollow.com/stonant.
