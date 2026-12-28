SHOWCASE WEBSITES — Windows local backup
=======================================

Versions: Kissan v17 and Aarohi & Arjun Wedding v11.
These are independent copies of the latest published website files and assets.
The online private sites have not been changed.

1. Download the ZIP and right-click it in File Explorer > Extract All.
2. Choose D:\ as the destination (not D:\Showcase Websites).
3. Open D:\Showcase Websites.
4. Double-click "Open Kissan.cmd" or "Open Wedding.cmd".
   Your default browser opens a local address. Keep the black server window open
   while using the site; press Ctrl+C to stop it. No software install or internet
   is needed for the site artwork, interactions, or scroll sequences.
   The launcher uses standard Windows PowerShell, binds only to 127.0.0.1
   and serves only the selected website directory.
5. Edit the HTML/CSS/JS and assets in the individual folders if desired.

Kissan\index.html — original HTML, styles.css, story.js, GSAP/Lenis, fonts,
   product artwork and complete source-video frame sequences.
   Use the launcher rather than opening index.html directly because browser
   restrictions on file:// block JS modules.
Kissan\Kissan_Immersive_Website_Showreel.mp4 — 32-second 1080p showreel.
Wedding\index.html — original responsive invitation, all artwork and fonts.
   Usually opens directly, but the launcher is recommended for best functionality.
   Maps and official product links require an internet connection. Wedding RSVP
   is a demo only; it does not send any guest records.
Both are design demos, not commercial checkout or live client systems.

Alternative if Python 3 is installed: open a terminal in the desired site's
folder and run py -m http.server 8000 --bind 127.0.0.1 then open
http://127.0.0.1:8000/ in your browser. Press Ctrl+C to stop.
