/* Generate a print-ready SOLVED booklet (PDF + HTML) from 00_Test-Trainer.html
   Focused on: SCHREIBEN (writing model answers + checklist + building blocks)
   and the PREP-PDF Wiederholungsspiel practice set (all tasks solved). */
const { chromium } = require('/home/prada/.npm/_npx/705bc6b22212b352/node_modules/playwright');
const path = require('path');

const DIR = '/home/prada/code/uni/german';
const SRC = 'file://' + path.join(DIR, '00_Test-Trainer.html');
const OUT_HTML = path.join(DIR, '00_Loesungen_Schreiben_und_Prep-PDF.html');
const OUT_PDF  = path.join(DIR, '00_Loesungen_Schreiben_und_Prep-PDF.pdf');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.goto(SRC, { waitUntil: 'networkidle' });

  // Build the solved-document HTML inside the page, where all data + helpers live.
  const html = await page.evaluate(() => {
    const STYLE = document.querySelector('style').innerHTML;

    // --- helpers available in page: TOPICS, norm, PREP, THEMES ---
    const TODAY = '22.06.2026';

    // grab the two static Schreiben helper cards (checklist + building blocks) verbatim from the DOM
    const cards = document.querySelectorAll('#schreiben .card');
    const checklistCard = cards[1] ? cards[1].outerHTML : '';
    const phrasesCard   = cards[2] ? cards[2].outerHTML : '';

    const fillGap = (q) => {
      const parts = q.text.split('{}');
      let h = parts[0];
      for (let k = 0; k < q.answers.length; k++) {
        const list = q.answers[k];
        const canon = list[0];
        const alts = list.slice(1).filter(a => norm(a) !== norm(canon));
        h += '<span class="fill">' + canon + '</span>';
        if (alts.length) h += '<span class="alt"> (auch: ' + alts.join(' / ') + ')</span>';
        h += (parts[k + 1] || '');
      }
      return '<div class="gaptext">' + h + '</div>';
    };

    const mcSolved = (q) => {
      const opts = q.choices.map((c, ci) => {
        const ok = ci === q.correct;
        return '<div class="opt' + (ok ? ' ok' : '') + '">' +
          (ok ? '<b style="color:var(--green)">✓</b>' : '<span style="opacity:.35">○</span>') +
          '<span>' + c + '</span></div>';
      }).join('');
      return '<div class="prompt">' + q.q + '</div><div class="opts">' + opts + '</div>';
    };

    const openSolved = (q) =>
      '<div class="prompt">' + q.q + '</div>' +
      '<div class="muster"><span class="lbl">✓ Musterlösung <span class="eni">model answer</span></span>' +
      '<span class="txt">' + q.sol + '</span></div>';

    const card = (q) => {
      let inner = q.type === 'gap' ? fillGap(q) : q.type === 'mc' ? mcSolved(q) : openSolved(q);
      const ex = q.ex ? '<div class="exbox"><b>💡</b> ' + q.ex + '</div>' : '';
      const mistake = q.mistake
        ? '<div class="mymistake"><span class="ttl">⚠️ Häufiger Fehler · common mistake</span>' + q.mistake + '</div>'
        : '';
      return '<div class="q solved"><div class="meta"><span class="tag">' + (TOPICS[q.topic] || q.topic) +
        '</span></div>' + inner + mistake + ex + '</div>';
    };

    // ---- SCHREIBEN: model answers ----
    // Theme 5 (Gefühle) has no model in source -> build one from verified Aufgabe-49 patterns.
    const themesHTML = THEMES.map((th) => {
      let model = th.m;
      if (!model) {
        model = '<span class="lbl">📝 Musterbeispiel <span class="eni">model answer</span></span>' +
          '<span class="txt">Ich <b class="k">fühle mich</b> gerade gut und entspannt. Ich <b class="k">ärgere mich</b>, ' +
          '<b class="k">wenn</b> der Bus zu spät <b class="k">kommt</b>. Ich <b class="k">freue mich</b>, ' +
          '<b class="k">wenn</b> ich meine Freunde und meine Familie <b class="k">treffe</b>. Manchmal ' +
          '<b class="k">fürchte ich mich</b>, <b class="k">wenn</b> ich allein im Dunkeln <b class="k">bin</b>.</span>' +
          '<span class="tag">🏅 Grammatik drin: reflexive Verben (mich) · wenn-Sätze (Verb am Ende) · fühlen/ärgern/freuen/fürchten</span>';
      }
      return '<div class="q solved"><div class="meta"><span class="tag">Thema</span></div>' +
        '<div class="prompt"><b>' + th.t + '</b></div>' +
        '<div id="thePrompt" style="margin-bottom:12px">' + th.p + '</div>' +
        '<div class="muster">' + model + '</div></div>';
    }).join('');

    // ---- PREP-PDF: all tasks solved, in order ----
    const prepHTML = PREP.map(card).join('');

    const PRINT_CSS = `
      @page{ size:A4; margin:13mm 12mm 15mm; }
      @media print{
        a[href]:after{content:""}
      }
      body{ background:var(--paper); background-image:none; font-size:14.5px; line-height:1.55; }
      .wrap{ max-width:none; margin:0; padding:0 4px 10px; }
      .q,.card,.muster,.topic{ box-shadow:none !important; }
      .q{ border-width:2px; padding:14px 16px; margin-bottom:13px; break-inside:avoid; page-break-inside:avoid; }
      .q .meta{ margin-bottom:8px; }
      .muster,.mymistake,.exbox,.opts{ break-inside:avoid; }
      .prompt{ font-size:16px; margin-bottom:9px; }
      .gaptext{ font-size:16px; line-height:1.95; }
      .fill{ font-family:var(--mono); font-weight:700; color:var(--green);
             border-bottom:2.5px solid var(--green); padding:0 4px; background:rgba(60,122,75,.08); }
      .alt{ font-family:var(--mono); font-size:.78em; color:var(--ink-soft); }
      .opt{ padding:7px 12px; gap:9px; }
      .opt.ok{ background:#e7f1e9; border-color:var(--green); }
      .exbox{ background:#fdf3d6; border-left:5px solid var(--yellow); padding:9px 13px; margin-top:10px;
              font-size:13.5px; line-height:1.5; }
      .exbox b{ color:#9a6b12; }
      .muster{ margin:4px 0 0; }
      /* .q .tag (blue/white/uppercase) was leaking onto the green model-answer's grammar tag -> reset it */
      .muster .tag{ background:transparent !important; color:var(--ink-soft) !important; display:block;
        margin-top:9px; padding:0; font-family:var(--mono); font-size:12px; font-style:normal;
        letter-spacing:0; text-transform:none; line-height:1.5; }
      .muster .lbl{ background:transparent !important; }
      .cover{ border:3px solid var(--ink); background:var(--paper-2); padding:26px 26px 22px; margin:6px 0 26px;
              break-inside:avoid; }
      .cover .kick{ font-family:var(--mono); font-size:12px; letter-spacing:.24em; text-transform:uppercase;
                    color:var(--red); font-weight:700; }
      .cover h1{ font-family:var(--disp); font-weight:800; font-size:40px; line-height:1; margin:8px 0 6px; }
      .cover h1 em{ font-style:normal; color:var(--red); }
      .cover p{ color:var(--ink-soft); font-style:italic; max-width:46em; }
      .cover .pills{ display:flex; flex-wrap:wrap; gap:8px; margin-top:14px; }
      .cover .pill{ font-family:var(--mono); font-size:11.5px; font-weight:700; text-transform:uppercase;
                    border:2.5px solid var(--ink); padding:5px 10px; background:var(--paper); box-shadow:none; }
      .cover .pill.hot{ background:var(--red); color:#fff; }
      .secband{ font-family:var(--disp); font-weight:800; font-size:26px; margin:30px 0 4px;
                border-bottom:4px solid var(--ink); padding-bottom:6px; break-after:avoid; page-break-after:avoid; }
      .secband .num{ color:var(--red); }
      .seclead{ color:var(--ink-soft); font-style:italic; margin:0 0 18px; max-width:46em; }
      .pagebreak{ break-before:page; page-break-before:always; }
      .checklist input,.phrases ~ *{}
      .card{ border-width:2px; padding:16px 18px; }
      footer{ margin-top:26px; }
    `;

    const body = `
      <div class="wrap">
        <div class="cover">
          <div class="kick">Deutsch A2.1 · Test I · Lösungen</div>
          <h1>Schreiben &amp; <em>Prep-PDF</em><br>Lösungsheft</h1>
          <p>Alle Musterlösungen zum Lesen — du musst die HTML-Datei nicht mehr öffnen.
             <span class="eni" style="display:block;margin-top:4px">🇬🇧 All model answers to read — no need to open the HTML trainer. Focus: the writing part &amp; the official Prep-PDF practice set.</span></p>
          <div class="pills">
            <span class="pill hot">★ Test: Montag ${TODAY}</span>
            <span class="pill">Textproduktion</span>
            <span class="pill">Prep-PDF · ${PREP.length} Aufgaben-Blöcke</span>
          </div>
        </div>

        <div class="secband"><span class="num">A ·</span> Schreiben — Textproduktion</div>
        <p class="seclead">Im Test schreibst du einen kurzen Text (¼–½ Seite). Hier sind alle Themen mit einem Musterbeispiel,
           danach die Korrektur-Checkliste und nützliche Bausteine.
           <span class="eni">🇬🇧 Pick a theme, copy the patterns, then self-check with the list.</span></p>
        ${themesHTML}
        ${checklistCard}
        ${phrasesCard}

        <div class="secband pagebreak"><span class="num">B ·</span> Prep-PDF — Wiederholungsspiel (gelöst)</div>
        <p class="seclead">Die Original-Aufgaben aus dem »Wiederholungsspiel« deiner Lehrerin (ILIAS), in genau der Reihenfolge,
           jetzt komplett gelöst. <span class="fill">Grün</span> = richtige Antwort, ✓ = richtige Wahl, ⚠️ = typischer Fehler den du vermeiden willst.
           <span class="eni">🇬🇧 The official prep set, fully solved — green = the answer, ✓ = correct choice, ⚠️ = a common mistake to avoid.</span></p>
        ${prepHTML}

        <footer>Lösungsheft aus deinem Test-Trainer · <b>Du schaffst das!</b> 🍀 · ${TODAY}</footer>
      </div>`;

    return '<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8">' +
      '<title>Lösungen · Schreiben &amp; Prep-PDF · Deutsch A2.1</title>' +
      '<link rel="preconnect" href="https://fonts.googleapis.com">' +
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
      '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">' +
      '<style>' + STYLE + '</style><style>' + PRINT_CSS + '</style></head><body>' + body + '</body></html>';
  });

  const fs = require('fs');
  fs.writeFileSync(OUT_HTML, html, 'utf8');

  // Render the solved HTML to PDF
  const page2 = await browser.newPage();
  await page2.goto('file://' + OUT_HTML, { waitUntil: 'networkidle' });
  try { await page2.evaluate(() => document.fonts && document.fonts.ready); } catch (e) {}
  await page2.pdf({
    path: OUT_PDF,
    format: 'A4',
    printBackground: true,
    margin: { top: '13mm', right: '12mm', bottom: '15mm', left: '12mm' },
  });

  await browser.close();

  // quick stats
  const counts = await (async () => {
    const b2 = await chromium.launch(); const p = await b2.newPage();
    await p.goto(SRC, { waitUntil: 'domcontentloaded' });
    const c = await p.evaluate(() => ({
      prep: PREP.length,
      prepGap: PREP.filter(q => q.type === 'gap').length,
      prepMc: PREP.filter(q => q.type === 'mc').length,
      prepOpen: PREP.filter(q => q.type === 'open').length,
      prepMistake: PREP.filter(q => q.mistake).length,
      themes: THEMES.length,
      themesWithModel: THEMES.filter(t => t.m).length,
    }));
    await b2.close(); return c;
  })();

  console.log('HTML bytes:', fs.statSync(OUT_HTML).size);
  console.log('PDF  bytes:', fs.statSync(OUT_PDF).size);
  console.log('counts:', JSON.stringify(counts));
  if (errors.length) console.log('PAGE ERRORS:', errors.join(' | '));
  else console.log('no page errors');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
