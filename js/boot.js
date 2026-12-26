/* ============================================================
   js/boot.js — Boot: render first view, save profile, check
   achievements, start Guardian. Loaded last.
   Plain JavaScript, no build step. Load order is set in index.html.
   Render runs FIRST and each step is guarded, so a failure in
   one part (e.g. the Guardian) can never blank the whole site.
   ============================================================ */
"use strict";
/* ---------- boot ---------- */
try { render(); } catch (e) { console.error("CyberShield render failed:", e); }
try { saveProfile(); } catch (e) { console.error("CyberShield profile save failed:", e); }
try { checkAchievements(); } catch (e) { console.error("CyberShield achievements failed:", e); }
try { Guardian.init(); } catch (e) { console.error("Cyber Guardian failed to start:", e); }
