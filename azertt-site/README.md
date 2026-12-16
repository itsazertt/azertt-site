# azertt — Portfolio Website

Dark Y2K / cybersigilism portfolio built around the `[az]` logo, looping edit background, live Discord presence card, socials, contact form, and project files tab.

## Quick Setup (`config.js`)

Open `config.js` to finish the 3 quick connections:

1. **Animated Background Edit**
   - Drop your animated `.gif`, animated `.webp`, or `.mp4` edit into `assets/` (for example `assets/bg-edit.gif` or `assets/bg-edit.mp4`).
   - Update `background.src` (and set `background.type: 'video'` if using `.mp4`).

2. **Live Discord User Card (guns.lol style)**
   - Join the Lanyard Discord server once: https://discord.gg/lanyard
   - In Discord: **Settings -> Advanced -> Developer Mode** -> right-click your profile -> **Copy User ID**.
   - Paste that numeric ID into `discord.userId` in `config.js`.
   - Your Discord PFP, avatar decoration, online/idle/DND/offline dot, custom status, and Spotify/app activity will update live automatically.

3. **Contact Me Email Form**
   - **Easiest (Free, 30 sec):** Go to https://web3forms.com, enter your email to get a free Access Key, and paste it into `contact.web3formsAccessKey` in `config.js`. Replies go directly to the sender's email.
   - **Optional (Send from your Cloudflare domain via Resend):** Set `contact.mode = 'cloudflare'` and add `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL` in Cloudflare Pages Environment Variables.

## Deploy on Cloudflare Pages + Connect Your Cloudflare Domain

1. Log into the **Cloudflare Dashboard** -> **Workers & Pages** -> **Create** -> **Pages**.
2. Choose **Upload assets** (drag-and-drop the `azertt-site` folder) **or** connect a GitHub repo containing `azertt-site` (Build command: *leave blank*, Build output directory: `/`).
3. Once deployed, open your Pages project -> **Custom domains** -> **Set up a custom domain**.
4. Type your Cloudflare domain (e.g. `azertt.com` or `www.azertt.com`) and click **Activate domain**.
5. Because your domain is already on Cloudflare, Cloudflare automatically adds the DNS `CNAME` record and provisions free HTTPS/SSL in ~1–2 minutes.
