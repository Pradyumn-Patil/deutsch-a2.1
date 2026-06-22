# Deutsch A2.1 — Study folder

This directory holds study materials for the user's **SLI Abendkurs A2.1 (Montag & Mittwoch)** German course at Uni Freiburg, plus tools built to study for it. The user is an **A2 learner** (English is not their first language) — keep explanations simple.

## What's here
- **Numbered folders `1_` … `14_`** — one per lesson (chronological). Each has slides (`.pptx`), worksheets, `Hausaufgabe`, `Lösungen` (solutions), and vocab lists. Read PDFs with `pdftotext -layout`.
- **`00_Studienplan_Test-I.md`** — study guide: grammar cheat-sheets + 2-day plan.
- **`00_Test-Trainer.html`** — interactive offline trainer (open in a browser). Five tabs:
  - **Lernen** — grammar rules + 🇬🇧 English + 💡 hacks + 🎯 exam tips
  - **Üben** — section-wise drills (122 questions), graded instantly
  - **Prep-PDF** — the teacher's official "Wiederholungsspiel" prep set (Aufgaben 1–49, 26 task-blocks), graded
  - **Test** — combined exam (a separate 45 questions)
  - **Schreiben** — Textproduktion (writing) practice + Korrektur-Checkliste + Bausteine
- **`00_Loesungen_Schreiben_und_Prep-PDF.pdf`** (+ `.html`) — printable **solved answer booklet** (read offline, no need to run the trainer). Focused on the **Schreiben** model answers and the fully-**solved Prep-PDF** set (green = answer, ✓ = correct MC choice, ⚠️ = common mistake). Regenerate from the trainer data with `node 00_gen-Loesungen.cjs` (uses Playwright/Chromium to extract the `PREP`/`THEMES` arrays and print to PDF).
- **`STUDY-TUTOR.md`** — grammar knowledge base + FAQ. **Read this when helping the user study.**

## Grammar topics (Test I)
Perfekt & Satzstellung · Nebensätze weil/dass/wenn · Modalverben im Präteritum · Verben + Objekte (Akkusativ/Dativ) · Komparativ/Superlativ + als/wie · Adjektivdeklination · reflexive Verben & Gefühle.

## How to help the user study
When they ask a grammar question:
- Explain **simply, German first with a short English gloss** in (parentheses).
- Use the **💡 hacks** from `STUDY-TUTOR.md`.
- Give a **correct example sentence**, then the rule. One point at a time.
- Point them to the right trainer tab: **Lernen** (understand) → **Üben** (drill that section) → **Test** (full exam).
- Be encouraging and concise.

**To start focused tutoring, the user can run `/study-german`.** They can also just ask grammar questions directly — this file gives you the context to help.
