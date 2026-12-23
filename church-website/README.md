# God of Ninth Hour Assembly: website

Plain HTML, CSS and JavaScript. Nothing to install. Double-click `index.html` to open it.

## Change something

| To change | Open |
| --- | --- |
| WhatsApp, Facebook, photos, service times, pastor, mission, bank details | `js/content.js` |
| Events, announcements, testimonies, sermons, gallery | `js/updates.js` |
| Colours and design | `css/style.css` |
| Page headings and other fixed text | that page's `.html` file |

Put photos in the `images` folder, about 2000 pixels wide at most, and write only the file name in the js file.

**Add the WhatsApp number first.** Every form sends its message through WhatsApp, so none works without it.

If the pages go blank after an edit, a comma or quote mark is probably missing. Press F12 to see the line.

## Put it online

1. Replace `https://www.example.com` with the real address in all files (VS Code: Ctrl+Shift+H).
2. Upload the whole folder to Netlify, Cloudflare Pages, GitHub Pages or cPanel.
3. Submit `https://YOUR-DOMAIN/sitemap.xml` in Google Search Console, and claim the church on Google Business Profile.
