# CyberShield — HTML + CSS + JavaScript + Python

Cybersecurity & digital-safety learning platform: 61 lessons, threat library,
phishing/scam simulators, safety assessment, password checker, quiz center,
daily challenge, XP dashboard, and the Cyber Guardian companion.

**No React, no build step, no npm.** Just normal web files plus a tiny
Python server. Edit a file, refresh the browser, done.

## Run it (Windows, step by step)

1. **Install Python** (one time): go to [python.org](https://www.python.org/downloads/),
   download Python 3, run the installer and **tick "Add python.exe to PATH"**
   on the first screen, then Install.
2. **Unzip** `cybershield-web.zip` (right-click → Extract All).
3. Open **VS Code → File → Open Folder** → select the `cybershield-web` folder.
4. Open the terminal: **Terminal → New Terminal** (or `` Ctrl + ` ``).
5. Type this and press Enter:

   ```
   python server.py
   ```

6. Your browser opens **http://localhost:8000** automatically. 🎉
7. Stop the server any time with **Ctrl+C** in the terminal.

Port busy? Run `python server.py 8080` and open http://localhost:8080.
Don't want the browser to auto-open? `python server.py --no-open`.

**Alternative (no Python):** install the free **Live Server** VS Code
extension (by Ritwick Dey), right-click `index.html` → **Open with Live Server**.

## Project structure

```
cybershield-web/
├── index.html            Page markup (nav, footer, Guardian shell)
├── server.py             Tiny Python server (built-in library only)
├── css/
│   ├── style.css         Main design: colors, nav, cards, sections
│   ├── guardian.css      Cyber Guardian companion styles
│   └── redesign.css      Clean redesign layer (loaded last)
└── js/
    ├── profile.js        XP, levels, badges, saving (localStorage)
    ├── data-lessons.js   8 categories + 61 lessons
    ├── data-threats.js   Threat Library data (20 threats)
    ├── data-quiz.js      Quiz question bank (48 questions)
    ├── data-simulators.js Phishing/scam/assessment/daily/checklist data
    ├── app.js            Router + Home/Learn/Lesson/Threats/Safety views
    ├── tools.js          Simulators, assessment, password checker, daily
    ├── quiz.js           Quiz Center logic
    ├── dashboard.js      Dashboard + About/FAQ views
    ├── effects.js        Scroll reveal, tilt, hero globe canvas
    ├── guardian.js       Cyber Guardian companion
    └── boot.js           Starts everything (loaded last)
```

Scripts are plain JavaScript loaded in order by `index.html` — no modules,
no bundler. Every file starts with a comment explaining what it does.

## Edit it

- **Colors:** CSS variables at the top of `css/style.css` / `css/redesign.css`
  (`--bg`, `--cyan`, `--blue`, …). Change one, refresh, whole site updates.
- **Lesson text:** `js/data-lessons.js`. **Quiz questions:** `js/data-quiz.js`.
- **Headings/text:** `Ctrl+F` in VS Code across the folder (`Ctrl+Shift+F`).

## Publish it free

Drag this whole folder onto **app.netlify.com/drop** — done, you get a live
link. (`server.py` is only for your own computer; Netlify ignores it.)
Vercel works too: import the folder, framework preset "Other".
