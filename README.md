# Personal website of Ayush Agrawal

Plain HTML, CSS, and JavaScript. No build step and no external services.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | All the text |
| `css/style.css` | Colors (top of the file, light then dark) and layout |
| `js/site.js` | Menu, dark mode, clips, expertise loop, About window, details window, filters |
| `assets/` | Pictures, video clips, logos, the font, and the resume |

## Preview on your computer

    python3 -m http.server 8000

Then open http://localhost:8000.

## Common edits

- **New resume:** replace `assets/Ayush_Agrawal_Resume.pdf`. Keep the file name.
- **Dark or light first:** the site opens in dark mode. To open in light mode, change `data-mode="dark"` to `data-mode="light"` on the second line of `index.html`, and swap `light` for `dark` in the short script in its head.
- **Top photo:** replace `assets/img/cdc-talk.webp` (wide) and `assets/img/cdc-talk-phone.webp` (tall).
- **About me:** edit the text inside `<dialog ... id="about">` near the end of `index.html`. It opens from the About me button.
- **Expertise loop speed:** change `EVERY` in `js/site.js`. It is in milliseconds.
- **New project:** in `index.html`, copy an `<article class="card">` block to the top of the Projects cards. Copy a `<template id="full-...">` block near the end of the file for its details window, and give both the same name (`data-open="name"` and `id="full-name"`). `data-area` sets the filters it appears under: `autonomy`, `dynamics`, `robotics`, `learning`, `structures`.
- **New video clip:** save it as an MP4 in `assets/video`, with a JPG of the same name for the first frame.
- **Company logo:** add the file to `assets/logos`, then copy an `<li>` block in the affiliations list and point its `<img>` at the new file.

The font is under the SIL Open Font License. The license file is in `assets/fonts`.
