# DeviceScope
`npm install && npm run dev` → `/` is the survey; `/xXLOpxsehjDfktf` is the password-gated dashboard.
Default password: `devicescope-change-me`. Change it: `echo -n "newpass" | sha256sum` and paste into `PASSWORD_HASH` in `src/Gate.tsx`.
The gate is client-side obscurity (dashboard code loads from a separate lazy chunk only after unlock), not real access control.
For production hosting, configure an SPA fallback so `/xXLOpxsehjDfktf` serves `index.html`.
