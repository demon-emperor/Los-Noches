/* ============================================================
   js/boot.js — Boot: save profile, check achievements, start Guardian, render first view. Loaded last.
   Plain JavaScript, no build step. Load order is set in index.html.
   ============================================================ */
"use strict";
/* ---------- boot ---------- */
saveProfile();
checkAchievements();
Guardian.init();
render();
