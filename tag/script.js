      
      const SLT_MOTION = {
        ready: false,
        mq: window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null,
        ease: "cubic-bezier(0.22, 0.7, 0.2, 1)",
        enterMs: 260,
        exitMs: 200,
        on() { return this.ready && !(this.mq && this.mq.matches) && typeof Element.prototype.animate === "function"; }
      };
      
      function sltOnDone(a, ms, fn) {
        let called = false;
        const run = () => { if (called) return; called = true; fn(); };
        a.onfinish = run;
        setTimeout(run, ms + 150);
      }
      const sltBoxStates = new WeakMap();
      function sltBoxState(box) {
        let s = sltBoxStates.get(box);
        if (!s) { s = { anim: null, want: null, token: 0 }; sltBoxStates.set(box, s); }
        return s;
      }
      
      function sltBoxCancel(box) {
        const s = box && sltBoxStates.get(box);
        if (!s) return;
        s.token++;
        if (s.anim) { try { s.anim.cancel(); } catch (e) {  } s.anim = null; }
        s.want = null;
        box.style.overflow = "";
        box.style.boxSizing = "";
      }
      
      function sltBoxSnapshot(box, s) {
        const h = box.getBoundingClientRect().height;
        if (!s.anim) return { h, op: 1, edge: null };
        const cs = getComputedStyle(box), n = (v) => parseFloat(v) || 0;
        const op = parseFloat(cs.opacity);
        return { h, op: isNaN(op) ? 1 : op, edge: { paddingTop: n(cs.paddingTop) + "px", paddingBottom: n(cs.paddingBottom) + "px", borderTopWidth: n(cs.borderTopWidth) + "px", borderBottomWidth: n(cs.borderBottomWidth) + "px" } };
      }
      const SLT_EDGE_ZERO = { paddingTop: "0px", paddingBottom: "0px", borderTopWidth: "0px", borderBottomWidth: "0px" };
      
      function sltBoxRun(box, s, from, to, fromOp, toOp, fromEdge, done) {
        const token = ++s.token;
        const lift = (op) => "translateY(" + -6 * (1 - op) + "px)";
        box.style.overflow = "hidden";
        box.style.boxSizing = "border-box";
        const a = box.animate(
          [
            Object.assign({ height: from + "px", opacity: fromOp, transform: lift(fromOp) }, fromEdge || (toOp ? SLT_EDGE_ZERO : {})),
            Object.assign({ height: to + "px", opacity: toOp, transform: lift(toOp) }, toOp ? {} : SLT_EDGE_ZERO)
          ],
          { duration: toOp ? SLT_MOTION.enterMs : SLT_MOTION.exitMs, easing: SLT_MOTION.ease, fill: toOp ? "none" : "forwards" }
        );
        s.anim = a;
        sltOnDone(a, toOp ? SLT_MOTION.enterMs : SLT_MOTION.exitMs, () => {
          if (s.token !== token || s.anim !== a) return; 
          s.anim = null;
          s.want = null;
          if (done) done();
          box.style.overflow = "";
          box.style.boxSizing = "";
          try { a.cancel(); } catch (e) {  } 
        });
      }
      
      function sltBoxEnter(box) {
        if (!box || !SLT_MOTION.on()) return;
        const s = sltBoxState(box);
        let from = 0, fromOp = 0, edge = null;
        if (s.anim) {
          const sn = sltBoxSnapshot(box, s);
          from = sn.h; fromOp = sn.op; edge = sn.edge;
          s.anim.cancel(); s.anim = null; s.token++;
        }
        box.style.overflow = "";
        box.style.boxSizing = "";
        const to = box.getBoundingClientRect().height;
        if (to < 1) { s.want = null; return; }
        s.want = true;
        sltBoxRun(box, s, from, to, fromOp, 1, edge, null);
      }
      
      function sltBoxExit(box, done) {
        if (!box) { if (done) done(); return; }
        if (!box.isConnected || !SLT_MOTION.on()) { sltBoxCancel(box); if (done) done(); return; }
        const s = sltBoxState(box);
        const sn = sltBoxSnapshot(box, s);
        if (sn.h < 1) { sltBoxCancel(box); if (done) done(); return; }
        if (s.anim) { s.anim.cancel(); s.anim = null; }
        s.token++;
        s.want = false;
        sltBoxRun(box, s, sn.h, 0, sn.op, 0, sn.edge, done);
      }
      
      function sltSetRegion(el, show) {
        if (!el) return;
        show = !!show;
        const s = sltBoxState(el);
        const logical = s.want !== null ? s.want : !el.hidden;
        if (logical === show) return;
        if (!SLT_MOTION.on()) { sltBoxCancel(el); el.hidden = !show; return; }
        if (show) { el.hidden = false; sltBoxEnter(el); }
        else sltBoxExit(el, () => { el.hidden = true; });
      }
      
      function sltDetailsToggle(det) {
        const sum = det.querySelector(":scope > summary");
        const body = Array.from(det.children).find((c) => c !== sum);
        const s = body ? sltBoxState(body) : null;
        const open = s && s.want !== null ? s.want : det.open;
        const want = !open;
        det.dataset.sltOpen = want ? "1" : "0";
        if (!body || !SLT_MOTION.on()) { if (body) sltBoxCancel(body); det.open = want; return; }
        if (want) { det.open = true; sltBoxEnter(body); }
        else sltBoxExit(body, () => { det.open = false; });
      }
      
      const sltEnterAnims = new WeakMap();
      function sltEnter(el, keyframes) {
        if (!el || !SLT_MOTION.on()) return;
        const prev = sltEnterAnims.get(el);
        if (prev) prev.cancel();
        const a = el.animate(keyframes || [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: SLT_MOTION.ease });
        sltEnterAnims.set(el, a);
        a.onfinish = () => { if (sltEnterAnims.get(el) === a) sltEnterAnims.delete(el); };
      }
      const sltPulse = (el) => sltEnter(el, [{ opacity: 0.45 }, { opacity: 1 }]);

      
      const sltNoteAnims = new WeakMap();
      function sltPlainNote(p) {
        if (!p.dataset.text) p.dataset.text = p.textContent.replace(/\s+/g, " ").trim();
        if (p.textContent !== p.dataset.text) p.textContent = p.dataset.text;
      }
      function sltWordsReveal(p) {
        sltPlainNote(p);
        const words = p.dataset.text.split(" ");
        const step = Math.max(6, Math.min(22, Math.round(360 / words.length)));
        const frag = document.createDocumentFragment();
        words.forEach((w, i) => {
          const s = document.createElement("span");
          s.className = "slt-w";
          s.style.animationDelay = i * step + "ms";
          s.textContent = w;
          frag.appendChild(s);
          if (i < words.length - 1) frag.appendChild(document.createTextNode(" "));
        });
        p.replaceChildren(frag);
      }
      function sltNoteSwap(wrap, key) {
        if (!wrap || wrap.dataset.state === key) return; 
        const first = wrap.dataset.state === undefined;
        wrap.dataset.state = key;
        const notes = Array.from(wrap.querySelectorAll("[data-note]"));
        const next = notes.find((n) => n.dataset.note === key) || null;
        const prev = sltNoteAnims.get(wrap);
        if (first || !SLT_MOTION.on()) {
          if (prev) { prev.cancel(); sltNoteAnims.delete(wrap); wrap.style.overflow = ""; }
          notes.forEach((n) => { sltPlainNote(n); n.hidden = n !== next; });
          return;
        }
        const from = wrap.getBoundingClientRect().height; 
        if (prev) { prev.cancel(); sltNoteAnims.delete(wrap); wrap.style.overflow = ""; }
        notes.forEach((n) => { n.hidden = n !== next; if (n !== next) sltPlainNote(n); });
        if (next) sltWordsReveal(next);
        const to = wrap.getBoundingClientRect().height;
        if (Math.abs(to - from) > 0.5) {
          wrap.style.overflow = "hidden";
          const a = wrap.animate([{ height: from + "px" }, { height: to + "px" }], { duration: 220, easing: SLT_MOTION.ease });
          sltNoteAnims.set(wrap, a);
          sltOnDone(a, 220, () => { if (sltNoteAnims.get(wrap) === a) { sltNoteAnims.delete(wrap); wrap.style.overflow = ""; } });
        }
      }

      const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
      const normHex = (s, withHash = true) => {
        s = (s || "").trim();
        if (!s) return withHash ? "#FFFFFF" : "FFFFFF";
        s = s.replace(/^#/, "").replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
        if (s.length === 3) s = s.split("").map((c) => c + c).join("");
        if (s.length < 6) s = (s + "FFFFFF").slice(0, 6);
        return (withHash ? "#" : "") + s.toUpperCase();
      };
      const hexToRgb = (h) => {
        h = normHex(h, true).slice(1);
        return {
          r: parseInt(h.slice(0, 2), 16),
          g: parseInt(h.slice(2, 4), 16),
          b: parseInt(h.slice(4, 6), 16)
        };
      };
      const rgbToHex = ({ r, g, b }) =>
        "#" +
        [r, g, b]
          .map((x) => clamp(x | 0, 0, 255).toString(16).padStart(2, "0"))
          .join("")
          .toUpperCase();
      const lerp = (a, b, t) => a + (b - a) * t;
      const lerpColor = (h1, h2, t) => {
        const c1 = hexToRgb(h1),
          c2 = hexToRgb(h2);
        return rgbToHex({
          r: lerp(c1.r, c2.r, t),
          g: lerp(c1.g, c2.g, t),
          b: lerp(c1.b, c2.b, t)
        });
      };

      function sanitizeTagText(str) {
        if (!str) return "";
        const out = [];
        for (const ch of str) {
          const cp = ch.codePointAt(0);
          if (cp === 0xfe0e || cp === 0xfe0f) continue;
          if (cp === 0x200d || cp === 0x200b || cp === 0x200c) continue;

          if (cp === 0x00a0) {
            out.push(" ");
            continue;
          }

          out.push(ch);
        }
        return out.join("");
      }

      function stripTmpMarkup(str) {
        return String(str || "")
          .replace(/<br\s*\/?>/gi, " ")
          .replace(/<space\s*=\s*[^>]+>/gi, " ")
          .replace(/<pos\s*=\s*[^>]+>/gi, "")
          .replace(
            /<\/?(?:align|allcaps|b|color|cspace|font|i|indent|line-height|link|lowercase|margin|mark|mspace|nobr|rotate|s|size|smallcaps|sub|sup|u|uppercase|voffset|width)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^>]+))?>/gi,
            ""
          );
      }

      function splitTagGlyphs(str) {
        const glyphs = [];
        for (const ch of str || "") {
          if (ch.codePointAt(0) === 0xfe0e && glyphs.length) {
            glyphs[glyphs.length - 1] += ch;
          } else {
            glyphs.push(ch);
          }
        }
        return glyphs;
      }

      function isTagSpaceGlyph(glyph) {
        return /^\s+$/.test(glyph || "");
      }

      const previewFontMap = {
        "": "",
        "BROOK SDF": '"Press Start 2P", Impact, "Arial Black", system-ui, sans-serif',
        BROOK: '"Press Start 2P", Impact, "Arial Black", system-ui, sans-serif',
        "VCR SDF": '"VT323", "Share Tech Mono", "Courier New", monospace',
        "Barlow-Black SDF": '"Barlow", "Arial Black", Arial, system-ui, sans-serif',
        "Barlow-BoldItalic SDF": '"Barlow", Arial, system-ui, sans-serif',
        "Barlow-Light SDF": '"Barlow", "Segoe UI Light", "Segoe UI", Arial, system-ui, sans-serif',
        "CONSOLA SDF": '"Roboto Mono", Consolas, "Courier New", monospace',
        "DIGITAL-7 SDF": '"Orbitron", "Share Tech Mono", "Lucida Console", monospace',
        "DIN_Pro_Bold_700 SDF": '"Rajdhani", "Arial Narrow", Arial, system-ui, sans-serif',
        "LiberationSans SDF": '"Liberation Sans", Arial, system-ui, sans-serif',
        "NotoSansJP-Regular SDF": '"Noto Sans JP", "Yu Gothic", Meiryo, system-ui, sans-serif',
        "OCRAEXT SDF": '"Share Tech Mono", "OCR A Extended", Consolas, "Courier New", monospace'
      };

      function previewFontCss(fontName) {
        const family = previewFontMap[fontName] || "";
        if (!family) return "";
        let css = `display:inline-block;font-family:${family};`;
        switch (fontName) {
          case "VCR SDF":
            css += "font-size:1.08em;letter-spacing:0.08em;font-weight:700;font-variant:small-caps;";
            break;
          case "Barlow-Black SDF":
            css += "font-weight:900;letter-spacing:0.01em;transform:scaleX(1.08);text-transform:uppercase;";
            break;
          case "Barlow-BoldItalic SDF":
            css += "font-weight:800;font-style:italic;letter-spacing:0.03em;transform:skewX(-9deg);";
            break;
          case "Barlow-Light SDF":
            css += "font-weight:300;letter-spacing:0.1em;opacity:0.92;";
            break;
          case "BROOK SDF":
          case "BROOK":
            css += "font-weight:900;letter-spacing:0.08em;text-transform:uppercase;";
            break;
          case "CONSOLA SDF":
            css += "font-weight:700;letter-spacing:0.02em;";
            break;
          case "DIGITAL-7 SDF":
            css += "font-weight:700;letter-spacing:0.12em;transform:scaleX(0.76);";
            break;
          case "DIN_Pro_Bold_700 SDF":
            css += "font-weight:800;letter-spacing:0.04em;transform:scaleX(0.82);";
            break;
          case "LiberationSans SDF":
            css += "font-weight:500;letter-spacing:0;";
            break;
          case "NotoSansJP-Regular SDF":
            css += "font-weight:700;letter-spacing:0.01em;";
            break;
          case "OCRAEXT SDF":
            css += "font-size:0.78em;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;transform:scaleX(1.08);";
            break;
          default:
            break;
        }
        return css;
      }

      function previewMaterialCss(materialName) {
        return "";
      }

      const nameInput = document.getElementById("ntg-name");
      const playerNameInput = document.getElementById("ntg-player-name");
      const modRadios = document.querySelectorAll('input[name="ntg-mod"]');
      const modeRadios = document.querySelectorAll('input[name="ntg-mode"]');
      const friendCode = document.getElementById("ntg-fc");
      const fontSelect = document.getElementById("ntg-font");
      const materialSelect = document.getElementById("ntg-material");
      const sizeSelect = document.getElementById("ntg-size");
      const iconPicker = document.getElementById("ntg-icon-picker");
      const iconSearch = document.getElementById("ntg-icon-search");
      const iconEmpty = document.getElementById("ntg-icon-empty");
      const gradientPresetWrap = document.getElementById("ntg-gradient-preset-wrap");
      const gradientPresetsEl = document.getElementById("ntg-gradient-presets");
      const advancedList = document.getElementById("ntg-advanced-list");
      const advancedSelectionNote = document.getElementById("ntg-advanced-selection-note");
      const advancedWrapCopy = document.getElementById("ntg-advanced-wrap-copy");
      const advancedClear = document.getElementById("ntg-advanced-clear");
      const advancedClearAll = document.getElementById("ntg-advanced-clear-all");
      const advancedHighlightHex = document.getElementById("ntg-advanced-highlight-hex");
      const advancedHighlightColor = document.getElementById("ntg-advanced-highlight-color");
      const advancedHighlightAlpha = document.getElementById("ntg-advanced-highlight-alpha");
      const advancedSoftAlpha = document.getElementById("ntg-advanced-soft-alpha");
      const advancedOffset = document.getElementById("ntg-advanced-offset");
      const advancedSize = document.getElementById("ntg-advanced-size");
      const advancedRotate = document.getElementById("ntg-advanced-rotate");
      const advancedCspace = document.getElementById("ntg-advanced-cspace");
      const advancedMspace = document.getElementById("ntg-advanced-mspace");
      const advancedStretch = document.getElementById("ntg-advanced-stretch");
      const advancedSquash = document.getElementById("ntg-advanced-squash");

      const ehrPerms = document.getElementById("ntg-ehr-perms");
      const tonePerms = document.getElementById("ntg-tone-perms");
      const trailWrap = document.getElementById("ntg-trail-wrap");

      const mainConfig = document.getElementById("ntg-main-config");
      const lotusConfig = document.getElementById("ntg-lotus-config");

      const solidWrap = document.getElementById("ntg-solid-wrap");
      const solidHexIn = document.getElementById("ntg-solid-hex");
      const solidColIn = document.getElementById("ntg-solid-color");

      const gradWrap = document.getElementById("ntg-grad-wrap");
      const stopCount = document.getElementById("ntg-stopcount");
      const stopsEl = document.getElementById("ntg-stops");
      const prevEl = document.getElementById("ntg-preview");
      const btnAdd = document.getElementById("ntg-add");
      const btnRem = document.getElementById("ntg-rem");
      const btnRand = document.getElementById("ntg-rand");

      const outEl = document.getElementById("ntg-out");
      const visEl = document.getElementById("ntg-visual");
      const lotusPreviewWrap = document.getElementById("ntg-lotus-preview-wrap");
      const pvGeneric = document.getElementById("slt-pv-generic");
      const gradCat = document.getElementById("slt-cat-gradients");
      const sltTrailNotes = document.getElementById("slt-trail-notes");
      const sltLastStopNotes = document.getElementById("slt-laststop-notes");
      const defaultPresetsPanel = document.querySelector(".default-presets");
      const lotusVis = document.getElementById("ntg-lotus-visual");
      const lotusUpperLine = document.getElementById("ntg-lotus-upper-line");
      const lotusNameLine = document.getElementById("ntg-lotus-name-line");
      const lotusLowerLine = document.getElementById("ntg-lotus-lower-line");

      const payloadEl = document.getElementById("ntg-payload");
      const tohoInstructions = document.getElementById("ntg-toho-instructions");
      const dlBtn = document.getElementById("ntg-download");
      const lotusDlBtn = document.getElementById("ntg-lotus-download");
      const defaultTagPresetList = document.getElementById("ntg-default-tag-presets");
      const defaultColorPresetList = document.getElementById("ntg-default-color-presets");
      const customPresetText = document.getElementById("ntg-custom-preset-text");
      const customPresetAdd = document.getElementById("ntg-custom-preset-add");
      const presetUseTextBtn = document.getElementById("ntg-preset-use-text");
      const presetStyleCurrentBtn = document.getElementById("ntg-preset-style-current");
      const presetRandomizeBtn = document.getElementById("ntg-preset-randomize");
      const nameResetBtn = document.getElementById("ntg-name-reset");

      const trailEnabled = document.getElementById("ntg-trail-enabled");
      const SLT_DEFAULT_FONT = "NotoSansJP-Regular SDF";
      const nameFontSelect = document.getElementById("ntg-name-font");
      const trailMemo = document.getElementById("ntg-trail-manual");
      const trailNote = document.getElementById("ntg-trail-note");
      const trailForceNote = document.getElementById("ntg-trail-force-note");
      
      if (nameFontSelect && fontSelect && nameFontSelect.options.length <= 1) {
        nameFontSelect.innerHTML = "";
        [...fontSelect.options].forEach((o) => nameFontSelect.add(new Option(o.text, o.value, false, o.value === "")));
      }
      const coloredNameEl = document.getElementById("ntg-colored-name");
      const trailHexInput = document.getElementById("ntg-trail-hex");
      const trailColorInput = document.getElementById("ntg-trail-color");

      const lotusUpperText = document.getElementById("ntg-lotus-upper-text");
      const lotusUpperSize = document.getElementById("ntg-lotus-upper-size");
      const lotusNameText = document.getElementById("ntg-lotus-name-text");
      const lotusNameSize = document.getElementById("ntg-lotus-name-size");
      const lotusLowerText = document.getElementById("ntg-lotus-lower-text");
      const lotusLowerSize = document.getElementById("ntg-lotus-lower-size");

      const lotusPrefixText = document.getElementById("ntg-lotus-prefix-text");
      const lotusPrefixColor = document.getElementById("ntg-lotus-prefix-color");
      const lotusPrefixColorPick = document.getElementById(
        "ntg-lotus-prefix-colorpick"
      );
      const lotusPrefixSize = document.getElementById("ntg-lotus-prefix-size");
      const lotusPrefixSpaceRadios = document.querySelectorAll(
        'input[name="ntg-lotus-prefix-space"]'
      );

      const lotusSuffixText = document.getElementById("ntg-lotus-suffix-text");
      const lotusSuffixColor = document.getElementById("ntg-lotus-suffix-color");
      const lotusSuffixColorPick = document.getElementById(
        "ntg-lotus-suffix-colorpick"
      );
      const lotusSuffixSize = document.getElementById("ntg-lotus-suffix-size");
      const lotusSuffixSpaceRadios = document.querySelectorAll(
        'input[name="ntg-lotus-suffix-space"]'
      );

      const lotusStopCount = document.getElementById("ntg-lotus-stopcount");
      const lotusStopsEl = document.getElementById("ntg-lotus-stops");
      const lotusPrevEl = document.getElementById("ntg-lotus-grad-preview");
      const lotusAddBtn = document.getElementById("ntg-lotus-add");
      const lotusRemBtn = document.getElementById("ntg-lotus-rem");
      const lotusRandBtn = document.getElementById("ntg-lotus-rand");
      const lotusTargetRadios = document.querySelectorAll(
        'input[name="ntg-lotus-target"]'
      );

      const currentMode = () =>
        [...modeRadios].find((r) => r.checked)?.value || "solid";
      const currentMod = () =>
        [...modRadios].find((r) => r.checked)?.value || "ehr";
      const currentLotusTarget = () =>
        [...lotusTargetRadios].find((r) => r.checked)?.value || "upper";

      function syncVisibility() {
        const m = currentMod();
        sltSetRegion(ehrPerms, m === "ehr");
        sltSetRegion(tonePerms, m === "tone");
        trailWrap.hidden = !["ehr", "tone", "toho"].includes(m);
        sltSetRegion(tohoInstructions, m === "toho");
        const wasLotus = !lotusConfig.hidden;
        mainConfig.hidden = m === "lotus";
        lotusConfig.hidden = m !== "lotus";
        if (wasLotus !== (m === "lotus")) sltEnter(m === "lotus" ? lotusConfig : mainConfig);
        if (pvGeneric) pvGeneric.hidden = m === "lotus"; 
        if (defaultPresetsPanel) defaultPresetsPanel.hidden = m === "lotus";
        visEl.style.display = m === "lotus" ? "none" : "block";
        lotusPreviewWrap.style.display = m === "lotus" ? "block" : "none";
        lotusVis.style.display = m === "lotus" ? "block" : "none";
        dlBtn.style.display = m === "lotus" ? "none" : "inline-block";
        lotusDlBtn.style.display = m === "lotus" ? "inline-block" : "none";
      }

      modRadios.forEach((r) =>
        r.addEventListener("change", () => {
          syncVisibility();
          render();
        })
      );
      syncVisibility();

      function cleanHexDraft(value) {
        const raw = String(value || "").trim();
        const cleaned = raw.replace(/^#/, "").replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
        return cleaned ? "#" + cleaned.toUpperCase() : "";
      }

      function isCompleteHex(value) {
        const cleaned = String(value || "").replace(/^#/, "").replace(/[^0-9a-fA-F]/g, "");
        return cleaned.length === 3 || cleaned.length === 6;
      }

      function readHexValue(hexInput, picker, fallback = "#FFFFFF", withHash = true) {
        const draft = hexInput ? hexInput.value : "";
        const source = isCompleteHex(draft) ? draft : picker?.value || fallback;
        return normHex(source, withHash);
      }

      function wireHexPair(hexInput, picker, fallback, onChange) {
        if (!hexInput || !picker) return;
        hexInput.setAttribute("autocomplete", "off");
        hexInput.setAttribute("autocapitalize", "off");
        hexInput.setAttribute("spellcheck", "false");
        hexInput.addEventListener("input", () => {
          hexInput.value = cleanHexDraft(hexInput.value);
          if (isCompleteHex(hexInput.value)) picker.value = normHex(hexInput.value, true);
          onChange?.();
        });
        hexInput.addEventListener("blur", () => {
          const h = readHexValue(hexInput, picker, fallback, true);
          hexInput.value = h;
          picker.value = h;
          onChange?.();
        });
        picker.addEventListener("input", () => {
          const h = normHex(picker.value, true);
          hexInput.value = h;
          onChange?.();
        });
      }

      function applySizeTag(inner, sizeValue) {
        const size = String(sizeValue || "100%").trim();
        if (size === "100%" || size === "100") return inner;
        return `<size=${size}>${inner}</size>`;
      }

      function setColorMode(mode) {
        modeRadios.forEach((r) => (r.checked = r.value === mode));
        sltSetRegion(solidWrap, mode === "solid");
        sltSetRegion(gradCat, mode === "grad");
      }

      function syncMaterialControl(autoDefault = false) {
        if (!materialSelect) return "";
        const supportsMaterial = fontSelect.value === "VCR SDF";
        materialSelect.disabled = !supportsMaterial;
        if (supportsMaterial && autoDefault && !materialSelect.value) {
          materialSelect.value = "VCR Black Outline";
        }
        if (!supportsMaterial) {
          materialSelect.value = "";
        }
        return materialSelect.value || "";
      }

      const advancedTools = [
        { group: "Style", id: "italic", label: "I", key: "italic", mode: "toggle" },
        { group: "Style", id: "underline", label: "U", key: "underline", mode: "toggle" },
        { group: "Style", id: "sub", label: "Sub", key: "baseline", value: "sub", mode: "choice" },
        { group: "Style", id: "sup", label: "Sup", key: "baseline", value: "sup", mode: "choice" },
        { group: "Style", id: "selection-size", label: "Size", key: "size", value: "100%", mode: "value" },
        { group: "Case", id: "lowercase", label: "lower", key: "case", value: "lowercase", mode: "choice" },
        { group: "Case", id: "allcaps", label: "CAPS", key: "case", value: "allcaps", mode: "choice" },
        { group: "Motion", id: "raise", label: "Raise", key: "voffset", value: "0.25em", mode: "value" },
        { group: "Motion", id: "lower", label: "Lower", key: "voffset", value: "-0.25em", mode: "value" },
        { group: "Motion", id: "tilt-left", label: "Tilt -", key: "rotate", value: "-8", mode: "value" },
        { group: "Motion", id: "tilt-right", label: "Tilt +", key: "rotate", value: "8", mode: "value" },
        { group: "Spacing", id: "wide", label: "Wide", key: "cspace", value: "0.25", mode: "value" },
        { group: "Spacing", id: "tight", label: "Tight", key: "cspace", value: "-0.1", mode: "value" },
        { group: "Spacing", id: "fixed", label: "Fixed", key: "mspace", value: "0.8em", mode: "value" },
        { group: "Spacing", id: "stretch", label: "Stretch", key: "width", value: "120%", mode: "value" },
        { group: "Spacing", id: "squash", label: "Squash", key: "width", value: "80%", mode: "value" },
        { group: "Decor", id: "highlight", label: "Highlight", key: "mark", value: "#FF5F7E88", mode: "value" },
        { group: "Decor", id: "soft", label: "Soft", key: "alpha", value: "AA", mode: "value" },
        { group: "Layout", id: "nobr", label: "No wrap", key: "nobr", mode: "toggle" },
        { group: "Layout", id: "left", label: "Left", key: "align", value: "left", mode: "value" },
        { group: "Layout", id: "center", label: "Center", key: "align", value: "center", mode: "value" },
        { group: "Layout", id: "right", label: "Right", key: "align", value: "right", mode: "value" }
      ];

      const ADV_DEFAULTS = {
        italic: false,
        underline: false,
        baseline: "",
        size: "",
        case: "",
        voffset: "",
        rotate: "",
        cspace: "",
        mspace: "",
        width: "",
        mark: "",
        alpha: "",
        nobr: false,
        align: ""
      };

      let advancedStyle = {};
      Object.keys(ADV_DEFAULTS).forEach((key) => {
        advancedStyle[key] = [];
      });

      wireHexPair(solidHexIn, solidColIn, "#FFB6C1", render);
      wireHexPair(trailHexInput, trailColorInput, "#98FB98", render);
      wireHexPair(advancedHighlightHex, advancedHighlightColor, "#FF5F7E", render);
      trailEnabled?.addEventListener("change", render);
      nameFontSelect?.addEventListener("change", render);
      
      ehrPerms?.addEventListener("change", render);
      tonePerms?.addEventListener("change", render);
      tonePerms?.addEventListener("input", render);
      coloredNameEl?.addEventListener("change", render);

      const iconGroups = [
        {
                "name": "Combo Frames",
                "icons": [
                        "︻※︼",
                        "︽※︾",
                        "〈※〉",
                        "《※》",
                        "「※」",
                        "『※』",
                        "【※】",
                        "〘※〙",
                        "〚※〛"
                ]
        },
        {
                "name": "Stars / Decor",
                "icons": [
                        "✿",
                        "❀",
                        "❖",
                        "♨",
                        "乂",
                        "!?",
                        "¿",
                        "〶",
                        "★",
                        "☆",
                        "⁂",
                        "⁑",
                        "✽",
                        "〠",
                        "〆",
                        "♲",
                        "♳",
                        "♴",
                        "♵",
                        "♶",
                        "♷",
                        "♸",
                        "♹",
                        "♺",
                        "♼",
                        "♽",
                        "〱",
                        "〒"
                ]
        },
        {
                "name": "Cards / Sports",
                "icons": [
                        "⚽",
                        "⚾",
                        "♠",
                        "♣",
                        "♦",
                        "♥",
                        "♤",
                        "♧",
                        "♢",
                        "♡"
                ]
        },
        {
                "name": "Status / Symbols",
                "icons": [
                        "☯",
                        "✚",
                        "⚠",
                        "†",
                        "∞",
                        "✓",
                        "‡",
                        "☎",
                        "☏",
                        "℡",
                        "⌘",
                        "☖",
                        "☗",
                        "⌅",
                        "⌆",
                        "⌇",
                        "⌒",
                        "©",
                        "ƒ",
                        "Θ",
                        "®",
                        "№",
                        "℀",
                        "￥",
                        "〓",
                        "∮"
                ]
        },
        {
                "name": "Arrows",
                "icons": [
                        "☝",
                        "☞",
                        "☟",
                        "☜",
                        "↑",
                        "↓",
                        "→",
                        "←",
                        "↔",
                        "↕",
                        "⬆",
                        "↗",
                        "➡",
                        "↘",
                        "⬇",
                        "↙",
                        "⬅",
                        "↖",
                        "⤴",
                        "⤵",
                        "￩",
                        "￪",
                        "￫",
                        "￬",
                        "⇦",
                        "⇧",
                        "⇨",
                        "⇩",
                        "⇵",
                        "⇄",
                        "⇅",
                        "⇆",
                        "↹"
                ]
        },
        {
                "name": "Shapes",
                "icons": [
                        "•",
                        "○",
                        "◦",
                        "⦿",
                        "▲",
                        "▼",
                        "■",
                        "▢",
                        "▣",
                        "▤",
                        "▥",
                        "▦",
                        "▧",
                        "▨",
                        "▩",
                        "▪",
                        "▫",
                        "●",
                        "◐",
                        "◑",
                        "◒",
                        "◓",
                        "◯",
                        "◇",
                        "◈",
                        "▱",
                        "▶",
                        "◀",
                        "◉",
                        "◍",
                        "◎",
                        "⊗",
                        "⊙",
                        "〇",
                        "∅",
                        "⊕",
                        "⊖",
                        "⊘",
                        "·",
                        "｡",
                        "▀",
                        "▁",
                        "▂",
                        "▃",
                        "▄",
                        "▅",
                        "▆",
                        "▇",
                        "▉",
                        "▊",
                        "▋",
                        "█",
                        "▌",
                        "▐",
                        "▍",
                        "▎",
                        "▏",
                        "░",
                        "▒",
                        "▓",
                        "▔",
                        "◆",
                        "◣",
                        "◥",
                        "◤",
                        "◢",
                        "△",
                        "▽",
                        "▷",
                        "∆",
                        "⊿"
                ]
        },
        {
                "name": "Lines / Corners",
                "icons": [
                        "│",
                        "┃",
                        "╽",
                        "╿",
                        "╏",
                        "║",
                        "╎",
                        "┇",
                        "︱",
                        "┊",
                        "︳",
                        "┋",
                        "┆",
                        "╵",
                        "〡",
                        "〢",
                        "╹",
                        "╻",
                        "╷",
                        "〣",
                        "≡",
                        "﹏",
                        "﹌",
                        "﹋",
                        "╲",
                        "╱",
                        "〵",
                        "〳",
                        "`",
                        "‐",
                        "┐",
                        "└",
                        "┘",
                        "┌",
                        "├",
                        "┤",
                        "┬",
                        "┴",
                        "┼",
                        "╔",
                        "╗",
                        "╚",
                        "╝",
                        "╠",
                        "╣",
                        "╦",
                        "╩",
                        "╬",
                        "╭",
                        "╮",
                        "╯",
                        "╰",
                        "─",
                        "═"
                ]
        },
        {
                "name": "Brackets / Punctuation",
                "icons": [
                        "-",
                        "‒",
                        "–",
                        "—",
                        "―",
                        "‘",
                        "’",
                        "‚",
                        "“",
                        "”",
                        "„",
                        "‥",
                        "…",
                        "‧",
                        "′",
                        "″",
                        "‵",
                        "ʻ",
                        "ˇ",
                        "ˉ",
                        "ˊ",
                        "ˋ",
                        "˙",
                        "～",
                        "﹐",
                        "﹒",
                        "﹔",
                        "﹕",
                        "！",
                        "＃",
                        "＄",
                        "％",
                        "＆",
                        "＊",
                        "，",
                        "．",
                        "：",
                        "；",
                        "？",
                        "＠",
                        "、",
                        "。",
                        "〃",
                        "〝",
                        "〞",
                        "︰",
                        "‰",
                        "﹤",
                        "﹥"
                ]
        },
        {
                "name": "Music / Weather",
                "icons": [
                        "♩",
                        "♪",
                        "♫",
                        "♬",
                        "♭",
                        "♮",
                        "♯",
                        "°",
                        "ø",
                        "≠",
                        "☀",
                        "☁",
                        "☂",
                        "☃",
                        "☉",
                        "♁",
                        "℃",
                        "℉",
                        "㎎",
                        "㎏",
                        "㎜",
                        "㎝",
                        "㎞",
                        "㎡",
                        "㏄",
                        "㏎",
                        "㏑",
                        "㏒",
                        "㏕",
                        "♀",
                        "♂"
                ]
        },
        {
                "name": "Faces / Kana",
                "icons": [
                        "ヅ",
                        "ツ",
                        "㋡",
                        "웃",
                        "유",
                        "ü",
                        "Ü",
                        "シ",
                        "ッ",
                        "㋛",
                        "〲",
                        "〴"
                ]
        },
        {
                "name": "Letters",
                "icons": [
                        "θ",
                        "ð",
                        "ĩ",
                        "Ň",
                        "Ⓐ",
                        "Ⓑ",
                        "Ⓒ",
                        "Ⓓ",
                        "Ⓔ",
                        "Ⓕ",
                        "Ⓖ",
                        "Ⓗ",
                        "Ⓘ",
                        "Ⓙ",
                        "Ⓚ",
                        "Ⓛ",
                        "Ⓜ",
                        "Ⓝ",
                        "Ⓞ",
                        "Ⓟ",
                        "Ⓠ",
                        "Ⓡ",
                        "Ⓢ",
                        "Ⓣ",
                        "Ⓤ",
                        "Ⓥ",
                        "Ⓦ",
                        "Ⓧ",
                        "Ⓨ",
                        "Ⓩ",
                        "ⓐ",
                        "ⓑ",
                        "ⓒ",
                        "ⓓ",
                        "ⓔ",
                        "ⓕ",
                        "ⓖ",
                        "ⓗ",
                        "ⓘ",
                        "ⓙ",
                        "ⓚ",
                        "ⓛ",
                        "ⓜ",
                        "ⓝ",
                        "ⓞ",
                        "ⓟ",
                        "ⓠ",
                        "ⓡ",
                        "ⓢ",
                        "ⓣ",
                        "ⓤ",
                        "ⓥ",
                        "ⓦ",
                        "ⓧ",
                        "ⓨ",
                        "ⓩ"
                ]
        },
        {
                "name": "Numbers",
                "icons": [
                        "Ⅰ",
                        "Ⅱ",
                        "Ⅲ",
                        "Ⅳ",
                        "Ⅴ",
                        "Ⅵ",
                        "Ⅶ",
                        "Ⅷ",
                        "Ⅸ",
                        "Ⅹ",
                        "Ⅺ",
                        "Ⅻ",
                        "ⅰ",
                        "ⅱ",
                        "ⅲ",
                        "ⅳ",
                        "ⅴ",
                        "ⅵ",
                        "ⅶ",
                        "ⅷ",
                        "ⅸ",
                        "ⅹ",
                        "ⅺ",
                        "ⅻ",
                        "➀",
                        "➁",
                        "➂",
                        "➃",
                        "➄",
                        "➅",
                        "➆",
                        "➇",
                        "➈",
                        "➉",
                        "➊",
                        "➋",
                        "➌",
                        "➍",
                        "➎",
                        "➏",
                        "➐",
                        "➑",
                        "➒",
                        "➓",
                        "⓵",
                        "⓶",
                        "⓷",
                        "⓸",
                        "⓹",
                        "⓺",
                        "⓻",
                        "⓼",
                        "⓽",
                        "⓾",
                        "⓿",
                        "❶",
                        "❷",
                        "❸",
                        "❹",
                        "❺",
                        "❻",
                        "❼",
                        "❽",
                        "❾",
                        "❿",
                        "¹",
                        "²",
                        "³",
                        "⁴",
                        "⓪",
                        "①",
                        "②",
                        "③",
                        "④",
                        "⑤",
                        "⑥",
                        "⑦",
                        "⑧",
                        "⑨",
                        "⑩",
                        "⑪",
                        "⑫",
                        "⑬",
                        "⑭",
                        "⑮",
                        "⑯",
                        "⑰",
                        "⑱",
                        "⑲",
                        "⑳",
                        "⑴",
                        "⑵",
                        "⑶",
                        "⑷",
                        "⑸",
                        "⑹",
                        "⑺",
                        "⑻",
                        "⑼",
                        "⑽",
                        "⑾",
                        "⑿",
                        "⒀",
                        "⒁",
                        "⒂",
                        "⒃",
                        "⒄",
                        "⒅",
                        "⒆",
                        "⒇",
                        "⒈",
                        "⒉",
                        "⒊",
                        "⒋",
                        "⒌",
                        "⒍",
                        "⒎",
                        "⒏",
                        "⒐",
                        "⒑",
                        "⒒",
                        "⒓",
                        "⒔",
                        "⒕",
                        "⒖",
                        "⒗",
                        "⒘",
                        "⒙",
                        "⒚",
                        "⒛",
                        "㈠",
                        "㈡",
                        "㈢",
                        "㈣",
                        "㈤",
                        "㈥",
                        "㈦",
                        "㈧",
                        "㈨",
                        "㈩",
                        "㊀",
                        "㊁",
                        "㊂",
                        "㊃",
                        "㊄",
                        "㊅",
                        "㊆",
                        "㊇",
                        "㊈",
                        "㊉",
                        "０",
                        "１",
                        "２",
                        "３",
                        "４",
                        "５",
                        "６",
                        "７",
                        "８",
                        "９",
                        "¾",
                        "¼",
                        "%",
                        "℅"
                ]
        },
        {
                "name": "Math",
                "icons": [
                        "π",
                        "Σ",
                        "√",
                        "∫",
                        "∬",
                        "∭",
                        "∀",
                        "∂",
                        "∃",
                        "∈",
                        "∉",
                        "∊",
                        "∋",
                        "∏",
                        "∑",
                        "−",
                        "∓",
                        "∕",
                        "∝",
                        "∟",
                        "∠",
                        "∣",
                        "∥",
                        "∦",
                        "∧",
                        "∨",
                        "∩",
                        "∪",
                        "∴",
                        "∵",
                        "∶",
                        "∷",
                        "∽",
                        "≃",
                        "≅",
                        "≈",
                        "≌",
                        "≒",
                        "≢",
                        "≤",
                        "≥",
                        "≦",
                        "≧",
                        "≪",
                        "≫",
                        "≲",
                        "≳",
                        "≶",
                        "≷",
                        "⊂",
                        "⊃",
                        "⊄",
                        "⊅",
                        "⊆",
                        "⊇",
                        "⊊",
                        "⊋",
                        "⊥",
                        "⋚",
                        "⋛",
                        "⋯",
                        "﹢",
                        "﹣",
                        "＋",
                        "－",
                        "／",
                        "＝",
                        "÷",
                        "±"
                ]
        },
        {
                "name": "Badges / Emoji",
                "icons": [
                        "™",
                        "〰",
                        "🆗",
                        "🆕",
                        "🆙",
                        "🆒",
                        "🆓",
                        "🆖",
                        "🅿",
                        "🆑",
                        "🆘",
                        "🆚",
                        "🅰",
                        "🅱",
                        "🆎",
                        "🅾",
                        "♻",
                        "🆔"
                ]
        },
        {
                "name": "Other Working",
                "icons": [
                        "﹘",
                        "﹟",
                        "﹡",
                        "␣",
                        "⊠",
                        "╳",
                        "∇"
                ]
        }
];
      const iconChoices = iconGroups.flatMap((group) => group.icons);

      let gradStops = ["#B625F1", "#2970F8", "#00CFFF"];
      let gradStopPositions = evenStopPositions(gradStops.length);

      function evenStopPositions(count) {
        const safeCount = Math.max(parseInt(count || 0, 10), 1);
        if (safeCount === 1) return [0];
        return Array.from({ length: safeCount }, (_, idx) =>
          Math.round((idx * 100) / (safeCount - 1))
        );
      }

      function normalizeStopPositions(count, positions = gradStopPositions) {
        const fallback = evenStopPositions(count);
        return Array.from({ length: count }, (_, idx) =>
          clamp(parseInt(positions?.[idx] ?? fallback[idx], 10), 0, 100)
        );
      }

      function setGradientStops(colors, positions) {
        gradStops = colors.map((color) => normHex(color, true));
        gradStopPositions = normalizeStopPositions(
          gradStops.length,
          positions || evenStopPositions(gradStops.length)
        );
      }

      function gradientStopPairs(stops = gradStops, positions = gradStopPositions) {
        const colors = stops.map((c) => normHex(c, true));
        const pos = normalizeStopPositions(colors.length, positions);
        return colors
          .map((color, idx) => ({ color, pos: pos[idx], order: idx }))
          .sort((a, b) => a.pos - b.pos || a.order - b.order);
      }

      function gradientCss(stops = gradStops, positions = gradStopPositions) {
        return `linear-gradient(90deg, ${gradientStopPairs(stops, positions)
          .map((stop) => `${stop.color} ${stop.pos}%`)
          .join(", ")})`;
      }

      function colorAtGradientPosition(stops, positions, percent) {
        const pairs = gradientStopPairs(stops, positions);
        if (!pairs.length) return "#FFFFFF";
        const t = clamp(percent, 0, 100);
        if (t <= pairs[0].pos) return pairs[0].color;
        const last = pairs[pairs.length - 1];
        if (t >= last.pos) return last.color;
        for (let i = 0; i < pairs.length - 1; i++) {
          const a = pairs[i];
          const b = pairs[i + 1];
          if (t >= a.pos && t <= b.pos) {
            const span = Math.max(b.pos - a.pos, 0.0001);
            return lerpColor(a.color, b.color, (t - a.pos) / span);
          }
        }
        return last.color;
      }
      const defaultTagPresets = [
        {
          name: "Sussy Hearts",
          preview: "\u2665\u2022Sussy\u2665",
          text: "\u2665\u2022Sussy\u2665",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2665") {
                applyPresetIndexStyle(idx, { size: "58%", voffset: idx === 0 ? "0.44em" : "-0.28em" });
              } else if (glyph === "\u2022") {
                applyPresetIndexStyle(idx, { size: "34%", voffset: "0.25em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Star Lover",
          preview: "\u2661Lover\u2661",
          text: "\u2661Lover\u2661",
          font: "VCR SDF",
          material: "VCR Black Outline",
          size: "110%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2661") {
                applyPresetIndexStyle(idx, { size: "65%", voffset: idx === 0 ? "0.26em" : "-0.18em", rotate: idx === 0 ? "-10" : "10" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { cspace: "0.1", underline: true });
              }
            });
          }
        },
        {
          name: "Flower Bait",
          preview: "\u273fBait\u273f",
          text: "\u273fBait\u273f",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u273f") {
                applyPresetIndexStyle(idx, { size: "64%", voffset: idx === 0 ? "0.3em" : "-0.24em", rotate: idx === 0 ? "-8" : "8" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, {
                  italic: true,
                  rotate: idx % 2 ? "4" : "-4",
                  voffset: idx % 2 ? "0.06em" : "-0.04em"
                });
              }
            });
          }
        },
        {
          name: "Free Kill",
          preview: "\u2661Free Kill",
          text: "\u2661Free Kill",
          font: "VCR SDF",
          material: "VCR Black Outline",
          size: "100%",
          style(glyphs) {
            applyPresetIndexStyle(0, { size: "58%", voffset: "0.26em" });
            applyPresetRangeStyle(1, glyphs.length, { underline: true, cspace: "0.06" });
            applyPresetRangeStyle(6, glyphs.length, { size: "82%" });
          }
        },
        {
          name: "Moon Sussy",
          preview: "\u2600 Sussy \u2606",
          text: "\u2600 Sussy \u2606",
          font: "Barlow-Black SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2600" || glyph === "\u2606") {
                applyPresetIndexStyle(idx, { size: "72%", voffset: "0.18em", rotate: glyph === "\u2600" ? "-12" : "12" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { cspace: "0.12" });
              }
            });
          }
        },
        {
          name: "Bloom Lover",
          preview: "\u273fLover\u2661",
          text: "\u273fLover\u2661",
          font: "OCRAEXT SDF",
          material: "",
          size: "90%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u273f") {
                applyPresetIndexStyle(idx, { size: "55%", voffset: "0.32em", rotate: "-8" });
              } else if (glyph === "\u2661") {
                applyPresetIndexStyle(idx, { size: "62%", voffset: "-0.2em", rotate: "8" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { cspace: "0.14" });
              }
            });
          }
        },
        {
          name: "Lil Bean",
          preview: "\u2661Lil Bean\u2661",
          text: "\u2661Lil Bean\u2661",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2661") {
                applyPresetIndexStyle(idx, { size: "60%", voffset: idx === 0 ? "0.42em" : "-0.26em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Sussy Baka",
          preview: "\u2665Sussy Baka\u2665",
          text: "\u2665Sussy Baka\u2665",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2665") {
                applyPresetIndexStyle(idx, { size: "58%", voffset: idx === 0 ? "0.44em" : "-0.28em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Sus Bean",
          preview: "\u2022Sus Bean\u2022",
          text: "\u2022Sus Bean\u2022",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2022") {
                applyPresetIndexStyle(idx, { size: "34%", voffset: "0.25em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Crewmate",
          preview: "\u2600Crewmate\u2600",
          text: "\u2600Crewmate\u2600",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2600") {
                applyPresetIndexStyle(idx, { size: "62%", voffset: idx === 0 ? "0.38em" : "-0.24em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Impostor",
          preview: "\u2665Impostor\u2665",
          text: "\u2665Impostor\u2665",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2665") {
                applyPresetIndexStyle(idx, { size: "58%", voffset: idx === 0 ? "0.44em" : "-0.28em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Vent Rat",
          preview: "\u2022Vent Rat\u2022",
          text: "\u2022Vent Rat\u2022",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2022") {
                applyPresetIndexStyle(idx, { size: "34%", voffset: "0.25em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Task Faker",
          preview: "\u273FTask Faker\u273F",
          text: "\u273FTask Faker\u273F",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u273F") {
                applyPresetIndexStyle(idx, { size: "58%", voffset: idx === 0 ? "0.38em" : "-0.24em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Ejected",
          preview: "\u266A Ejected \u266B",
          text: "\u266A Ejected \u266B",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u266A" || glyph === "\u266B") {
                applyPresetIndexStyle(idx, { size: "60%", voffset: idx === 0 ? "0.38em" : "-0.24em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Emergency",
          preview: "\u2665Emergency\u2665",
          text: "\u2665Emergency\u2665",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2665") {
                applyPresetIndexStyle(idx, { size: "58%", voffset: idx === 0 ? "0.44em" : "-0.28em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Body Found",
          preview: "\u2661Body Found\u2661",
          text: "\u2661Body Found\u2661",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2661") {
                applyPresetIndexStyle(idx, { size: "60%", voffset: idx === 0 ? "0.42em" : "-0.26em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Tiny Bean",
          preview: "\u2661Tiny Bean\u2661",
          text: "\u2661Tiny Bean\u2661",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2661") {
                applyPresetIndexStyle(idx, { size: "60%", voffset: idx === 0 ? "0.42em" : "-0.26em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Mega Sus",
          preview: "\u2665Mega Sus\u2665",
          text: "\u2665Mega Sus\u2665",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2665") {
                applyPresetIndexStyle(idx, { size: "58%", voffset: idx === 0 ? "0.44em" : "-0.28em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Red Sus",
          preview: "\u2022Red Sus\u2022",
          text: "\u2022Red Sus\u2022",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2022") {
                applyPresetIndexStyle(idx, { size: "34%", voffset: "0.25em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Skeld Crew",
          preview: "\u2600Skeld Crew\u2600",
          text: "\u2600Skeld Crew\u2600",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2600") {
                applyPresetIndexStyle(idx, { size: "62%", voffset: idx === 0 ? "0.38em" : "-0.24em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Vote Me",
          preview: "\u266AVote Me\u266B",
          text: "\u266AVote Me\u266B",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u266A" || glyph === "\u266B") {
                applyPresetIndexStyle(idx, { size: "60%", voffset: idx === 0 ? "0.38em" : "-0.24em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Fake Task",
          preview: "\u2665Fake Task\u2665",
          text: "\u2665Fake Task\u2665",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2665") {
                applyPresetIndexStyle(idx, { size: "58%", voffset: idx === 0 ? "0.44em" : "-0.28em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "In Vents",
          preview: "\u2022In Vents\u2022",
          text: "\u2022In Vents\u2022",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2022") {
                applyPresetIndexStyle(idx, { size: "34%", voffset: "0.25em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "No Sus",
          preview: "\u2661No Sus\u2661",
          text: "\u2661No Sus\u2661",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2661") {
                applyPresetIndexStyle(idx, { size: "60%", voffset: idx === 0 ? "0.42em" : "-0.26em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Hard Clear",
          preview: "\u2665Hard Clear\u2665",
          text: "\u2665Hard Clear\u2665",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2665") {
                applyPresetIndexStyle(idx, { size: "58%", voffset: idx === 0 ? "0.44em" : "-0.28em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Third Imp",
          preview: "\u2022Third Imp\u2022",
          text: "\u2022Third Imp\u2022",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u2022") {
                applyPresetIndexStyle(idx, { size: "34%", voffset: "0.25em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Vote Time",
          preview: "\u266AVote Time\u266B",
          text: "\u266AVote Time\u266B",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u266A" || glyph === "\u266B") {
                applyPresetIndexStyle(idx, { size: "60%", voffset: idx === 0 ? "0.38em" : "-0.24em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        },
        {
          name: "Button Spam",
          preview: "\u273FButton Spam\u273F",
          text: "\u273FButton Spam\u273F",
          font: "BROOK SDF",
          material: "",
          size: "100%",
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === "\u273F") {
                applyPresetIndexStyle(idx, { size: "58%", voffset: idx === 0 ? "0.38em" : "-0.24em" });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, { italic: true });
              }
            });
          }
        }
      ];
      const defaultColorPresets = [
        { name: "Darker Rose", colors: ["#8E2748", "#B43B60", "#D95776", "#E890A1", "#F2B8AA"] },
        { name: "Peach Ribbon", colors: ["#B05245", "#D56B62", "#F08D83", "#FFB2A1", "#FFD6C8"] },
        { name: "Berry Pop", colors: ["#5F0F40", "#9D174D", "#D6336C", "#F06595", "#FFB3C6"] },
        { name: "Lavender Glow", colors: ["#4C1D95", "#7E22CE", "#A855F7", "#D8B4FE", "#F5D0FE"] },
        { name: "Mint Aqua", colors: ["#064E3B", "#0F766E", "#14B8A6", "#5EEAD4", "#CCFBF1"] },
        { name: "Neon Sunset", colors: ["#C200FB", "#F72585", "#FF5A5F", "#FF9F1C", "#FFE66D"] },
        { name: "Silver Pink", colors: ["#3A3138", "#6B5661", "#A68493", "#D7B6C2", "#F4D9E3"] }
      ];

      let customPresetCount = 0;
      let selectedTagPresetIndex = 0;
      let selectedColorPresetIndex = -1;
      let activeTagPreset = null;

      const gradientPresets = [
        { name: "Rose Red", colors: ["#590D22", "#800F2F", "#A4133C", "#C9184A", "#FF4D6D", "#FF758F", "#FF8FA3", "#FFB3C1", "#FFCCD5", "#FFF0F3"] },
        { name: "True Red", colors: ["#7A0000", "#B00016", "#D61C1C", "#FF3B3B", "#FF9A9A"] },
        { name: "Crimson Fade", colors: ["#430010", "#6E001B", "#9A0F2A", "#D43C4B", "#FF8A9A"] },
        { name: "Brick Ember", colors: ["#521414", "#7A2320", "#9E362B", "#C95646", "#EAA19B"] },
        { name: "Candy Apple", colors: ["#6F0000", "#A80000", "#E10019", "#FF3D38", "#FFB1AE"] },
        { name: "Golden Flame", colors: ["#FF7B00", "#FF8800", "#FF9500", "#FFA200", "#FFAA00", "#FFB700", "#FFC300", "#FFD000", "#FFD933", "#FFE15C"] },
        { name: "Orange Crush", colors: ["#7A2E00", "#B34A00", "#FF6D00", "#FFA042", "#FFD3A1"] },
        { name: "Tangelo", colors: ["#552500", "#8A3A00", "#C25500", "#FF7E1A", "#FFBF80"] },
        { name: "Pumpkin Spice", colors: ["#5C2D00", "#9A4E00", "#CC6B00", "#FF9722", "#FFD19E"] },
        { name: "Sunset Orange", colors: ["#6B1B00", "#A33300", "#D74E00", "#FF7A30", "#FFC4A6"] },
        { name: "Lemon Zest", colors: ["#6B5E00", "#9A8800", "#D4B400", "#FFE34D", "#FFF3A3"] },
        { name: "Honey Glow", colors: ["#4D3A00", "#7A5C00", "#B08900", "#E6B80A", "#FFE680"] },
        { name: "Gold Foil", colors: ["#5B4A00", "#8F7400", "#CAA100", "#F2CF33", "#FFF0A6"] },
        { name: "Sand Light", colors: ["#5F5527", "#8A7B39", "#B4A450", "#D9C978", "#F7EDB8"] },
        { name: "Solar Flare", colors: ["#6A4D00", "#A47300", "#D19A00", "#FFD54D", "#FFF3CC"] },
        { name: "Forest Calm", colors: ["#20331A", "#33512A", "#446C37", "#558745", "#66A253", "#7CB36B", "#94C186", "#ABCEA1", "#C3DCBC", "#DBEAD7"] },
        { name: "Mint Sky", colors: ["#007F5F", "#2B9348", "#55A630", "#80B918", "#AACC00", "#BFD200", "#D4D700", "#DDDF00", "#EEEF20"] },
        { name: "Emerald Field", colors: ["#064E3B", "#0F7A4B", "#1FA36B", "#4FD08A", "#A8F0C2"] },
        { name: "Lime Soda", colors: ["#0B3D02", "#167A06", "#22B108", "#79D70F", "#D0FF72"] },
        { name: "Meadow Fresh", colors: ["#1C3B1A", "#2F6B2A", "#3F8E37", "#61B357", "#A6E6A3"] },
        { name: "Teal Breeze", colors: ["#0A2D27", "#13594E", "#1D8676", "#26B29D", "#30DFC4", "#59E5D0", "#83ECDC", "#ACF2E7", "#D6F9F3"] },
        { name: "Aqua Tide", colors: ["#005F5F", "#008C8C", "#00B3A6", "#32D1C0", "#A0EFE6"] },
        { name: "Seafoam Drift", colors: ["#0C3C35", "#13685D", "#1DA28C", "#4FDCC7", "#B7F3E9"] },
        { name: "Glacier Shore", colors: ["#07373A", "#0E6267", "#1A8D96", "#49BCC2", "#AEE9EF"] },
        { name: "Tropical Surf", colors: ["#004B4A", "#007A77", "#00A39F", "#27CFC7", "#90F7F1"] },
        { name: "Ocean Blue", colors: ["#03045E", "#023E8A", "#0077B6", "#0096C7", "#00B4D8", "#48CAE4", "#90E0EF", "#ADE8F4", "#CAF0F8"] },
        { name: "Azure Sky", colors: ["#0B1E6B", "#143F9A", "#1F6ED4", "#4FA0FF", "#A8CEFF"] },
        { name: "Deep Space", colors: ["#0B132B", "#1C2541", "#3A506B", "#5BC0BE", "#A6E3E9"] },
        { name: "Royal Night", colors: ["#0A0F1F", "#111D4A", "#2A3C8B", "#4F6BD7", "#A3B5FF"] },
        { name: "Cyber Aqua", colors: ["#001F3F", "#003F7F", "#0074D9", "#39CCCC", "#7FDBFF"] },
        { name: "Indigo Deep", colors: ["#1A0B6B", "#2E169A", "#4931D4", "#7F73FF", "#C6C0FF"] },
        { name: "Midnight Indigo", colors: ["#0B0F3A", "#152261", "#2645A1", "#4F7BE0", "#A7C1FF"] },
        { name: "Twilight Indigo", colors: ["#140A2B", "#2A1952", "#463188", "#7B6ED1", "#C4C0FF"] },
        { name: "Space Indigo", colors: ["#0A0A2B", "#15154A", "#2D2D80", "#5555C4", "#BDBDF8"] },
        { name: "Royal Purple", colors: ["#3A0CA3", "#5F0F40", "#9D0191", "#C200FB", "#E100FF", "#F72585", "#FF00A0", "#FF5AB3", "#FF85C1"] },
        { name: "Violet Bloom", colors: ["#3B0A57", "#6A1B9A", "#8E3ECF", "#B07AE8", "#E1C7FF"] },
        { name: "Lavender Mist", colors: ["#2B1E59", "#5A3EA6", "#8A6BE8", "#B79CFF", "#E6DDFF"] },
        { name: "Amethyst Dream", colors: ["#2A0B3A", "#4C1B6E", "#7A3EB0", "#B081E6", "#E6D6FF"] },
        { name: "Grape Soda", colors: ["#3A0057", "#660099", "#8C33CC", "#B366FF", "#E0C2FF"] },
        { name: "Pink Candy", colors: ["#6B0B3B", "#9A165A", "#D43A8B", "#FF73B4", "#FFD6E8"] },
        { name: "Berry Mix", colors: ["#2D0A31", "#6A0572", "#AB26A9", "#FF70A6", "#FFD6E0"] },
        { name: "Rose Quartz", colors: ["#4A0B26", "#7A1F47", "#B24778", "#E08DB3", "#FFDCEF"] },
        { name: "Blush Pop", colors: ["#5E1232", "#9B2B5E", "#D84B8B", "#FF88BE", "#FFD2E6"] },
        { name: "Flamingo", colors: ["#6D1B3F", "#B1306D", "#E05C9A", "#FF9CCC", "#FFE3F2"] },
        { name: "Desert Dusk", colors: ["#4A2C2A", "#8C5B3F", "#C0895E", "#E6B17E", "#FFE0B2"] },
        { name: "Cocoa Earth", colors: ["#3E2723", "#5D4037", "#795548", "#A1887F", "#D7CCC8"] },
        { name: "Sandstone", colors: ["#5A4634", "#8A6A4A", "#B8946D", "#D9B88F", "#F3E1C6"] },
        { name: "Clay Pot", colors: ["#4B2A1F", "#7A4735", "#A96453", "#D78B74", "#F4C7B6"] },
        { name: "Rustic Wood", colors: ["#3B2413", "#5E3A1F", "#7D512B", "#A37342", "#D6B189"] },
        { name: "Monochrome Fade", colors: ["#0B0B0B", "#2E2E2E", "#6B6B6B", "#B0B0B0", "#E5E5E5"] },
        { name: "Steel to Sky", colors: ["#202427", "#434A52", "#6F7A85", "#A8B5C3", "#DFE7EF"] },
        { name: "Foggy Morning", colors: ["#111317", "#1C232B", "#2F3B46", "#556573", "#AAB8C2"] },
        { name: "Charcoal", colors: ["#000000", "#222222", "#555555", "#AAAAAA", "#FFFFFF"] },
        { name: "Graphite Glow", colors: ["#1A1B1F", "#2B2E35", "#474C56", "#7B8390", "#C9D1DB"] },
        { name: "Rainbow Pulse", colors: ["#FF0000", "#FF8700", "#FFD300", "#DEFF0A", "#A1FF0A", "#0AFF99", "#0AEFFF", "#147DF5", "#580AFF", "#BE0AFF"] },
        { name: "Sunset Glow", colors: ["#C200FB", "#D704B2", "#E2068D", "#EC0868", "#F41C34", "#FC2F00", "#F45608", "#EC7D10", "#F69D0D", "#FFBC0A"] },
        { name: "Retro Neon", colors: ["#FF00E5", "#8A2BE2", "#4B6CFF", "#00E1FF", "#00FFA3"] },
        { name: "Candy Corn", colors: ["#2B0707", "#B30000", "#FF6B00", "#FFD000", "#FFF3A3"] },
        { name: "Heat Map", colors: ["#3B0A0A", "#7A1E1E", "#B23A1F", "#FF6F00", "#FFD180"] },
        { name: "Pastel Rainbow", colors: ["#F8C8FF", "#FBC2EA", "#FFC9DE", "#CDE4FF", "#BFE7FF"] },
        { name: "Mint Cream", colors: ["#DFF7E1", "#EAF8F0", "#F8FFF5", "#FFF7EA", "#E8D0A6"] },
        { name: "Soft Sorbet", colors: ["#FFD1D1", "#FFE9D1", "#FFF3D6", "#D9F7F1", "#D9E3FF"] },
        { name: "Cloud Lilac", colors: ["#FFE6F7", "#EAD7FF", "#D7CBFF", "#C6DDFF", "#C6F2FF"] },
        { name: "Peach Milk", colors: ["#FFD2D2", "#FFC9B8", "#FFDCBC", "#FFE9CF", "#FFEEDD"] },
        { name: "Baby Rainbow", colors: ["#FFE4EA", "#FFF7B8", "#DBFFD8", "#C7F4FF", "#E4D2FF"] },
        { name: "Hot Neon", colors: ["#6900FF", "#8A00FF", "#B300FF", "#FF00C8", "#FF4DA6"] },
        { name: "Heatwave", colors: ["#F02A00", "#FF5A00", "#FF7A00", "#FF9A00", "#FFBF00"] },
        { name: "Lime Pop", colors: ["#00D26A", "#9BE000", "#FFD000", "#FF7A00", "#FF2C00"] },
        { name: "RGB Stripe", colors: ["#FF0033", "#FFE500", "#00FF66", "#00EAFF", "#0047FF", "#7F00FF"] },
        { name: "Tropic Pop", colors: ["#FF3AB0", "#FF6A3A", "#FFD23F", "#00C2FF", "#6AFF00"] },
        { name: "Signal Glow", colors: ["#FF00A0", "#FF0066", "#FF3D00", "#FFC400", "#8CFF00"] },
        { name: "Deep Navy", colors: ["#070B16", "#0D1122", "#151C35", "#23324F", "#3E5773"] },
        { name: "Plum Night", colors: ["#14002A", "#1D003A", "#2E0059", "#4B007A", "#6E0B7A"] },
        { name: "Charcoal Steel", colors: ["#0A0B0C", "#121417", "#1B1F24", "#2A3036", "#434B55"] },
        { name: "Red to Black", colors: ["#4A0B12", "#7A1520", "#B21E2A", "#00150D", "#002018"] },
        { name: "Emerald Noir", colors: ["#0A271F", "#0F3D32", "#135246", "#1A6A5B", "#1F7F6E"] },
        { name: "Night Teal", colors: ["#0C0E12", "#07151D", "#07232A", "#0B3540", "#174F5A"] }
      ];

      const SLT_PACK = `Emberfall|3B0A0A C1272D FF8A5C
Velvet Rose|4A0E24 B3123F F2708F
Cherry Lacquer|2A0510 8C0A2B E0314B
Ruby Glass|5C0012 D4143A FF7B93
Blood Moon|140206 7A0B14 D6402F
Scarlet Ribbon|8A0F16 E8222B FFB4A8
Garnet Wine|2B0612 6E1230 B5446A
Poppy Field|9E1B14 F0432A FFD0A0
Lava Core|1A0500 8F1D00 FF4D00 FFC247
Rosewood|3A1418 7B2F35 C26A6F
Crimson Tide|1C0310 7D0A2C C8244B
Rust Bloom|4A1A0F A8431F E48A58
Candle Flame|7A1F00 F26B1D FFD36B FFF4D6
Redwood Dusk|2B1010 7A2A24 D98E73 FCE1D2
Tangerine Dream|C2410C FB923C FFE0B5
Amber Glow|6B3A00 E08A00 FFD166
Burnt Sienna|3B1A0B 9A4A1F E3A06A
Marigold Sun|B45F06 FFB400 FFF1A8
Harvest Gold|5A4300 C79A12 F6D860 FFF3C4
Solar Crown|8A5A00 F7B500 FFE98A FFFBE6
Apricot Nectar|E8590C FFA766 FFE5CC
Desert Sun|A34A28 E9A860 F6E2B3
Bronze Age|2E1F0F 7A5320 C79B4A E8D39A
Mango Lassi|FF9A3C FFC14D FFF2B0
Citrus Peel|D9480F FFA94D FFE066
Saffron Thread|9C4A00 F59E0B FDE68A
Lemon Drop|E6C800 FFF04D FFFBC4
Buttercup|C9A600 FFE14D FFF8C2
Pear Orchard|5E6B00 B7C71E F4F0A0
Chartreuse Spark|3F6B00 9BE000 F0FF7A
Spring Shoot|2F6B2A 7ED957 E2FBA3
Wasabi|40500F 8CA82B D7E58A
Sunflower Field|3A5A0A E5B800 FFE957
Citrus Volt|7DB800 D6F500 FFF176
Fresh Grass|1E5A12 5DBB3A C5F078
Moss Garden|1F2A12 4F6B2A 9DB366 D8E3B0
Pine Needle|07261B 14532D 3C8D4E
Emerald City|003B2B 00875A 4FE3A1
Malachite Vein|062A20 15996F D7F2C0
Shamrock|0A5C2B 22B04A A4E8A0
Forest Floor|1A1F0F 3E4F22 8A7A3E C9B37A
Rainforest Canopy|052E1B 0E7A3B 6CCB5F D4F28A
Basil Leaf|18381F 3E7A45 A5D18F
Olive Grove|2F3410 6B7A1E B5BE5A E7E3A8
Kelp Forest|03231F 0B5B4E 2E9C7F 8FD8B8
Sage Whisper|3C4A3E 7D917E C5D3BE F0F4EA
Eucalyptus|2E4A42 6E9488 B5D1C7
Aurora Borealis|062B2B 12C48B 5ED0F5 9B6BFF
Mint Julep|0F5E4D 4CC9A0 BFF5DF
Peppermint Frost|1BA37A A6F0D2 F4FFFB
Spearmint Fizz|0B6E4F 3DDC84 EFFFEF
Seaglass|2F7F77 7FC8BC D5F0E6
Pistachio Cream|7FA05A C6DC9B F6F3D3
Verdant Rush|003D1F 00B050 B6FF3B
Hunter Mist|14291C 355E3B A9C8A8
Cactus Bloom|1F4D2E 6BA368 F2A6B0
Moonlit Lagoon|04202A 0B6A78 4FD1C5 C9F5EE
Deep Teal|021F1F 0B5555 1D9A9A
Turquoise Isle|008B8B 40E0D0 CFFFF6
Caribbean Shallows|007C91 2EC4B6 CBF3F0 FFF3B0
Arctic Glass|0E3A4A 5EB8C9 DDF6FA
Glacier Bloom|0B3C5D 4FA3C7 CFE8F3 F8DDE8
Cyan Circuit|001B2E 00B8D9 7DF9FF
Aqua Velvet|0A4D5C 14B8C4 A8F0F2
Tidepool|0B2E3A 1B7F8C 6AC6B8 E4E1B0
Reef Light|013A4B 01A3A4 FF9F80
Sea Salt|2A6F7F A9D6D9 F3F8F6
Cenote|01161E 0A4F66 18B5C9 B9F6FA
Spa Water|59C3C3 A7DADC F1FAEE
Iceberg Edge|0A2540 2E7CA8 8ED1E8 EAFBFF
Mermaid Scale|0B7285 3BC9B0 B197FC
Poolside|0AA5B8 6BE0E6 F0FEFF
Tropical Teal|00483A 00A896 F0F3BD
Clear Sky|1E88E5 64B5F6 E3F2FD
Azure Coast|0057B8 2F9BE8 9AD7F5
Cerulean Drift|0A3D7A 2B7DD1 8FBBEF
Ocean Floor|020E24 0A3A66 1B6CA8
Sapphire Night|08102E 1A2E7A 3E6BE0
Cobalt Strike|002A7A 0047FF 66A3FF
Navy Ink|050B1A 0B1F4A 1F3B8A
Midnight Harbor|0A1128 1B2B52 4A6A9A D3B88C
Storm Front|1B2330 394B63 6E86A6 B4C4D6
Skyline Dawn|1C2B5A 5C7AC9 F5B7A4 FFE3C4
Horizon Line|0B3C7A 4C9BE8 F0F8FF
Blue Hour|0E1B3D 33478A 8E7CC3 E6A9C7
Periwinkle Air|5B6EE1 9DB1FF E8EDFF
Electric Blue|0030FF 0095FF 00E1FF
Lapis Lazuli|0A1F5C 1F3FA8 3F6FD8 E3C26A
Frostbite|143355 5B9BD5 EAF6FF
Steel Harbor|0F2A44 2F5F8A 7FA8C9
Indigo Hour|140B3B 3A2A8F 7B6CF0
Ultraviolet|1B0050 5A00D6 B266FF
Violet Haze|2D1B4E 7A4FC7 D2B8F5
Midnight Orchid|1A0A2E 6A2C91 C77DFF
Orchid Bloom|5E2A84 B565D9 F3C9F7
Plum Velvet|2A0B2B 5E1A5C 9B3F8F
Wisteria|4B3B7A 9C89D6 E6DDF7
Lilac Breeze|9B7FD1 D9C8F2 FBF8FF
Twilight Violet|0F0B2E 3B2B7A 8A5CD0 F0A6CA
Royal Amethyst|2E0854 6B21A8 A855F7
Nebula Dust|0B0A24 3A1C71 D76D77 FFAF7B
Galaxy Swirl|05011A 2D1B69 6D28D9 22D3EE
Dusk Mauve|3A2A3F 7C5E86 C7A8C9
Heather Moor|4A3F5C 8B7FA5 C9C0D9
Mystic Purple|200A3A 6B21A8 E879F9
Thistle Silk|7D5A8F C9A8D6 F6EAF9
Blueberry Ice|1D2A6B 5F6FD8 BFC8FA
Purple Rain|1A0033 5B1A8C D946EF
Moonstone|2A2A44 6C6C9A B8B8D8 F4F4FF
Iris Petal|3B2F86 7C6FE0 C4B8FF
Magenta Pulse|4A003A C2007A FF4DB8
Fuchsia Flash|6B0057 E5009E FF7ADC
Dragonfruit|5A0A3A D6247B FF8FC8 FFF0B8
Bubblegum|E83E8C FF8FC0 FFD9EA
Sakura Mist|F7B6CE FDE0EA FFF7FA
Cherry Blossom|7A2E4D D977A1 FBD3E2
Hot Pink Neon|FF0080 FF4DA6 FFB3DA
Rose Petal|8B1E4B D4608E F7BFD6
Dusty Rose|6E3B4B B07D8D E5C9D2
Pink Lemonade|FF6FA5 FFB3C7 FFF4A8
Raspberry Sorbet|8A0F4D E02B7C FFB1D1
Flamingo Dusk|9D174D F472B6 FDBA74
Strawberry Milk|F78FB3 FFD1DC FFF5F7
Orchid Pink|B83280 E879B9 F9CFE7
Coral Reef|C13A2B FF6F59 FFC2A8
Salmon Sashimi|C0392B FA8072 FFD3C4
Sunset Peach|D1503C FF9B71 FFD6A5
Apricot Blush|E9967A F9C0A5 FEEBDF
Papaya Whip|FF7F50 FFB38A FFEFD5
Blush Gold|C97B84 EBB9A8 F6E2B3
Rose Gold|8E4A52 C98A8A E8C4B8 F8E8DD
Champagne Rose|A56B6B E8C1B0 FBEBD7
Guava Punch|C2185B FF5A8F FFB07C
Watermelon Slice|0B6B3A 4DC27A FF5A7E FFD1DC
Lipstick|5A0F2E B5174F F23C6F
Camellia|A61E4D F28DB2 FFE0EB
Valentine|7A0026 E0115F FF8FB1
Espresso Crema|1E1209 4B2E1A 9C6B43 E6CBA8
Walnut Grain|2B1B12 5C3B27 8B6446
Terracotta Tile|6E2F1E C0603F E8B093
Adobe Wall|8A5A44 C99A7E EBD3BC
Canyon Rock|3E1F14 B5532C F0B27A F6E0C2
Mahogany|2A0E0A 5E1F18 934030
Caramel Drizzle|7A4A1D D79A3C FFE0A3
Mocha Mist|4B3832 8C6E5D D2B9A5 F4EAE0
Driftwood|5C5249 9A8F82 D8CFC2
Sandy Dune|B08D57 E0C48F F7EBCB
Umber Smoke|2D241E 5A4A3F 8C7B6B
Ash Cloud|4A4A4A 9C9C9C EAEAEA
Chrome Glint|4A5568 CBD5E0 FFFFFF A0AEC0
Eclipse|000000 1A1A2E 4B4B6B E0E0F0
Moonbeam|0A0A12 4C4F6B DADCF0 FFFFFF
Fog Bank|7D8A96 B8C2CC E6EBEF
Ivory Tower|E9E0CC F7F1E3 FFFFFF
Zebra Stripe|000000 FFFFFF 000000 FFFFFF
Neon Nights|0A0014 FF00E5 00F0FF
Laser Lime|00FF87 B6FF00 F5FF00
Cyberpunk Alley|FF2A6D 7B2CBF 05D9E8
Vaporwave Sunset|FF71CE 01CDFE B967FF FFFB96
Plasma Pink|FF006E 8338EC 3A86FF
Radioactive|0B1A00 39FF14 EFFF2E
Electric Violet|4D00FF 9D00FF F000FF
Glow Stick|00FF9C 00E0FF 7A5CFF
Hot Lava Lamp|FF3D00 FF006E 7B00FF
Arcade Glow|FFEE00 FF3DA8 00E5FF
Synthwave|2B0A5C FF2E97 FFD319
Tron Grid|00131F 00E5FF E0FFFF
Toxic Candy|9DFF00 00FFC6 FF00D0
Blacklight|120030 5E00FF 00FFD5
Autumn Maple|4A1209 C0392B F39C12 8A9A3B
Winter Pine|0B2B26 1B5E4B DDE9F0 FFFFFF
Spring Meadow|3A7D44 A3D977 FFE27A F7A8C4
Summer Solstice|0077B6 00C2A8 FFD60A FF7A00
Golden Hour|3A2A4A C06C5A F6B15C FFE9A8
Tropical Sunset|FF4E50 FC913A F9D423 2EC4B6
Rainbow Prism|FF4D4D FFB84D 5AD65A 4D9DFF B04DFF
Candy Shop|FF5FA2 FFC14D 5BE7C4 8F7BFF
Ocean Sunset|0B3A6B 3F6FB5 F28C6B FFD29A
Lavender Honey|6C4AB6 B9A2F0 F6D365
Teal Coral|0B7A75 4FC3B5 FF8A7A
Plum Apricot|4A1942 A63D6F F7A072 FFDDA6
Forest Sunrise|0F3B2E 3F7D58 E7C86D FFF1C9
Berry Lime|6B0F4E C2307A A8D84A DFF59A
Moss Rose|3E5641 8DAA91 E8B4BC
Mint Chocolate|3A2418 6B4A32 9FE3C6 E6FFF4
Blue Gold|0A2A5E 2F5FB3 D8B04A FFE9A6
Violet Citrus|4B1FA0 9B6BF0 F5E653
Sapphire Emerald|0A2A6E 1259C3 11A67A 7BE8B0
Ruby Topaz|7A0A26 D32F4A F4A63A FFE08A
Amber Ocean|C27A00 F2B84B 4FA3C7 0B3C5D
Cotton Candy Sky|FFC2E2 E0C3FC BFDFFF
Lilac Sorbet|E6D7FF FFD9F1 FFF1D9
Creamsicle|FFA96B FFE4C7 FFFDF5
Sherbet Swirl|FFB4A2 FFD3A5 FFF2B2 CFF5D8
Blue Raspberry Milk|B5D8FF E3EEFF FFE1F0
Unicorn Haze|FFC8DD BDE0FE CDB4DB A2D2FF
Spring Rain|D0F0FD B8E0D2 F4F9E9
Lavender Lemonade|D9C9FF FFF5B8 FFD9E8
Seafoam Whisper|BDEBDD E3F8F1 FBFFFD
Pale Dawn|DCE7F5 F7E6E9 FFF6DC`;
      SLT_PACK.split("\n").forEach((ln) => {
        const [name, cols] = ln.split("|");
        if (name && cols) gradientPresets.push({ name, colors: cols.trim().split(" ").map((h) => "#" + h) });
      });

      
      const SLT_PACK_2 = `Crimson Eclipse|FF4F6D A1012D 210105 A1012D FF4F6D|crimson symmetric dramatic dark
Scarlet Pulse|DF2321 F52F39 FF6077|scarlet bright vivid monochrome minimalist
Cherry Cola|4D201C 78221C 9E2418 BF280D|cherry dark rich monochrome minimalist
Ruby Flush|CC014C E90076 FE50AC|ruby red pink analogous vivid
Garnet Depths|140000 3A0004 600010 8A0020|garnet blood dark monochrome minimalist
Strawberry Cloud|E4BAC7 DE9FB6 DB81A8|strawberry pastel soft red monochrome
Red Alert Rose|CE0041 B00E6D C6099F|bright red rose vivid contrast
Merlot Parchment|430F1C 873745 E3C3AA FFF6E1|merlot wine cream elegant
Oxblood Leather|3F1500 612D00 895618 A68752|oxblood leather brown muted
Vermilion Lacquer|A93629 D1503A E26847|vermilion lacquer bright red
Pumpkin Patch|93654C BE6F3C EC7C0E FF972F|pumpkin orange sweep muted vivid monochrome
Burnt Hearth|5B3319 7D3A03 9C4901 B75C02|burnt orange dark warm monochrome
Amber Hour|D5BB70 E0A202 D28801 C46F03|amber orange light golden
Blaze Orange|E97F03 E96403 E94100|neon orange fluorescent vivid
Coral Fizz|DF765C E6895E E5A978|coral peach orange soft
Copper Wire Dusk|7E4B30 B96E34 E78586 DCACD7|copper lavender rose metallic dusk
Lemon Sherbet|D6E3A0 D2D47C CBC258|lemon yellow bright light monochrome
Mustard Fields|6E5D14 957F23 B9A542|mustard muted yellow olive monochrome minimalist
Voltage Lemon|CFE303 93E602 04E533|electric yellow neon lime fluorescent
Marigold Raspberry Ember|DEBD35 E88518 E54C4A BA1463|marigold coral raspberry warm vivid
Gilded Olive|E0BA31 A18C02 635E00 343600|gold olive green earthy
Forest Canopy|053609 0C5E05 278501 5EA907|forest green dark leaf monochrome
Mint Mist|A8DBC4 7ED2AB 4AC58C|mint pastel light green soft monochrome
Sage Rose Garden|6B8366 97A888 E9B6B5 F8CDD2|sage green dusty rose muted monochrome
Olive Terrace|3A3E0C 5F630F 88851C|olive dark earthy green monochrome minimalist
Lime Zest|A9C300 C8CE00 E9D906|lime neon citrus fluorescent monochrome
Chartreuse Voltage|94F63D 41D95C 01B56B|chartreuse vivid green neon monochrome
Moss Carpet|1B1D00 363C0A 566120|moss green low contrast soft monochrome minimalist
Fern Shade|001C0C 005727 149B26 87D65D|fern green natural monochrome
Seaweed Tide|19453E 0F6454 2A8361 5EA664|seaweed green teal ocean monochrome
Pastel Pistachio|DAFFC7 AEF3A6 7CE695|pistachio pastel green soft monochrome
Dark Pine|000200 001505 002D0E|pine dark green monochrome minimalist
Deep Teal Harbor|001F25 004049 01646E|deep teal dark monochrome minimalist
Turquoise Lagoon|009DAD 26C0D0 88D9E0|turquoise tropical aqua monochrome
Electric Cyan Surge|05CCC7 21F0D8 A8FFEA|electric cyan neon vivid monochrome
Seafoam Lull|73A287 88B7A5 9CC8C1|seafoam soft pastel aqua monochrome
Muted Aqua Haze|52747B 659399 82B1B4 B0CCCC|muted aqua gray soft monochrome
Tropical Shallows|007080 0398A1 22C0BB|tropical aqua turquoise monochrome
Cobalt Current|003877 0158B2 0279E3|cobalt blue vivid monochrome
Sapphire Vault|0A1D52 062B94 003FCE 025CFD|sapphire jewel dark monochrome
Royal Standard|304CCC 4372FF 679CFF|royal blue rich saturated monochrome
Navy Ledger|000716 011532 07264D|navy dark blue minimal monochrome minimalist
Denim Wash|285077 4779A7 74A4CD AED0E8|denim blue muted vintage monochrome
Steel Sunrise|4F6577 7595AD DCC49C FFCBA2|steel blue sand apricot muted monochrome
Glacier Violet|C0D3DC A1B0DB 9787C8|ice blue lavender pastel cool monochrome
Electric Azure|018CF9 03A9F7 00C4F7|azure electric blue vivid monochrome
Sky Meridian|C1E8FF 8DD0FF 5AB6FF|sky blue bright monochrome
Violet Hour|4C2696 733BDE 9767FF|violet vivid rich monochrome
Lavender Fields|9A74B2 BE91CE D8B7DD|lavender soft pastel monochrome
Plum Nocturne|20061B 451A42 69376C|plum dark rich purple monochrome
Amethyst Cave|4E2154 7E2E89 A450B5 BE82D1|amethyst jewel gemstone monochrome
Orchid Corsage|9E2296 C056B7 D68ECE|orchid floral purple pink monochrome
Royal Purple Court|41316A 614BA3 7969C9|royal purple rich monochrome minimalist
Indigo Dusk|150A4C 2F038D 4E01C9|indigo dark twilight monochrome minimalist
Neon Ultraviolet|9A3CFE BF56FE E95EFF|neon purple fluorescent vivid monochrome
Dark Aubergine|0F0008 25001E 3D0939|aubergine dark purple monochrome minimalist
Wisteria Haze|B48ED8 D0A8E9 E5C8F0|wisteria pastel purple soft monochrome
Bubblegum Pop|FF6CCA F341CA DE03C8|bubblegum pink vivid candy monochrome
Hot Pink Riot|BF0180 D3029D DD33B7|hot pink neon vivid monochrome
Fuchsia Flare|AB02A9 C71AD8 D94EFB|fuchsia magenta vivid monochrome
Neon Flamingo|FF568E FF8791 FFA594|neon pink coral fluorescent monochrome
Raspberry Coulis|4F002E 8B005A C6028D|raspberry dark pink rich monochrome
Strawberry Pistachio|F889AC ECE5C7 ABE1AE|strawberry pink pistachio cream pastel monochrome
Ristretto Crema|0A0100 311805 674420 BCA888|espresso coffee brown cream monochrome
Chocolate Truffle|1B0B00 3A1F00 5B3600|chocolate brown dark monochrome minimalist
Caramel Latte Art|7D4C00 CE9650 FFE5D1 FFCBCA|caramel brown cream rose warm monochrome
Cinnamon Stick|7F4612 A6611A C77D2C|cinnamon brown warm spice monochrome
Walnut and Sage|503B2A 786045 889369 A4BD97|walnut brown sage earthy muted monochrome
Desert Sand|9D8B56 BAAA74 D5CC9D|sand beige earth light monochrome
Kiln Clay Verdigris|833F27 B06244 B8AF7C 5A928E|clay terracotta verdigris earthy
Taupe Lavender Dusk|594B3C 866B5E A6809C B3A4C5|taupe mauve lavender muted vintage monochrome
Charcoal Mauve|110C10 453040 885F7E|charcoal gray mauve dark muted monochrome minimalist
Ruby Glacier|DF202E F7A3A9 E3F6F7 00C5D4|red cyan complementary contrast
Garnet Twilight|C5012B A7006D 85019C 6729B2|red violet analogous rich
Dynasty Gold|650011 AD0111 C79601 D6B529|red gold imperial rich warm
Tangerine Mirage|FF9138 FAE1B8 97CFDD 1174B4|orange blue sky complementary
Sunset Amethyst|F68000 E54151 8C0888 411172|orange purple sunset warm
Midnight Citrus|FDEB5D F9F6DF 9E91E4 2A1474|yellow indigo contrast night
Pink Lemonade Stand|FBF24F FFC489 FF84AB|yellow pink warm pastel
Garden Fuchsia|189A30 E5EBD5 D040B9|green magenta complementary
Emerald Reverie|001C0F 006337 ABAC1D D7B43B|emerald gold jewel rich
Lavender Mint Tea|95D5B4 B8D4D5 B2A0D6|mint lavender pastel soft
Reef Sunrise|002D2D 016965 7D8222 E77B60 ECA57D|teal coral warm cool
Ultraviolet Lagoon|01ADC4 236ECA 680EB2|cyan violet cool vivid
Sapphire Ember|051C7D 006FD7 F0DBB9 FB7C03|blue orange sapphire contrast
Navy Rosewater|061739 332C67 963D6C D18294|navy rose elegant
Sapphire Candy|003AA9 9656E9 FF78BE|sapphire pink vivid
Plum Citrus Spark|3B0D53 8831B3 E3E8CA B7EF09|purple lime contrast neon
Violet Afterglow|370C6F 773AC1 D080B6 FFBD98|violet peach sunset
Bubblegum Banana|F72FA7 FCEFE5 FCDE3D|pink yellow pop playful
Rosewater Horizon|E79DC4 FBE2D9 97DFC8 42A198|rose aqua pastel soft
Burgundy Brut|671722 992636 C3AF84 DDD3AE|burgundy champagne elegant
Mocha Lagoon|462C19 927453 319287 014C50|brown teal earth cool
Copper Tides|974C12 D2833B 44D0C1 01999A|copper turquoise metallic
Silver Sapphire|CACACA 899BAA 0159A1 002E64|silver blue metallic cool
Matrix Rain|000100 002D0C 028D2C 02F446|black neon green dark neon
Charcoal Fuchsia|181B1F 463845 B825A3 E33BDB|charcoal magenta dark contrast
Opal Spectrum|EEEEEE F3B8C4 E9DBA6 A3E2BF A0CFE7 C5B3EA|white pastel rainbow soft multicolor
Holly Berry Noir|BB0916 2A140C 01672D|red green dark christmas contrast
Marigold Lagoon|E28804 DBCDAA 06C7CF 039CAF|orange cyan complementary warm cool
Gummy Pop Riot|C817B7 FF8B7A EDEE31 A3E702|magenta lime candy neon multicolor
Teal Merlot|017272 11242D 6B1429|teal burgundy dark rich
Imperial Amethyst Gold|1B0043 6836B6 D8CDB1 D7A10C|violet gold jewel royal
Navy Coral Tide|0A2551 165093 9E509D E17249 EB8878|navy coral contrast
Citrus Tidepool|001244 026181 42C86C CDE809|lime navy teal contrast
Flamingo Lagoon|E876A6 EED4CF 52BFB9 027578|pink teal pastel tropical
Rocket Pop|D40C1A DDE5F2 0647C1|red blue ice contrast retro
Desert Oasis|D56F2C E3CB99 46B3A6|orange teal sand earthy
Gilded Navy|000525 0C3164 01735E B0922E DABC43|gold navy luxury metallic
Rose Pine Hollow|D5778E D8D1BB 296A3B 00220F|rose forest green muted
Lemon Orchid Sunset|F7D644 F59654 B33FBE|yellow orange magenta warm
Peacock Plume|015353 462494 C16ABA E7C03A|teal purple gold jewel
Primary Colors Parade|E62C2C F9E03F D1E9F5 1F5ED9|red yellow blue triadic primary
Citrus Orchard Fizz|F68000 E5CF4B 23A136 1E7CA1 6731A8|orange green purple triadic
Print Shop Prism|17D0D8 C817B7 F2DE3C|cyan magenta yellow triadic
Bazaar Spice|02736E 858F28 F9875E EEC651|teal coral gold split
Carnival Triad|6407AF F68000 32C364|violet orange green triadic vivid
Lantern Sea|003398 02876E D6A20A D55A44|blue amber coral split
Fire Ice Split|DF2321 A0A402 44D6D6 0067C8|red teal blue split contrast
Solar Plum Split|F9E03F 05B6AF 5449D0 A321AC|yellow indigo magenta split
Orchard Rose Split|0E9A3F B27A00 E8477C F3680F|green rose orange split
Twilight Marigold Split|5E218F FCB52C C0DD4D|purple amber lime split
Tropic Tetrad|F3821D 30C6BF 809CFF ED58A9 FF9434 B2E240|tetradic orange teal pink lime
Stained Glass Square|BC0013 1D54C1 02A38B E0BA31 05893E|tetradic red blue gold green jewel
Carousel Colors|F86AB5 9EA9FF 44D4E2 F7E04F FF7379 8843DB|tetradic pink cyan yellow violet
Spring Meadow Brook|DAF537 59DF56 03BB83 049A92 028A99|yellow green teal analogous fresh
Kelp Forest Deep|00734D 028078 007687 00568E|green teal blue analogous cool
Fathom Line|01858B 016082 03358A 2A0063|teal blue indigo analogous cool dark
Twilight Carnival|1E59CD 5A37D1 9222CC D121B9|blue violet magenta analogous vivid
Orchid Candy Sky|9563FE ED51E8 FFABC6|violet magenta pink analogous vivid
Peach Melba Sunrise|F283BD FF9A62 FFDB68|pink orange yellow analogous warm sunrise
Mango Dusk|F6922E F45693 B52CA1 6C1998|orange pink purple sunset warm
Lime Reef Plunge|DFFF47 82EEA8 5ED5C6 128FDB|lime aqua blue cool vivid
Pastel Cloud Nine|9CF4CE A7E5E8 A1DAFC D4BDFF|mint sky lavender pastel cool soft
Golden Hour Rose|CCCF76 CC8144 A83C33|gold coral rose warm sunset
Sea Glass Lemon|029287 41C09A 8BDEA7 FFDE65|teal mint lemon cool light
Night Garden Neon|474792 007DAE 029FA5 2EDD96 B8F652|indigo teal lime dark neon
Cyber Dusk Dive|8000B3 556DFE 7BEAFF|purple blue cyan cool vivid
Mango Chutney|C37901 C8C42E 69DC65|orange gold lime warm
Autumn Orchard|861405 C65E00 DFA203 CFC95D 759E4C|red orange gold olive warm earthy
Onyx and Gold Leaf|010101 393211 F9F084|black gold luxury metallic
Neon Grid Runner|000001 004759 37DCED|black cyan dark neon
Midnight Fuchsia Club|030102 650658 DF36D8|black magenta dark neon
Void Ultraviolet|010104 370C6F 9B48FB|black violet dark neon
Silver Rose Gleam|BEBEBE D48E9B E4387C|silver pink metallic soft
Gunmetal Gilt|222D34 516370 E9C85E|gunmetal gold metallic dark
Solstice Divide|E54056 FFA65F 6FD3BE 005A8C|warm cool red orange teal blue
Frostfire Ridge|124A8A 78AAB7 C88F48 B4322B|cool warm blue ice orange red
Ember Tide|BD0046 FF6E44 C4A300 68C183 026D61|warm cool orange aqua
Polar Sunrise|241463 3A81C0 64C8A9 FCEAAD FFAF31|cool warm navy blue gold
Cool Breeze Citrus|114CB4 04B3C3 B1ED76 EFE41D|cool warm blue lime yellow
Macaron Parade|E3A1BF E1D693 86D0B0 6ABDE4 A998DD|pastel multicolor candy soft
Candy Floss Dawn|EDBBC8 E89FB4 B1CFEA 8DB6DB B399C5|pastel pink blue lilac
Laser Grid Paradise|FF3571 BC03DC 36DCEC 02FDB9|neon pink violet cyan green
Synthwave Horizon|500090 F703C7 FF9DAC FFD5AE|synthwave retro neon purple pink orange
Acid Rainbow Glow|FF3571 FF9C3F FDF720 05FA76 36DCEC 8029E1|neon rainbow spectrum fluorescent
Toxic Lagoon|A3FC1E 02E79D 01A9CE|neon lime green cyan fluorescent
Cyber Citrus|E4F23D E89700 F1037D|neon yellow orange pink fluorescent
Neon Reef|28F7E4 3BC7FF 9D5BF4 FF7FC0|neon aqua blue violet pink
Midnight Orchard|000009 080E3E 3C0048 6B002E|dark navy plum berry
Obsidian Garden|010101 001C0B 05441D 517621|dark black green
Deep Space Teal|000004 00132A 014954 27AFAA|dark navy teal space
Ink and Ember|030A1C 13284B 862721 EC6F03|dark navy orange contrast
Seventies Sunbaked Diner|C65100 E88C03 F6C401 75C3A9 007176|retro vintage orange mustard teal
Polaroid Faded Summer|F39ABB FFDAB6 FDFBC0 B3E7D0 7FB2C8|vintage faded pastel muted retro
Art Deco Emerald Gold|04261F 0E5A45 D4AF37 0E5A45 04261F|art deco emerald gold symmetric jewel retro
Arcade Cabinet Glow|12003B 4B00B5 FF2E88 A7A2FF 00E5FF|retro arcade neon purple pink cyan
Vaporwave Coast|DD5AC0 9651EB 02B3D4 1DE276|vaporwave retro pastel neon pink purple blue green
Mid-Century Teal Mustard|1F6F78 E0A526 D2592E F1E3C6|retro vintage teal mustard rust cream
Diner Milkshake|FFC2CF FFF4E0 7ED7C9 CEC169 FE9899|retro pastel pink cream mint
Chrome Mirage|2B2F36 8A93A0 E6EAF0 7A8BA6 2B2F36|chrome silver metallic reflective symmetric
Titanium Sunrise|272C33 626972 B19983 DB8A47|titanium gray gold metallic
Peacock Ruby Court|0B5563 127C8A 7A1F5C B3123B|jewel peacock teal plum ruby
Tanzanite Garnet|2A2A72 5B3BA8 8E2C5A 6B1520|jewel tanzanite violet garnet
Citrine Amethyst|F5C638 FDDD6E FFACAA C296E8 754BAD|jewel citrine amethyst yellow purple
Topaz Sapphire Lake|F7CF52 FFF2A3 71E6D5 8EADF5 4C4DA4|jewel topaz sapphire orange blue
Opal Fire|C2DBE1 AFCCE7 D2BAE6 E8A5B0 EEA963|jewel opal iridescent pastel
Dragonfruit Duo|C32E85 8D409E|magenta purple duo vivid
Deep Sea Neon|0B2641 00D2DC|navy cyan duo contrast
Peacock Feather|0B6E4F 08A07A 16B8B0 1F8AC0 3D4FB8 6A2FA0 B0398F|peacock green teal blue violet jewel spectrum
Spearmint Plum Parlor|9CF4CE 23B79A 016EB5 5A1069 3A0738|mint plum vintage contrast
Vanilla Orchid Night|FBF8E1 EACAF7 A153CE 37145C|cream orchid purple elegant
Unicorn Aurora|E3A6DD B0A5F4 43B9EA 52D8B9 C3DA79|pastel rainbow aurora soft multicolor
Eight Bit Sunset|523C83 7F50AE BC5DBE F367A7 FF8887 FFB17F FFD57E FFF0B6|retro sunset purple pink orange yellow gradient
Rose Gold Midnight|EACABD D39B91 A96274 3D2246 10092A|rose gold plum midnight metallic elegant
Verdigris Bronze|301A08 804F1F C07322 63A894 1F7160|bronze verdigris metallic patina
Mint Chocolate Chip|B9FDDE 4EA683 5E3C24 3C2111|mint chocolate brown dessert
Glacier Flame|E3F4FF 9AD0F0 F2A65A D1471F|ice blue flame orange red contrast
Marigold Peacock|FACB39 5D9D6B 016E73 11397B|yellow green teal blue analogous
Aurora Veil|06131F 0B3B4A 127A6A 3DDC97 8EF2D0 7FD3FF B9A7F2 6A4FC9|aurora teal green mint lavender violet night
Rainbow Quartz Prism|FFB5B5 FFCB8D F5EF8F AEF9B2 92EDE5 B5D2FF D9AEFF FFB1E5|pastel rainbow spectrum soft eight
Tidal Spectrum|003C6A 026F86 03A59D 59C790 B1E079 FFE65A|cool blue teal green yellow analogous six
Apricot Tide|E3AD89 E6D9BD 319595 00343F|apricot teal cream warm cool soft
Saffron Plum Souk|D9AA1B D36D00 661359 27072E|saffron plum spice rich warm
Aquamarine Coral Shore|2FCDA7 D2CCA7 E96240 D90625|aquamarine coral cream tropical
Deep Teal Gilt|015053 007B7B CCAC17 F6D653|deep teal gold luxury
Turquoise Coral Butter|83DDD7 BFC665 FF8D70 E6DDA3|pale turquoise coral butter pastel summer
Trench Lantern|0E172F 133562 2470AD 00A17D C7A424|deep ocean blue amber contrast dark
Lilac Sage Tea|EBBFF5 BDE5F9 9FC48C 5E8E5F|lilac sage pastel muted soft
Blush Navy Ballet|FDC8CB DEA5B5 514D85 111F43|blush navy elegant contrast
Dusty Rose Teal Parlor|AB7580 DBA8AF 428787 005259|dusty pink teal vintage muted
Bronze Amethyst|9D621E CD9A50 9868BA 502684|bronze amethyst metallic jewel
Graphite Lime Ticker|020407 294142 ADDB46 F1FFC2|graphite lime dark neon contrast
Scarlet Lightning|000000 780108 DB000F EBC831|black scarlet gold dark dramatic
Candy Cane Mint|F8F8F8 F54748 F8F8F8 8FE6C1|white red mint playful contrast
Mochi Strawberry Matcha|FFD5D9 FCF7E0 A8DD9F 7FBA82|pastel pink cream matcha green soft
Cellar Door Teal|0C0403 421C18 094E3E 2F9379|dark brown teal earthy contrast
Platinum Aurora|E9EFF7 8DC9D1 3CB68C 52B3F4 D59CEB|platinum silver aurora pastel metallic
Brass Peacock|6D560C B09018 017470 003640|brass gold teal metallic jewel
Peach Midnight|FFBF9D FC8186 763C7C 302C60|peach midnight purple contrast
Ink Citrine|1D152F 503482 CFD507|indigo ink citrine yellow contrast
Crimson Peacock|DC143C 5E1A53 005256 209993|crimson red peacock teal jewel contrast
Pumpkin Spice Latte|FF7518 F3E2C7 462C19|pumpkin orange cream espresso warm autumn
Sunset Orange Skyline|FD5E53 F6AB6B 92CEE7 288DD4|sunset orange sky blue warm cool
Azure Coast Cream|0080FF 61C3F9 F2F1D2 EE83AF|azure blue butter pink summer
Voltage Blueprint|061335 0A5CFF 00ACE7 EAF8FF|electric blue dark ice vivid
Slime Time|39FF14 04CB9F 955BE3|neon green fluorescent purple toxic
Cyan Lightning|150A3C 3D3CC1 00E5FF C0FBE0|electric cyan indigo mint dark neon vivid
Sandbar Coral Tide|C2B280 FA9B82 A6AC51 33A6A0 005860|sand coral turquoise teal beach tropical
Indian Red Spice Market|CD5C5C CC8F5C EBBD57 286F73|indian red muted saffron teal vintage
Electric Lemonade Spark|FFFF33 FFC393 F51945|electric yellow orange red neon warm
Concrete Garden|808080 4A9A5E B9E365|gray green lime muted urban
Taupe Marigold Dusk|8B7E74 9B7998 E3B916|taupe mauve marigold muted earthy`;
      SLT_PACK_2.split("\n").forEach((ln) => {
        const [name, cols, tags] = ln.split("|");
        if (name && cols) gradientPresets.push({ name, colors: cols.trim().split(" ").map((h) => "#" + h), tags: (tags || "").trim() });
      });



      
      const SLT_PACK_3 = `Amber Estuary|02F386 8442FD FEBC88 02E805|vivid curated neon gradient
Velvet Meadow|2A03E8 FC5107 4FF557 409AED|vivid curated neon gradient
Quiet Bloom|490BE6 B930FB 6BF940 B4D67B|tropical curated tropical gradient
Wild Nebula|CC6317 05F687 AF50E6 E50E02|vivid curated neon gradient
Hidden Terrace|223C0F 23EE1D A927D7|copper curated copper gradient
Golden Solstice|1AFD47 4B84E0 D941AF A75D1C|spectrum curated spectrum gradient
Silver Aurora|0D2C3F 24E37F 3F33D3 C0C898|berry curated berry gradient
Misty Rainfall|DE1423 21FD33 2F2EF6 F31DC2|vivid curated neon gradient
Faded Cove|94851D BBF302 795AF5 4997EA|tropical curated tropical gradient
Luminous Lagoon|03FBF9 ED21DB EBFE8C 0EE09C|vivid curated neon gradient
Secret Garden|18CD2B 04DC33 FD51BC D462E5|tropical curated tropical gradient
Opal Cascade|CD6E03 34E634 24CFED|spectrum curated spectrum gradient
Distant Marsh|15E0E0 2585FD A0E6D2 D427CC|bright curated citrus gradient
Soft Briar|20B8F8 9A2AED EF301C A1EE0A|spectrum curated spectrum gradient
Burnished Penumbra|ADC40D 75F712 EB95EA|tropical curated tropical gradient
Electric Tidepool|4ADAE8 2448F7 A3E8DF|bright curated citrus gradient
Ancient Summit|3A0F10 697A15 2E9842 A62A95|dark curated nocturne gradient
Iridescent Dune|62234E 7D1419 45D92B|luxury curated regal gradient
Satin Thicket|14EF2A 280BFD ED4166 CFF531|vivid curated neon gradient
Dusky Heath|77692D 5257D0 70C176|mineral curated mineral gradient
Radiant Ridge|57801E 8B3C18 61D268 E095E0|berry curated berry gradient
Hushed Vesper|253DFC 614DF2 BCDEFA CA466A|bright curated citrus gradient
Glacial Mirage|748516 46EE1A 2693D6 D2BCF3|aurora curated aurora gradient
Sunlit Reef|14C309 291AF8 F47597|vivid curated neon gradient
Twilight Glacier|B5218B FD1444 84FAE7 59F06A|tropical curated tropical gradient
Prismatic Basin|3D1946 5E1424 737917 2E217A|dark curated nocturne gradient
Woven Vale|604B0F D3E02B 515AB5|copper curated copper gradient
Dreaming Oasis|D604B8 FCF448 5FFDE9|vivid curated neon gradient
Moonlit Opaline|2B42DE FC46E1 DFC713 18D74D|spectrum curated spectrum gradient
Cinder Orchard|768731 8B4BD2 70BFB0 D3A3A8|mineral curated mineral gradient
Petal Wilds|A207DA F408FA 90F986|tropical curated tropical gradient
Drifting Harbor|481122 D14D21 68E728 9BD5C8|aurora curated aurora gradient
Saffron Rivulet|941291 A20F82 69D87A|copper curated copper gradient
Lucent Atoll|CE289D 822EC9 E3D081 CCE4D1|floral curated floral gradient
Enchanted Cavern|520ABE F4865D 85FAB3 0F45FD|vivid curated neon gradient
Weathered Jade|F70295 FA2237 E78DF6 B5DA4D|bright curated citrus gradient
Still Monsoon|0F2F19 2E9FA7 7C1EE4 E9B5DC|aurora curated aurora gradient
Vivid Horizon|FDD60A 73FE87 668BE1 DD0DE6|spectrum curated spectrum gradient
Polished Quartz|173B1D 1A8D87 33216E 7E9F2A|dark curated nocturne gradient
Whispering Sanctuary|9A338C 34D15F C5AC9D 79A6D7|mineral curated mineral gradient
Crimson Fjord|994A18 F79B28 6360E5 3ED5BE|tropical curated tropical gradient
Pale Comet|776C11 C32421 72E22C|berry curated berry gradient
Deep Citrine|3BB777 1FD32F 958BD6|floral curated floral gradient
Bright Canopy|BDBD15 26E3EA FC95ED E98232|vivid curated neon gradient
Shadowed Grotto|449919 25AE34 C569E4 CEB5C6|copper curated copper gradient
Gentle Ember|506617 1F6335 414FB5 CD8C8A|luxury curated regal gradient
Velour Canyon|20FD8B 204DF4 E226EA E26734|spectrum curated spectrum gradient
Wildflower Crescent|F9620F FDF025 E08F94 74E6AC|bright curated citrus gradient
Sable Afterglow|1E5B86 198D66 311FE2|berry curated berry gradient
Lucid Tundra|531A74 671A1C 6FBE4D C3D7E1|luxury curated regal gradient
Amber Lagoon|C0DE1C 6EFD41 E2C181 69DACD|bright curated citrus gradient
Velvet Garden|E50674 F0E56E 39DB4F 1472B2|spectrum curated spectrum gradient
Quiet Cascade|E00F87 F43333 45EFE4|tropical curated tropical gradient
Wild Marsh|125C2E 2F6693 D155B1 CACB8F|luxury curated regal gradient
Hidden Briar|3E3314 88DE2E 5CCAB4 8C8FD6|aurora curated aurora gradient
Golden Penumbra|2DAFBA 4CD865 9D8CE2 E5CBC2|floral curated floral gradient
Silver Tidepool|AB16CF F84F72 7BF71D|spectrum curated spectrum gradient
Misty Summit|0BDB90 63FBFB 7DE887 BA71D8|bright curated citrus gradient
Faded Dune|415D13 236E2E 8160CC|luxury curated regal gradient
Luminous Thicket|9A0849 82F505 9BD3F1 E638F0|vivid curated neon gradient
Secret Heath|5B1C53 9A18EF D85E4B A0DDDB|berry curated berry gradient
Opal Ridge|155259 3879D1 E81CE7 E196A4|aurora curated aurora gradient
Distant Vesper|0B79B4 286FFD EFDB49 E85C7E|tropical curated tropical gradient
Soft Mirage|6D3380 4EBC33 BB9C9C|mineral curated mineral gradient
Burnished Reef|4318ED AE2CF5 C9DCF8|bright curated citrus gradient
Electric Glacier|0C0A37 781C69 93271D 32748B|dark curated nocturne gradient
Ancient Basin|0376FC F2025A BBEC79 18C5A9|vivid curated neon gradient
Iridescent Vale|472111 D71A79 A4D727|berry curated berry gradient
Satin Oasis|352E57 A4CB42 B27B93 9EE3BF|mineral curated mineral gradient
Dusky Opaline|3F180E CE9830 2FE342|aurora curated aurora gradient
Radiant Orchard|2B04E5 E44B9A E1EF0C|spectrum curated spectrum gradient
Hushed Wilds|1C4722 1B5971 D64CDC|luxury curated regal gradient
Glacial Harbor|18565B 0D0D3D 8B3587 28934C|dark curated nocturne gradient
Sunlit Rivulet|5002E9 F035F8 8381E4 CA9035|bright curated citrus gradient
Twilight Atoll|B4A735 B43E40 9FE3A6|floral curated floral gradient
Prismatic Cavern|1CB258 3AEEAD FA735B|tropical curated tropical gradient
Woven Jade|E206F4 EEFD21 6DEAE6 2F13AE|vivid curated neon gradient
Dreaming Monsoon|8A4F25 911C47 8DD139 7168D5|berry curated berry gradient
Moonlit Horizon|1459BC 0B0CF1 E9DB6D|tropical curated tropical gradient
Cinder Quartz|67EC16 7FE9EA 8D56D8 AB0A26|spectrum curated spectrum gradient
Petal Sanctuary|242C41 BABA33 C25DBE|mineral curated mineral gradient
Drifting Fjord|13878F 27BE45 3E42DC|berry curated berry gradient
Saffron Comet|18A7D4 1C92FD F7B930|tropical curated tropical gradient
Lucent Citrine|A3AD5C B2CE47 A6E199 B3A1DB|ocean curated coastal gradient
Enchanted Canopy|F1107F E6FB1F 1CF27D|spectrum curated spectrum gradient
Weathered Grotto|39C567 5FDD34 C8D0E4 D2AEB5|floral curated floral gradient
Still Ember|338736 A72E71 6882B1 D0BE98|mineral curated mineral gradient
Vivid Canyon|B66687 B64C45 D7C77B CA91CA|nature curated botanical gradient
Polished Crescent|B01AE7 FD4094 CA9FF8 D2D658|bright curated citrus gradient
Whispering Afterglow|287334 1FA054 8193BB B884B9|earthy curated earth gradient
Crimson Tundra|23277B 19A8C4 EB6AED|berry curated berry gradient
Pale Estuary|9BB61A B7E94F BE34F6|tropical curated tropical gradient
Deep Meadow|440931 F01A8B 6BDDA0 96D0C7|copper curated copper gradient
Bright Bloom|D1912D DA315B 77D774 CBDCED|floral curated floral gradient
Shadowed Nebula|229DD2 D821EF D93C0D|spectrum curated spectrum gradient
Gentle Terrace|131F2A 6A17B1 E1A757 A5BFAA|luxury curated regal gradient
Velour Solstice|38993E CF40CD 80A9CB|mineral curated mineral gradient
Wildflower Aurora|2E400C 7EAA1A 6534D9 CBBCD5|copper curated copper gradient
Sable Rainfall|5E8F4A 54E952 C5E87F CDC6D6|earth curated desert gradient
Lucid Cove|5F9C10 4092FD F48CBE ECCE1D|vivid curated neon gradient
Amber Thicket|68148D F40AF7 8CFEB9 59E133|tropical curated tropical gradient
Velvet Heath|B30F11 C1FD67 54F8E0|spectrum curated spectrum gradient
Quiet Ridge|0D4B46 1D8DE1 BE78D5|aurora curated aurora gradient
Wild Vesper|361E3E AE2795 945664 B0C897|earthy curated earth gradient
Hidden Mirage|222BAE 22B0D1 E087B5 EEF1DF|floral curated floral gradient
Golden Reef|26F523 85FEC1 C7EB6D 3F3DDB|bright curated citrus gradient
Silver Glacier|383E2D 51786F 6F61B0|muted curated smoky gradient
Misty Basin|0C164E 1BE6DF A840DB A6D48C|berry curated berry gradient
Faded Vale|990E3E 7EFD30 2879FD|vivid curated neon gradient
Luminous Oasis|0D3940 391BAA D5424F|luxury curated regal gradient
Secret Opaline|839BA5 6C95CB 746EC8 8ACEB0|nature curated botanical gradient
Opal Orchard|5B3041 37AF9E C0BF56 8E8BD6|mineral curated mineral gradient
Distant Wilds|2551A4 1D0CF4 C7FD67 DA8149|tropical curated tropical gradient
Soft Harbor|562060 A118CE 79C842 93BC99|copper curated copper gradient
Burnished Rivulet|3B2129 993C40 A3C84E 77C197|earthy curated earth gradient
Electric Atoll|252B08 127A12 2E6B84|dark curated nocturne gradient
Ancient Cavern|47305D 6F4146 93A95A|muted curated smoky gradient
Iridescent Jade|FD33DE FD3D3D E697F2|bright curated citrus gradient
Satin Monsoon|B471D3 E17EE5 EEE2E9 AFD9AF|frost curated ice gradient
Dusky Horizon|8C4240 3B90BC 92D288|mineral curated mineral gradient
Radiant Quartz|774B25 97941A 53DE92 9CBFDE|aurora curated aurora gradient
Hushed Sanctuary|582E1B DB1386 DAD423 BBC2DC|berry curated berry gradient
Glacial Fjord|3B6739 4ADA70 BAEBCF D1A0B7|ocean curated coastal gradient
Sunlit Comet|CC6B2D FDBD0F 3B42EE|tropical curated tropical gradient
Twilight Citrine|E9AC10 42FD45 2550D5|spectrum curated spectrum gradient
Prismatic Canopy|4F3D16 E3B420 7FA7E5 8F92D0|copper curated copper gradient
Woven Grotto|ACD266 C8E7D0 DFAFE2 E4C3BE|soft curated pastel gradient
Dreaming Ember|D5396C CA2BDA E8EBA9|floral curated floral gradient
Moonlit Canyon|0E4410 0B3131 351C6B|dark curated nocturne gradient
Cinder Crescent|4D8127 449232 42ADB3|earthy curated earth gradient
Petal Afterglow|38200E 74AB33 60A3CA E8CEE0|luxury curated regal gradient
Drifting Tundra|02E7BF 9336FD F3D68A|vivid curated neon gradient
Saffron Estuary|530E25 CD0F1D 47CB81|copper curated copper gradient
Lucent Meadow|2B6654 CA342F 8188CC|mineral curated mineral gradient
Enchanted Bloom|E22B15 EC5631 5991E8|tropical curated tropical gradient
Weathered Nebula|93288D CF2896 BE90E3 B2D4A0|earth curated desert gradient
Still Terrace|2494E8 5B5EFD 85F0F6 DA6193|bright curated citrus gradient
Vivid Solstice|15D62C 68BAED D611F5|spectrum curated spectrum gradient
Polished Aurora|222A09 194525 2D5E8C 95522B|dark curated nocturne gradient
Whispering Rainfall|38292E 6B7532 8EBC94 A178BA|muted curated smoky gradient
Crimson Cove|771343 9C14F1 D27E7E|berry curated berry gradient
Pale Lagoon|AB4243 E17BE0 C6D89B BBD1D3|floral curated floral gradient
Deep Garden|029CA6 FB06FC FDCA5C 12E72B|vivid curated neon gradient
Bright Cascade|198314 1BB65A B954AA|copper curated copper gradient
Shadowed Marsh|724CAB A1729C CD6384|nature curated botanical gradient
Gentle Briar|29414D CE924B 9952BD C9E8B8|mineral curated mineral gradient
Velour Penumbra|734C29 704F22 61C34C|earthy curated earth gradient
Wildflower Tidepool|02D013 7CF6D3 8CF27A|bright curated citrus gradient
Sable Summit|11676C 1525CC D574C8 F0C5C5|aurora curated aurora gradient
Lucid Dune|909020 D08B6D 7CD0B1 C3C0DA|floral curated floral gradient
Amber Oasis|917C2C C7C43B DCB07A CCD9E8|earth curated desert gradient
Velvet Opaline|A7C237 93D788 81C084|ocean curated coastal gradient
Quiet Orchard|881721 BE12C9 E48629|berry curated berry gradient
Wild Wilds|785A7C B94C80 CD6E64|nature curated botanical gradient
Hidden Harbor|D35017 A3F281 3ACAE5 3B07C1|spectrum curated spectrum gradient
Golden Rivulet|14A703 5C78EE E74671|vivid curated neon gradient
Silver Atoll|72703F 468967 697391|muted curated smoky gradient
Misty Cavern|132F55 3A1BE1 D03C77|aurora curated aurora gradient
Faded Jade|9CE0D1 A0A8D2 E1D0BB BEE0A5|soft curated pastel gradient
Luminous Monsoon|290F0A 3B5412 1F503E A03B59|dark curated nocturne gradient
Secret Horizon|704B38 4173CD A1C99D C582CB|mineral curated mineral gradient
Opal Quartz|25A066 1DCEB4 6ADA71|earth curated desert gradient
Distant Sanctuary|9EC72D B9733D 6FDF97|floral curated floral gradient
Soft Fjord|EC4E0E CFE954 F497A1|bright curated citrus gradient
Burnished Comet|D607D3 E73C3A 47F32F 1CA8A7|spectrum curated spectrum gradient
Electric Citrine|84AA56 27D127 8ED49F|ocean curated coastal gradient
Ancient Canopy|626084 B07ECF D163C5|nature curated botanical gradient
Iridescent Grotto|5A1E15 C44614 65DEE2 BDD8E5|copper curated copper gradient
Satin Ember|FD0B17 FED375 F698C6 59B546|bright curated citrus gradient
Dusky Canyon|A50814 28FD1D 3D75EE D20C67|vivid curated neon gradient
Radiant Crescent|342509 B0DE12 44D6A1|aurora curated aurora gradient
Hushed Afterglow|242532 976694 BDA588 78B6B1|muted curated smoky gradient
Glacial Tundra|2C4D60 383DDB 9FD0DD CCB7A9|earth curated desert gradient
Sunlit Estuary|2B665A 4D9CA5 7457AB C4A1AB|earthy curated earth gradient
Twilight Meadow|712625 A9A418 55C4AC|luxury curated regal gradient
Prismatic Bloom|B1E72F 1EF8CD 200EF4|spectrum curated spectrum gradient
Woven Nebula|439CBB 25DC87 E5B2EA|floral curated floral gradient
Dreaming Terrace|D1BE43 D6DEA9 E1EFE2 C7C6D9|frost curated ice gradient
Moonlit Solstice|5B2E7C 2961AD E653C1 B4E6A7|berry curated berry gradient
Cinder Aurora|270C21 824E23 88A71C 56458D|dark curated nocturne gradient
Petal Rainfall|3C9A88 52B3DE 67AED9 D9B6AC|ocean curated coastal gradient
Drifting Cove|13303E 2383D6 BF433C|copper curated copper gradient
Saffron Lagoon|AD09DC FAD555 3EFD73 151BBE|vivid curated neon gradient
Lucent Garden|A8382D CF3782 A7D998|floral curated floral gradient
Enchanted Cascade|19D79A 51F3F7 F7956F D45A98|tropical curated tropical gradient
Weathered Marsh|131033 2E24B0 975381 C1B27B|earthy curated earth gradient
Still Briar|143A13 18EC93 3F4ACD EEA8E9|aurora curated aurora gradient
Vivid Penumbra|2E3F39 4C4B85 B15A9E|muted curated smoky gradient
Polished Tidepool|16151E 3D2F40 A6549F ADBBA1|tonal curated monochrome gradient
Whispering Summit|572246 AC7433 4FD55F C9C9DC|luxury curated regal gradient
Crimson Dune|A17715 51FDE0 E433F5|vivid curated neon gradient
Pale Thicket|A927B1 2A2AE1 DF9DA5 D8E5D4|floral curated floral gradient
Deep Heath|D4E323 66F2A5 0D09DA D11373|spectrum curated spectrum gradient
Bright Ridge|162B42 16B987 8993D5 C9C774|berry curated berry gradient
Shadowed Vesper|195E35 0B3644 261C88 616D2E|dark curated nocturne gradient
Gentle Mirage|4D29B1 8B04E1 62FC39|tropical curated tropical gradient
Velour Reef|266279 295CE4 D4906A|copper curated copper gradient
Wildflower Glacier|451952 CD62D0 BB52DD C8E3C0|earth curated desert gradient
Sable Basin|F00AEE F195A4 C08FE6|bright curated citrus gradient
Lucid Vale|2B2E0E 31CC0E 3CC8DF|aurora curated aurora gradient
Amber Monsoon|C054CE CD8DCA EEE2E3|frost curated ice gradient
Velvet Horizon|76562B D5BE89 AFCF81 ADA9D5|ocean curated coastal gradient
Quiet Quartz|222069 862C79 D4BA36 CDE6D7|luxury curated regal gradient
Wild Sanctuary|556146 4DB173 6F71BC CFBFBD|muted curated smoky gradient
Hidden Fjord|60133A 6E4D14 375D18|dark curated nocturne gradient
Golden Comet|1F216D 6A21ED C9C983 B2C490|copper curated copper gradient
Silver Citrine|15A990 4A13FD EC3B8A D8D130|spectrum curated spectrum gradient
Misty Canopy|70FB03 96F473 F7E387|bright curated citrus gradient
Faded Grotto|0E837D 3383DF ECA76C EA2E6F|tropical curated tropical gradient
Luminous Ember|7D4094 D91CC6 C46BE6|earth curated desert gradient
Secret Canyon|8DC996 B5E1D8 E2C7D6 DBD088|soft curated pastel gradient
Opal Crescent|1A3817 167A5B B041C5 E7DCCC|luxury curated regal gradient
Distant Afterglow|F3256E FA7758 F2C1E9 6ED456|bright curated citrus gradient
Soft Tundra|782B76 C12B36 B3CC46|aurora curated aurora gradient
Burnished Estuary|70AF9B 5493A9 839CDD|nature curated botanical gradient
Electric Meadow|212219 586147 89C179 BBAFC5|tonal curated monochrome gradient
Ancient Bloom|4C124C 5E0F1E 4F5220|dark curated nocturne gradient
Iridescent Nebula|951717 B1412F 84D7D7|copper curated copper gradient
Satin Terrace|765E27 AEC21D D08764|earth curated desert gradient
Dusky Solstice|637630 7E963A 50BE77 6881C4|earthy curated earth gradient
Radiant Aurora|79A3CB 6A80E4 C9B4D8 E4D8C9|frost curated ice gradient
Hushed Rainfall|1442B2 DC72ED F87F2C 18F203|spectrum curated spectrum gradient
Glacial Cove|B538C4 8C34E3 D6B8A2|floral curated floral gradient
Sunlit Lagoon|FD1436 FD9726 E77EB6|bright curated citrus gradient
Twilight Garden|576845 C467C0 ACC9C4|mineral curated mineral gradient
Prismatic Cascade|326E50 2B4568 9F7A9D|muted curated smoky gradient
Woven Marsh|B59F68 95B045 88D06B|nature curated botanical gradient
Dreaming Briar|228062 1AB4C3 7D42C7|aurora curated aurora gradient
Moonlit Penumbra|823B6D B33046 E78DE7 9CD2AE|earth curated desert gradient
Cinder Tidepool|352E15 4B8421 1A996A 8E2D38|dark curated nocturne gradient
Petal Summit|792E6D C92D78 BAA64B|earthy curated earth gradient
Drifting Dune|158C8D 12E8EF C64E6E D9A1A2|copper curated copper gradient
Saffron Thicket|CED1B0 9CE38D EEDCF1|soft curated pastel gradient
Lucent Heath|C9443D E1B397 E4EAD8 9ABFD3|frost curated ice gradient
Enchanted Ridge|30FDE8 3074F9 6AF2DC|bright curated citrus gradient
Weathered Vesper|741B1D B51C96 C1944D A6BEE4|berry curated berry gradient
Still Mirage|3FB823 D8E247 A7E5E1|floral curated floral gradient
Vivid Reef|0E9D6E B53CEA FD603B 27EE11|vivid curated neon gradient
Polished Glacier|AB4A2C D9B038 DE8F90 CED9DB|earth curated desert gradient
Whispering Basin|D5C7D7 C9B8DF D5D9CB ABC2C0|pearl curated pearl gradient
Crimson Vale|3FA234 79DD7E BDE0CC|ocean curated coastal gradient
Pale Oasis|99B05A 7CA983 8ADFA9|nature curated botanical gradient
Deep Opaline|310D15 CAAA23 6BDDC6 AD9DC3|luxury curated regal gradient
Bright Orchard|68175A EC2337 CCEE74 B6E8C5|aurora curated aurora gradient
Shadowed Wilds|57A120 67F14C DD86EE 4743EE|tropical curated tropical gradient
Gentle Harbor|251E5A 94A03A C09DB8|mineral curated mineral gradient
Velour Rivulet|85782B 6DB31A 516BCE A493C0|copper curated copper gradient
Wildflower Atoll|773A61 A58E59 7CC276|muted curated smoky gradient
Sable Cavern|4D1D4D B542AB B73C3F|earthy curated earth gradient
Lucid Jade|C99ACC D79595 DEF2E6 BAC9E5|soft curated pastel gradient
Amber Ember|218E5A 25B08F 5FD264 BEA0B9|earth curated desert gradient
Velvet Canyon|134B33 275FC7 D1246D D9DACB|luxury curated regal gradient
Quiet Crescent|392D3E 5F4558 925E74 94C2A3|tonal curated monochrome gradient
Wild Afterglow|A1F845 4DF02A DADF86 4F72D1|bright curated citrus gradient
Hidden Tundra|5D84D4 AE8DDF E6D9E8 CAD398|frost curated ice gradient
Golden Estuary|E3078C E7B343 0FDB67|spectrum curated spectrum gradient
Silver Meadow|74939A 7085B1 896AC9|nature curated botanical gradient
Misty Bloom|533619 B61124 B7CE55 B7B1EA|berry curated berry gradient
Faded Nebula|9D3C8C C14580 E0BCC6 E0F0EA|ocean curated coastal gradient
Luminous Terrace|136594 F6139E C8EF58|vivid curated neon gradient
Secret Solstice|092A1F 1C4E75 60267A 49CD35|dark curated nocturne gradient
Opal Aurora|595B1A 567325 43AF5C|earthy curated earth gradient
Distant Rainfall|32453E 4555AF A988A7 B8C1A9|muted curated smoky gradient
Soft Cove|1E1C15 556045 5AB15B|tonal curated monochrome gradient
Burnished Lagoon|1F2578 662399 EA3943 C1CD84|aurora curated aurora gradient
Electric Garden|70842E 7CB814 6B46CC|copper curated copper gradient
Ancient Cascade|D99314 4CF540 11A4D1 A63BE2|spectrum curated spectrum gradient
Iridescent Marsh|2077CF 6073E8 D8F554|tropical curated tropical gradient
Satin Briar|164A3F 16136F 5B2366|dark curated nocturne gradient
Dusky Penumbra|E3CCAE D9E2A0 E3DFF1 CB9DC6|soft curated pastel gradient
Radiant Tidepool|424780 4743BD BEA2D0 BCD39E|ocean curated coastal gradient
Hushed Summit|7D6C57 A4BC6A AFE4A7|nature curated botanical gradient
Glacial Dune|02D38C 4DC7F4 AAF2C5 8E2FD1|bright curated citrus gradient
Sunlit Thicket|0D3A3B 26963E 798FE2|berry curated berry gradient
Twilight Heath|9802F3 EEC021 3FF8AA|vivid curated neon gradient
Prismatic Ridge|792745 8F2939 94A351|earthy curated earth gradient
Woven Vesper|2B8486 227AD9 6EE5D4|earth curated desert gradient
Dreaming Mirage|68D262 76D691 D4E2E7 D9ABC8|frost curated ice gradient
Moonlit Reef|345886 886939 D0A6D3 95CB94|mineral curated mineral gradient
Cinder Glacier|B7A59B E0B6C1 C9D8D5|pearl curated pearl gradient
Petal Basin|5D3059 734436 A0AF7C A1AABB|muted curated smoky gradient
Drifting Vale|5D133F BE161B 5ABD5E A2ACBC|luxury curated regal gradient
Saffron Oasis|2055A7 32DBD1 E6C8E6 D9D2B0|floral curated floral gradient
Lucent Opaline|1B0A29 8A174E B4921D|dark curated nocturne gradient
Enchanted Orchard|C198A4 F2DFDE E1EFEE 9A8FCF|soft curated pastel gradient
Weathered Wilds|156181 1026E9 E92CD5|aurora curated aurora gradient
Still Harbor|0B5539 1A8B82 D9345A|copper curated copper gradient
Vivid Rivulet|1D346A 1EAC9D 7A5DCE|berry curated berry gradient
Polished Atoll|180CB0 A349F4 C9F892 BB9235|tropical curated tropical gradient
Whispering Cavern|3E6C22 329D30 3EA3B1 BAB2C7|earthy curated earth gradient
Crimson Jade|2B6BEB BA98F1 C0DAF9 D12F63|bright curated citrus gradient
Pale Monsoon|542741 51CEA0 CEBC8C|mineral curated mineral gradient
Deep Horizon|4A6D86 4B66C5 8E84E0|ocean curated coastal gradient
Bright Quartz|4C15B6 F82729 BFEF1B|spectrum curated spectrum gradient
Shadowed Sanctuary|84A79A 61A4A7 5C82CA BFE3BE|nature curated botanical gradient
Gentle Fjord|1C292B 436880 4F5F88|tonal curated monochrome gradient
Velour Comet|B7E191 C3E2BD B2E2DA|frost curated ice gradient
Wildflower Citrine|BAC29C E0DAB4 D8D6E3|pearl curated pearl gradient
Sable Canopy|3934BA 81BAD2 DA7CBB|floral curated floral gradient
Lucid Grotto|0B1928 1E0B38 8A1A40 2C9F9A|dark curated nocturne gradient
Amber Terrace|F6D402 0CEBB5 D043FD FD601A|vivid curated neon gradient
Velvet Solstice|913655 C84519 E476B2 D2E5E1|earth curated desert gradient
Quiet Aurora|944B6F DA2F2A DCADA2|ocean curated coastal gradient
Wild Rainfall|175862 137BAB BD4243 D8B2A2|copper curated copper gradient
Hidden Cove|2A7419 AE9514 3CD4AF|berry curated berry gradient
Golden Lagoon|4597E4 F15BE1 EAA24E|spectrum curated spectrum gradient
Silver Garden|263135 2C3A4A 534EA6 CDC9BA|tonal curated monochrome gradient
Misty Cascade|8D78C3 D3B1DD C6DBAF B3DAD9|soft curated pastel gradient
Faded Marsh|1D351D 53747C 7F648B BFBDA7|muted curated smoky gradient
Luminous Briar|DECF18 79FC49 F3E6CA|bright curated citrus gradient
Secret Penumbra|28C768 4EEFB1 FA698A E644D8|tropical curated tropical gradient
Opal Tidepool|193F12 1AD3AC AB6AC6|luxury curated regal gradient
Distant Summit|3A4E5C 996C29 A683AC|mineral curated mineral gradient
Soft Dune|77AABF 7983E7 E7E1EF|frost curated ice gradient
Burnished Thicket|250E1C 36280D 18660F 743F9D|dark curated nocturne gradient
Electric Heath|953A0B 2DFD7B 714BFD|vivid curated neon gradient
Ancient Ridge|0E262D 3C5BCE E647BC|aurora curated aurora gradient
Iridescent Vesper|3A2D73 502F73 A66D8F CFC898|earthy curated earth gradient
Satin Mirage|59961D D1BE61 9CD2CE D59BDC|floral curated floral gradient
Dusky Reef|253326 57786C 4F8490|tonal curated monochrome gradient
Radiant Glacier|705679 AB4C99 D8B2C3|nature curated botanical gradient
Hushed Basin|C3D3C2 D1E7C8 E5E0E8 C7A1A0|pearl curated pearl gradient
Glacial Vale|DA1540 F8FD69 4BDFAF 1807F9|spectrum curated spectrum gradient
Sunlit Oasis|388D1F C49B0B 41C764 C478A9|berry curated berry gradient
Twilight Opaline|AB734E BDA646 D5D963|ocean curated coastal gradient
Prismatic Orchard|B865B3 E494BC EDE7E3 D0E7DB|frost curated ice gradient
Woven Wilds|292116 B4BA30 589C54|earthy curated earth gradient
Dreaming Harbor|1A0F3A 650F5E 684115|dark curated nocturne gradient
Moonlit Rivulet|1F290A 32B72B 5A5AD0 DDB1B5|luxury curated regal gradient
Cinder Atoll|943F75 9159D9 CFA97F|floral curated floral gradient
Petal Cavern|4D1856 E81ADB DBAB77 D4EEB8|aurora curated aurora gradient
Drifting Jade|361471 961DE1 BBDB80|copper curated copper gradient
Saffron Monsoon|82914D 7DBD5F 7AD283 D6C19B|nature curated botanical gradient
Lucent Horizon|272F36 834896 AC8364|muted curated smoky gradient
Enchanted Quartz|71A109 20CFFD EE3CE1 FDCD25|vivid curated neon gradient
Weathered Sanctuary|387878 B96C59 985EC2|mineral curated mineral gradient
Still Fjord|225163 4255C4 A2D8E3|earth curated desert gradient
Vivid Comet|1CB77B 5E60FD F356CA|spectrum curated spectrum gradient
Polished Citrine|39311D 625B29 61CB49 A3BEC3|earthy curated earth gradient
Whispering Canopy|1864F5 5E37FD 98DBE6|bright curated citrus gradient
Crimson Grotto|6A3AAD AD7FCA DF8BE3 C7E2B9|ocean curated coastal gradient
Pale Ember|23D465 02CCE3 FC6733|tropical curated tropical gradient
Deep Canyon|4A5315 CA681C 66C877|berry curated berry gradient
Bright Crescent|AEB9DD C1B8EE E6E6BA|soft curated pastel gradient
Shadowed Afterglow|201764 9F3182 AAD02A|luxury curated regal gradient
Gentle Tundra|3F120F BE9F1D 53D22E C2EFE8|aurora curated aurora gradient
Velour Estuary|B38CC7 DCD8E4 E9ECE4|pearl curated pearl gradient
Wildflower Meadow|441240 2F1C0D 8FB61C|dark curated nocturne gradient
Sable Bloom|B2025C 6CD512 66D0F8|vivid curated neon gradient
Lucid Nebula|B25E79 CA6C79 C2B58F|nature curated botanical gradient
Amber Briar|62CE7C B7EADB D2DCE9 E1C8D3|frost curated ice gradient
Velvet Penumbra|261B26 6E5057 BD7D7F|tonal curated monochrome gradient
Quiet Tidepool|855E35 DE2F4B BCEEB9|floral curated floral gradient
Wild Summit|9A3F76 D05496 DE7ECA|earth curated desert gradient
Hidden Dune|376F78 4B3A5B BE7381|muted curated smoky gradient
Golden Thicket|815340 5F8FB4 82C072 D8BFE5|mineral curated mineral gradient
Silver Heath|4D39AF B086CF BC87CC|ocean curated coastal gradient
Misty Ridge|1452ED D54DEC E08D36|spectrum curated spectrum gradient
Faded Vesper|58C72C 63F43C EE46E0|tropical curated tropical gradient
Luminous Mirage|5A310D 93151F CFE045|berry curated berry gradient
Secret Reef|F31045 F37F85 F462C7|bright curated citrus gradient
Opal Glacier|573D20 C08A25 568FC6|copper curated copper gradient
Distant Basin|9867A7 C07A99 CE6A7B B8AFC6|nature curated botanical gradient
Soft Vale|91A7C3 D1BEE7 EFEFE1 7DDA88|soft curated pastel gradient
Burnished Oasis|1B8521 30DCA1 765BEC|aurora curated aurora gradient
Electric Opaline|191923 493A6D 947EA1|tonal curated monochrome gradient
Ancient Orchard|28522A 308952 599FAE|earthy curated earth gradient
Iridescent Wilds|5F5611 18631A 1D525F 792E29|dark curated nocturne gradient
Satin Harbor|654536 4E7B3C 68B3B3|muted curated smoky gradient
Dusky Rivulet|43848B 9B4723 8577A1 D1E0C6|mineral curated mineral gradient
Radiant Atoll|152F31 271E97 C2686A C7E5BB|luxury curated regal gradient
Hushed Cavern|853CC8 4454CE E494A0|floral curated floral gradient
Glacial Jade|2E3B90 5835C2 A981DC|ocean curated coastal gradient
Sunlit Monsoon|B1BEC7 D3E6E9 D7C7C8 BDD4B1|pearl curated pearl gradient
Twilight Horizon|9774C2 BF71E6 EFE1EA|frost curated ice gradient
Prismatic Quartz|4C288B 843FAC 7C78C6 E3DFCB|earth curated desert gradient
Woven Sanctuary|E20544 FA957E E384E9 9FC16E|bright curated citrus gradient
Dreaming Fjord|E12F13 F6AA3A 62A2E1|tropical curated tropical gradient
Moonlit Comet|901945 611688 DB9887 8CD4D8|berry curated berry gradient
Cinder Citrine|1DE523 6A4BF2 F3A999 74AA15|vivid curated neon gradient
Petal Canopy|69334B 781847 CAB458 93D1A0|earthy curated earth gradient
Drifting Grotto|BCA1CF E39DD6 E1F1DF|soft curated pastel gradient
Saffron Ember|02CE0E 2583FD 9908DA|spectrum curated spectrum gradient
Lucent Canyon|242832 2E2B3B 8C489E|tonal curated monochrome gradient
Enchanted Crescent|862582 981B86 46D627 B8CFC5|copper curated copper gradient
Weathered Afterglow|4B6342 C93EB7 579DBE D68E86|mineral curated mineral gradient
Still Tundra|3B7F83 5B8CD7 759BDA|ocean curated coastal gradient
Vivid Estuary|208C7C 47C2E1 77D2A6 C89EA0|earth curated desert gradient
Polished Meadow|334790 44D4E4 E19DE0|floral curated floral gradient
Whispering Bloom|240944 1E5280 E350C3|berry curated berry gradient
Crimson Nebula|4D3746 9C5E3D 76A060|muted curated smoky gradient
Pale Terrace|4BBBCA 91AFE1 E7E0F0|frost curated ice gradient
Deep Solstice|23837C 2D5E66 504CAF|earthy curated earth gradient
Bright Aurora|B5ED0B 74CF1D BE79ED 4B76E2|tropical curated tropical gradient
Shadowed Rainfall|41152F EA2A21 B0EB39|aurora curated aurora gradient
Gentle Cove|1C2C0A 094122 2F6292|dark curated nocturne gradient
Velour Lagoon|542A1F 7DC125 3DB8BB|luxury curated regal gradient
Wildflower Garden|A8594E C09462 C7CA74 DFACC8|nature curated botanical gradient
Sable Cascade|E7C038 C1FE76 EBC4B5 63BBBE|bright curated citrus gradient
Lucid Marsh|BDF61C 42FC94 4D5FE8|spectrum curated spectrum gradient
Amber Mirage|542C7A 602396 91BA54|copper curated copper gradient
Velvet Reef|1C1E15 3E4834 5A7C58|tonal curated monochrome gradient
Quiet Glacier|B1CDC2 B0DCB4 ECE4E9|pearl curated pearl gradient
Wild Basin|487F5C C84C82 747BAA|mineral curated mineral gradient
Hidden Vale|DAE3AE BAE6A6 D9CBE7 D98285|soft curated pastel gradient
Golden Oasis|87AE3F 6DD24D A9E1B6 DBC6E3|ocean curated coastal gradient
Silver Opaline|366732 508787 998BB9|muted curated smoky gradient
Misty Orchard|6B371C D9AB45 D26960|earth curated desert gradient
Faded Wilds|18149C EB2F65 67ED50 26B3F1|vivid curated neon gradient
Luminous Harbor|CAD496 A1E26F E0F0E6|frost curated ice gradient
Secret Rivulet|7D6C17 FBF113 8C30FA|tropical curated tropical gradient
Opal Atoll|3E6FA2 1DDB9D D396E4 F2E9DF|floral curated floral gradient
Distant Cavern|23178A 8724C6 EC4362|aurora curated aurora gradient
Soft Jade|9D8374 A3AC47 98C780 DEB9C0|nature curated botanical gradient
Burnished Monsoon|821B3A 823C17 77E3A7 C7C8D9|luxury curated regal gradient
Electric Horizon|374330 4B694E 72A58C C397B9|tonal curated monochrome gradient
Ancient Quartz|E334D4 E87221 5ADA70 0CB7E7|spectrum curated spectrum gradient
Iridescent Sanctuary|325965 324283 8252C3 C2978D|earthy curated earth gradient
Satin Fjord|1FEBD5 20CDFB 81ED8D|bright curated citrus gradient
Dusky Comet|4F0E68 2B3DDE E44C79 7AD49C|berry curated berry gradient
Radiant Citrine|D89386 DACB97 BFD4E2|soft curated pastel gradient
Hushed Canopy|28165B 3B081E A26A1C 2F466F|dark curated nocturne gradient
Glacial Grotto|604658 68573E 5C8E4E 8480A3|muted curated smoky gradient
Sunlit Ember|7F3F53 D4493B E77EBA|earth curated desert gradient
Twilight Canyon|D151C2 D999A7 E5BEB3|frost curated ice gradient
Prismatic Crescent|0E1836 4B18BB CFDD50|copper curated copper gradient
Woven Afterglow|C94F14 E8DA31 7586F5|tropical curated tropical gradient
Dreaming Tundra|06C451 C154FD FEBB6F|vivid curated neon gradient
Moonlit Estuary|8C656B C6997D CFBF59|nature curated botanical gradient
Cinder Meadow|8E35DD EE5588 DFE960 1ABA3E|spectrum curated spectrum gradient
Petal Bloom|A34459 B051C7 C8D77A|floral curated floral gradient
Drifting Nebula|827434 E0D04A B8D49B|ocean curated coastal gradient
Saffron Terrace|486122 7E38C0 70A18E|mineral curated mineral gradient
Lucent Solstice|195B8E 291894 C83598|aurora curated aurora gradient
Enchanted Aurora|7A236C 914488 B87457|earthy curated earth gradient
Weathered Rainfall|DACBD3 D6A9D0 E3EDE5|pearl curated pearl gradient
Still Cove|575713 23B948 6B76DA|luxury curated regal gradient
Vivid Lagoon|5E6382 A49CC3 D888DE ADCFDE|nature curated botanical gradient
Polished Garden|D3A972 BFE490 C0BDD6|soft curated pastel gradient
Whispering Cascade|4153B9 7E89DB 9587C5 DDDBB4|ocean curated coastal gradient
Crimson Marsh|15161E 4F4683 796187 C5D1B7|tonal curated monochrome gradient
Pale Briar|F706C6 F56F46 53DF3C|spectrum curated spectrum gradient
Deep Penumbra|901617 B5268F DEAF36|berry curated berry gradient
Bright Tidepool|3A190A 6C731E 1F5836|dark curated nocturne gradient
Shadowed Summit|9B6016 BDA616 4A67DC 8D7DC0|copper curated copper gradient
Gentle Dune|FC06FA F93094 E5C1FB|bright curated citrus gradient
Velour Thicket|2D2172 6A1494 E4845D|aurora curated aurora gradient
Wildflower Heath|348E2C 2AD77E 8CE684 C5A1D7|earth curated desert gradient
Sable Ridge|49386F 6239A2 C53A96 D5CBA3|earthy curated earth gradient
Lucid Vesper|C3D27F 8CDC80 D5E7E1 D0C4D4|frost curated ice gradient
Amber Harbor|05629C FD4D9B E5FD5A 18F2FD|vivid curated neon gradient
Velvet Rivulet|2E1C54 AD2DAB C7BD74 8ED5CF|luxury curated regal gradient
Quiet Atoll|59951D D2B062 9AE5DD|floral curated floral gradient
Wild Cavern|21C5A8 0CBBF0 F67C47|tropical curated tropical gradient
Hidden Jade|9DA582 92AE86 57D06B|nature curated botanical gradient
Golden Monsoon|AEDCD2 9CC1DE DBC7C2|soft curated pastel gradient
Silver Horizon|C5879E ECE4E7 E2EAE5 CED1DC|pearl curated pearl gradient
Misty Quartz|1E6D68 30AF2D 8EBAD6|berry curated berry gradient
Faded Sanctuary|333369 936083 9F8759|muted curated smoky gradient
Luminous Fjord|9964C3 F0B7DE DAB5B9|frost curated ice gradient
Secret Comet|0A290F 275579 2F168A|dark curated nocturne gradient
Opal Citrine|7B8624 83BC3A ACD19F|ocean curated coastal gradient
Distant Canopy|380E4D E231D0 8AE186|copper curated copper gradient
Soft Grotto|244D33 2ED5BF 7FD38C D8A8C2|earth curated desert gradient
Burnished Ember|BE1A8A FC5D73 DF6DEF|bright curated citrus gradient
Electric Canyon|4A3B5B 7AB352 BF537B|mineral curated mineral gradient
Ancient Crescent|201816 7D6D4A 81995B|tonal curated monochrome gradient
Iridescent Afterglow|351533 D11A41 E6DB84 80E88B|aurora curated aurora gradient
Satin Tundra|1BADAD AC75FE E86667 98A315|spectrum curated spectrum gradient
Dusky Estuary|D1E815 0CC6EB C04DF3|vivid curated neon gradient
Radiant Meadow|920521 E12725 6CD9EE 6AD496|tropical curated tropical gradient
Hushed Bloom|B07C4B CB6F9F ADD4A2|floral curated floral gradient
Glacial Nebula|350F2D BF2B61 CA7B53|earthy curated earth gradient
Sunlit Terrace|918BC5 ABACD7 E8E9DB AFC5B6|pearl curated pearl gradient
Twilight Solstice|6D1869 652028 58AD44|luxury curated regal gradient
Prismatic Aurora|463F33 46AF4C 5D809C|muted curated smoky gradient
Woven Rainfall|6F841A BC6525 54E031 D1B3DC|berry curated berry gradient
Dreaming Cove|2C9D37 40B591 7BDAC6|ocean curated coastal gradient
Moonlit Bloom|899871 90BB92 9BD9AB D0C495|nature curated botanical gradient
Cinder Garden|1B595B 1FC3E6 D6494F|copper curated copper gradient
Petal Cascade|202C33 42547C 5F4A8F|tonal curated monochrome gradient
Drifting Marsh|545318 CDDB59 E5D2A7 919BCC|earth curated desert gradient
Saffron Briar|E5023D 71F630 549BE4 9816A9|vivid curated neon gradient
Lucent Penumbra|2E3345 ABC032 CDB0C3|mineral curated mineral gradient
Enchanted Tidepool|A4D004 A0F07B F1E666 6BA4E1|bright curated citrus gradient
Weathered Summit|841370 ED3864 50FCCF|tropical curated tropical gradient
Still Dune|2A6D25 2A9D59 3939E6|aurora curated aurora gradient
Vivid Thicket|361A62 5C216F BD81A1|earthy curated earth gradient
Polished Heath|858C2D E37433 C7ECDE|floral curated floral gradient
Whispering Ridge|03E7FB 7D82EA F6597E|spectrum curated spectrum gradient
Crimson Vesper|0F1A27 3D109E D6A086|luxury curated regal gradient
Pale Mirage|3A3A2A 3C7D4D 698CBA B29A94|muted curated smoky gradient
Deep Reef|D6C7C7 D7A8BA E2EEE8 E2DFE8|pearl curated pearl gradient
Bright Glacier|479C50 6CBB99 67BDD2 B7D3A5|nature curated botanical gradient
Shadowed Basin|B7C293 ACD8B1 D4ADDC|soft curated pastel gradient
Gentle Vale|1F0B2B 30101C 784F2F|dark curated nocturne gradient
Velour Oasis|241581 2C2EC4 B5944F|copper curated copper gradient
Wildflower Opaline|1F1614 3E372D B9B97B|tonal curated monochrome gradient
Sable Orchard|CE91B9 DFB0BB E3D5B3|frost curated ice gradient
Lucid Wilds|1E7F2D ACDE19 41C3B6|berry curated berry gradient`;
      SLT_PACK_3.split("\n").forEach((ln) => {
        const [name, cols, tags] = ln.split("|");
        if (name && cols) gradientPresets.push({ name, colors: cols.trim().split(" ").map((h) => "#" + h), tags: (tags || "").trim() });
      });

      
      const SLT_FAM_ORDER = ["red", "orange", "yellow", "green", "aqua", "blue", "purple", "pink", "brown", "neutral", "spectrum"];
      const SLT_CHROMATIC = new Set(["red", "orange", "yellow", "green", "aqua", "blue", "purple", "pink", "brown"]);
      const SLT_FAM_START = { red: 345, orange: 36, yellow: 75, green: 100, aqua: 168, blue: 215, purple: 278, pink: 318, brown: 20 };
      const SLT_WARM = new Set(["red", "orange", "yellow", "brown", "pink"]);
      const SLT_COOL = new Set(["green", "aqua", "blue", "purple"]);
      
      const SLT_SHADES = `red E32222 red
      crimson DC143C red
      scarlet FF2400 red
      ruby E0115F red,pink
      cherry D2042D red
      burgundy 800020 red
      wine 722F37 red
      maroon 800000 red
      blood_red 8A0303 red
      oxblood 4A0404 red
      garnet 733635 red,brown
      brick B22222 red,brown
      vermilion E34234 red,orange
      candy_apple FF0800 red
      rose_red C21E56 red,pink
      indian_red CD5C5C red
      pastel_red FF6961 red,pink
      salmon FA8072 red,orange,pink
      coral FF7F50 orange,red,pink
      terracotta E2725B orange,red,brown
      rust B7410E orange,brown,red
      orange FF7F00 orange
      tangerine F28500 orange
      pumpkin FF7518 orange
      burnt_orange CC5500 orange,brown
      sunset_orange FD5E53 orange,red
      neon_orange FF5F1F orange
      persimmon EC5800 orange
      copper B87333 orange,brown
      bronze CD7F32 orange,brown
      amber FFBF00 orange,yellow
      peach FFCBA4 orange,pink
      apricot FBCEB1 orange
      yellow FFE600 yellow
      electric_yellow FFFF33 yellow
      lemon FFF44F yellow
      banana FFE135 yellow
      sunflower FFC512 yellow
      gold FFD700 yellow
      old_gold CFB53B yellow,brown
      saffron F4C430 yellow,orange
      honey EBAA00 yellow,orange
      mustard E1AD01 yellow
      goldenrod DAA520 yellow,brown
      butter FFF8A1 yellow
      vanilla F3E5AB yellow,white
      champagne F7E7CE yellow,white,brown
      khaki C3B091 yellow,brown
      olive 808000 green,yellow
      lime BFFF00 green,yellow
      chartreuse 7FFF00 green,yellow
      apple 8DB600 green,yellow
      avocado 568203 green
      pistachio 93C572 green
      neon_green 39FF14 green
      kelly 4CBB17 green
      green 3CB043 green
      emerald 50C878 green
      jade 00A86B green,aqua
      shamrock 009E60 green
      forest 228B22 green
      hunter 355E3B green
      fern 4F7942 green
      moss 8A9A5B green
      sage 9CAF88 green,gray
      mint 98FF98 green,aqua
      mint_green 3EB489 green,aqua
      spring_green 00FF7F green,aqua
      pastel_green B5EAD7 green,aqua
      dark_green 0B3D0B green
      pine 0B3B2E green,aqua
      seaweed 2F5D50 green,aqua
      seafoam 93E9BE aqua,green
      aquamarine 7FFFD4 aqua,green
      turquoise 40E0D0 aqua
      tropical_aqua 00C9C8 aqua
      teal 008080 aqua
      deep_teal 014D4E aqua
      lagoon 1B9AAA aqua,blue
      muted_aqua 7FB5B5 aqua,gray
      pale_turquoise AFEEEE aqua
      cyan 00E5FF aqua,blue
      electric_cyan 00FFFF aqua
      ocean 006D77 aqua,blue
      sky_blue 87CEEB blue
      baby_blue 89CFF0 blue
      powder_blue B0E0E6 blue,aqua
      ice_blue D6F1FF blue,white
      cerulean 007BA7 blue,aqua
      azure 0080FF blue
      dodger 1E90FF blue
      cornflower 6495ED blue
      steel_blue 4682B4 blue
      denim 1560BD blue
      cobalt 0047AB blue
      sapphire 0F52BA blue
      royal_blue 4169E1 blue
      electric_blue 0A5CFF blue
      ultramarine 3F00FF blue,purple
      navy 0A1F5C blue
      midnight_blue 191970 blue
      deep_ocean 003366 blue
      prussian 003153 blue
      ink_blue 0B1B3F blue,black
      periwinkle B4B8FF blue,purple
      slate_blue 6A5ACD blue,purple
      indigo 4B0082 purple,blue
      violet 8F00FF purple
      grape 6F2DA8 purple
      royal_purple 7851A9 purple
      amethyst 9966CC purple
      lavender B57EDC purple
      wisteria C9A0DC purple
      lilac C8A2C8 purple,pink
      thistle D8BFD8 purple,white
      pastel_purple C3B1E1 purple
      orchid DA70D6 purple,pink
      heliotrope DF73FF purple,pink
      neon_purple BC13FE purple
      plum 8E4585 purple
      byzantium 702963 purple,pink
      aubergine 3B0A45 purple,black
      dark_purple 301934 purple,black
      mauve B784A7 purple,pink
      magenta FF00FF pink,purple
      fuchsia F400A1 pink
      deep_pink FF1493 pink
      hot_pink FF69B4 pink
      neon_pink FF3CAC pink
      raspberry E30B5D pink,red
      strawberry FC5A8D pink,red
      rose FF66B2 pink
      rose_pink F88FB0 pink
      blush DE5D83 pink
      bubblegum FF85C0 pink
      carnation FFA6C9 pink
      pastel_pink FFD1DC pink
      baby_pink F4C2C2 pink
      dusty_pink D8A7B1 pink,gray
      cherry_blossom FFB7C5 pink
      chocolate 5C2E0E brown
      cocoa 5D4037 brown
      coffee 6F4E37 brown
      espresso 3C2A21 brown,black
      mocha 967969 brown
      walnut 5C4033 brown
      chestnut 954535 brown,red
      mahogany 6B2A1A brown,red
      sienna A0522D brown,orange
      cinnamon B5651D brown,orange
      caramel C68E17 brown,yellow,orange
      hazel 8E7618 brown,yellow
      sepia 704214 brown
      umber 635147 brown,gray
      clay B66A50 brown,orange
      sand C2B280 brown,yellow
      tan D2B48C brown
      taupe 8B7E74 brown,gray
      beige E8DCC4 brown,white
      black 000000 black
      onyx 0D0D10 black
      charcoal 36454F gray,black
      graphite 41454A gray,black
      gunmetal 2A3439 gray,black
      slate 708090 gray,blue
      gray 808080 gray
      smoke 9AA0A0 gray
      ash B2BEB5 gray
      silver C0C0C0 gray
      fog D3D9DE gray,white
      platinum E5E4E2 gray,white
      pearl F0EAD6 white
      ivory FFFFF0 white
      cream FFFDD0 white,yellow
      white FFFFFF white`;
      
      const SLT_HINTS = {
        ocean: "sea water blue aqua", sea: "ocean water", lagoon: "water tropical", reef: "ocean tropical", tide: "ocean water", tidal: "ocean water", wave: "ocean water", glacier: "ice cold", ice: "cold winter", frost: "ice cold winter", snow: "winter white cold", arctic: "ice cold", polar: "ice cold",
        sunset: "dusk evening warm", sunrise: "dawn morning warm", dawn: "sunrise morning", dusk: "sunset evening twilight", twilight: "dusk evening", afterglow: "sunset", horizon: "sky sunset", aurora: "northern lights sky night", galaxy: "space night stars", nebula: "space galaxy night", cosmic: "space galaxy", midnight: "night dark", night: "dark midnight", nocturne: "night dark",
        ember: "fire warm", flame: "fire warm", fire: "flame warm", lava: "fire volcano warm", blaze: "fire warm", heat: "fire warm", inferno: "fire warm", sun: "warm bright", solar: "sun warm", golden: "gold", gilded: "gold metallic", gilt: "gold metallic", foil: "metallic gold", leaf: "gold green",
        forest: "nature green woods", meadow: "nature green grass", garden: "nature floral", jungle: "nature green tropical", tropical: "beach summer", orchard: "fruit nature", canopy: "forest nature", fern: "forest nature", moss: "forest nature", pine: "forest evergreen", spring: "fresh floral", summer: "warm tropical", autumn: "fall warm earthy", harvest: "autumn fall", winter: "cold snow",
        candy: "sweet pop pastel", bubblegum: "candy sweet pop", cotton: "candy soft pastel", sorbet: "dessert sweet pastel", sherbet: "dessert sweet pastel", macaron: "dessert sweet pastel", milkshake: "dessert sweet retro", latte: "coffee dessert", mocha: "coffee dessert", espresso: "coffee", chocolate: "dessert brown", caramel: "dessert", cinnamon: "spice", spice: "warm earthy", honey: "sweet golden", lemonade: "summer citrus", citrus: "fruit fresh", orange: "citrus", lemon: "citrus yellow", lime: "citrus green", mango: "tropical fruit", peach: "fruit soft", cherry: "fruit", strawberry: "fruit", raspberry: "fruit berry", berry: "fruit", plum: "fruit", grape: "fruit",
        neon: "fluorescent electric glow", laser: "neon electric", cyber: "neon futuristic", synthwave: "retro neon 80s", vaporwave: "retro neon pastel", arcade: "retro neon game", matrix: "neon green hacker", tron: "neon cyan futuristic", electric: "neon vivid", voltage: "neon electric", toxic: "neon green", acid: "neon", glow: "bright neon",
        velvet: "rich soft", silk: "soft smooth elegant", satin: "soft smooth elegant", royal: "rich regal luxury", imperial: "rich royal luxury", noir: "dark black", obsidian: "black dark", onyx: "black dark", ink: "dark deep", abyss: "dark deep", eclipse: "dark dramatic", shadow: "dark", vault: "dark rich", reserve: "rich elegant",
        rose: "floral pink", orchid: "floral flower", blossom: "floral flower", lavender: "floral soft", lilac: "floral soft", wisteria: "floral soft", poppy: "floral flower", marigold: "floral flower", bloom: "floral flower", petal: "floral soft",
        ruby: "gem jewel", sapphire: "gem jewel", emerald: "gem jewel", amethyst: "gem jewel", topaz: "gem jewel", garnet: "gem jewel", opal: "gem jewel iridescent", jade: "gem jewel", citrine: "gem jewel", tanzanite: "gem jewel", malachite: "gem jewel", quartz: "gem soft", lapis: "gem jewel blue", peacock: "jewel",
        gold: "metallic", silver: "metallic", bronze: "metallic", copper: "metallic", platinum: "metallic silver", chrome: "metallic silver", titanium: "metallic", brass: "metallic gold", gunmetal: "metallic dark", steel: "metallic cool", rose_gold: "metallic",
        retro: "vintage", vintage: "retro old", sepia: "vintage old", polaroid: "vintage retro", diner: "retro vintage", seventies: "retro vintage", deco: "retro vintage elegant", postcard: "vintage",
        pastel: "soft light", dusty: "muted vintage", muted: "dusty subtle", faded: "muted vintage", haze: "soft", mist: "soft", whisper: "soft subtle", cloud: "soft light", fizz: "bright", pop: "bright playful", spark: "bright", rainbow: "multicolor spectrum", prism: "multicolor spectrum", spectrum: "multicolor rainbow", carnival: "multicolor playful", parade: "multicolor playful"
      };
      const SLT_SYN = { grey: "gray", violet: "violet", fluorescent: "neon", bright: "vivid", vibrant: "vivid", saturated: "vivid", dusty: "muted", dull: "muted", pale: "pastel", deep: "dark", colorful: "multicolor", colourful: "multicolor", rainbow: "multicolor", monochromatic: "monochrome", mono: "monochrome", tonal: "monochrome", subtle: "soft", gentle: "soft", "high-contrast": "contrast", "low-contrast": "soft", gradient: "", gradients: "", preset: "", presets: "", and: "", with: "", to: "", of: "", the: "", plus: "", "+": "", "&": "", a: "" };
      const SLT_NEUTRAL_FAMS = new Set(["black", "gray", "white"]);

      function sltRgb(hex) { const h = hex.replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
      function sltOk(hex) {
        const [r8, g8, b8] = sltRgb(hex);
        const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        const R = lin(r8), G = lin(g8), B = lin(b8);
        const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
        const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
        const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
        const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
        const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
        const b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
        let h = Math.atan2(b, a) * 180 / Math.PI; if (h < 0) h += 360;
        const mx = Math.max(r8, g8, b8) / 255, mn = Math.min(r8, g8, b8) / 255;
        return { L, a, b, C: Math.hypot(a, b), h, S: mx === 0 ? 0 : (mx - mn) / mx, V: mx };
      }
      const sltLabDist = (p, q) => 100 * Math.hypot(p.L - q.L, p.a - q.a, p.b - q.b);
      
      function sltStopFam(o) {
        const { L, C, h } = o;
        const warm = h >= 20 && h < 100;
        if (C < 0.018 || (C < 0.035 && !(warm && L < 0.84))) return L < 0.30 ? "black" : L >= 0.93 ? "white" : "gray";
        if (L < 0.17) return "black";
        if (L >= 0.94 && C < 0.065) return "white";
        if (warm && ((C <= 0.085 && L <= 0.84) || (L <= 0.46 && C <= 0.125 && h >= 30))) return "brown";
        if (h >= 345 || h < 10) return L >= 0.62 ? "pink" : "red";
        if (h < 36) return L > 0.80 ? (h < 24 ? "pink" : "orange") : "red";
        if (h < 75) return "orange";
        if (h < 100) return "yellow";
        if (h < 118) return L < 0.70 ? "green" : "yellow";
        if (h < 168) return "green";
        if (h < 215) return "aqua";
        if (h < 278) return "blue";
        if (h < 318) return "purple";
        if (h < 345) return C >= 0.20 ? "pink" : "purple";
        return "gray";
      }
      const sltGroup = (f) => (SLT_NEUTRAL_FAMS.has(f) ? "neutral" : f);
      
      function sltMods(o) {
        const m = [];
        if (o.L < 0.36) m.push("dark");
        if (o.L > 0.84) m.push("light");
        if (o.L >= 0.80 && o.L <= 0.97 && o.C >= 0.025 && o.C <= 0.12) m.push("pastel");
        if (o.S >= 0.8 && o.V >= 0.92 && o.C >= 0.15) m.push("neon");
        else if (o.C >= 0.17) m.push("vivid");
        if (o.C >= 0.02 && o.C <= 0.085 && o.L >= 0.3 && o.L <= 0.8) m.push("muted");
        return m;
      }
      
      function sltClassify(colors) {
        const st = colors.map((c) => { const o = sltOk(c); o.fam = sltStopFam(o); o.grp = sltGroup(o.fam); return o; });
        const n = st.length, cnt = {}, first = {};
        st.forEach((s, i) => { cnt[s.grp] = (cnt[s.grp] || 0) + 1; if (!(s.grp in first)) first[s.grp] = i; });
        const chromatic = Object.keys(cnt).filter((g) => SLT_CHROMATIC.has(g));
        const chromCount = chromatic.reduce((a, g) => a + cnt[g], 0);
        const byCount = (a, b) => cnt[b] - cnt[a] || first[a] - first[b];
        let primary, secondary = "";
        const hues = st.filter((s) => SLT_CHROMATIC.has(s.grp) && s.grp !== "brown").map((s) => s.h).sort((a, b) => a - b);
        let span = 0;
        if (hues.length > 1) { let gap = 0; for (let i = 0; i < hues.length; i++) gap = Math.max(gap, (hues[(i + 1) % hues.length] - hues[i] + 360) % 360); span = 360 - gap; }
        const distinct = new Set(st.map((s) => s.grp).filter((g) => SLT_CHROMATIC.has(g) && g !== "brown")).size;
        if (distinct >= 4 && span >= 150 && Math.max(...chromatic.map((g) => cnt[g])) / n <= 0.4) primary = "spectrum";
        else {
          primary = chromCount / n >= 0.4 ? chromatic.sort(byCount)[0] : "neutral";
          for (const g of Object.keys(cnt).filter((g) => g !== primary).sort(byCount)) {
            if (cnt[g] / n >= (g === "neutral" ? 0.25 : 0.2)) { secondary = g; break; }
          }
        }
        let hueKey = 0;
        const own = st.filter((s) => s.grp === primary);
        if (primary === "neutral") hueKey = st.reduce((a, s) => a + s.L, 0) / n;
        else if (primary === "spectrum") hueKey = st[0].h;
        else if (own.length) {
          const x = own.reduce((a, s) => a + Math.cos(s.h * Math.PI / 180), 0), y = own.reduce((a, s) => a + Math.sin(s.h * Math.PI / 180), 0);
          let mh = Math.atan2(y, x) * 180 / Math.PI; if (mh < 0) mh += 360;
          hueKey = (mh - SLT_FAM_START[primary] + 360) % 360;
        }
        return { st, primary, secondary, hueKey, meanL: st.reduce((a, s) => a + s.L, 0) / n, cnt };
      }
      
      function sltOrderGradients(presets) {
        const keys = presets.map((p, i) => {
          const c = sltClassify(p.colors);
          p._cls = c;
          return { i, f: SLT_FAM_ORDER.indexOf(c.primary), combo: c.secondary ? 1 : 0, sec: c.secondary ? SLT_FAM_ORDER.indexOf(c.secondary) : -1, h: Math.round(c.hueKey / 6), l: c.meanL };
        });
        keys.sort((a, b) => a.f - b.f || a.combo - b.combo || a.sec - b.sec || a.h - b.h || a.l - b.l || a.i - b.i);
        return keys.map((k) => k.i);
      }
      
      let SLT_SHADE_LABS = null;
      function sltNearestShade(o) {
        if (!SLT_SHADE_LABS) SLT_SHADE_LABS = SLT_SHADES.split("\n").map((ln) => { const [n, hx, f] = ln.trim().split(" "); const o2 = sltOk("#" + hx); o2.name = n.replace(/_/g, " "); o2.fams = f.split(","); return o2; });
        let best = null, bd = 1e9;
        for (const s of SLT_SHADE_LABS) { const d = sltLabDist(o, s); if (d < bd) { bd = d; best = s; } }
        return best;
      }
      function sltBuildSearchIndex(presets) {
        return presets.map((p) => {
          const c = p._cls || sltClassify(p.colors), st = c.st, n = st.length;
          const words = new Map(), phrases = new Set();
          const add = (w, v) => { if (w && (words.get(w) || 0) < v) words.set(w, v); };
          const nameLow = p.name.toLowerCase();
          nameLow.split(/[^a-z0-9]+/).filter(Boolean).forEach((w) => { add(w, 100); (SLT_HINTS[w] || "").split(" ").forEach((h) => add(h, 35)); });
          (p.tags || "").toLowerCase().split(/\s+/).filter(Boolean).forEach((w) => add(w, 70));
          const famShare = {};
          st.forEach((o) => {
            const sh = sltNearestShade(o);
            const mods = sltMods(o);
            const fams = new Set([o.fam, ...sh.fams]);
            famShare[o.fam] = (famShare[o.fam] || 0) + 1 / n;
            add(o.fam, 40 + 50 * (famShare[o.fam] || 0));
            sh.fams.forEach((f) => add(f, 40));
            sh.name.split(" ").forEach((w) => add(w, 55));
            add(sh.name.replace(/ /g, ""), 55);
            phrases.add(sh.name);
            if (o.fam === "aqua") ["aqua", "cyan", "teal", "turquoise"].forEach((w) => add(w, 25));
            if (o.fam === "purple") add("violet", 25);
            if (o.fam === "pink") ["magenta", "rose"].forEach((w) => add(w, 20));
            if (o.fam === "yellow") add("gold", 18);
            if (o.fam === "brown") add("earth", 40);
            mods.forEach((m) => { add(m, 30); fams.forEach((f) => phrases.add(m + " " + f)); phrases.add(m + " " + sh.name); });
            if (mods.includes("neon")) { add("fluorescent", 30); add("electric", 30); fams.forEach((f) => phrases.add("fluorescent " + f)); }
          });
          const L = st.map((s) => s.L), meanL = c.meanL;
          let maxD = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) maxD = Math.max(maxD, sltLabDist(st[i], st[j]));
          const cntMod = (m) => st.filter((s) => sltMods(s).includes(m)).length;
          if (meanL < 0.40) add("dark", 60); if (meanL > 0.78) add("light", 60);
          if (cntMod("pastel") / n >= 0.5) { add("pastel", 80); add("soft", 40); }
          if (cntMod("neon") >= 2 || cntMod("neon") / n >= 0.5) { add("neon", 80); add("fluorescent", 60); add("electric", 50); }
          if ((cntMod("vivid") + cntMod("neon")) / n >= 0.6) { add("vivid", 70); add("rich", 40); }
          if (cntMod("muted") / n >= 0.5) { add("muted", 80); add("vintage", 20); }
          const chromStops = st.filter((s) => SLT_CHROMATIC.has(s.grp));
          const warm = chromStops.filter((s) => SLT_WARM.has(s.grp)).length, cool = chromStops.filter((s) => SLT_COOL.has(s.grp)).length;
          if (chromStops.length) {
            if (warm / chromStops.length >= 0.6 && cool === 0) add("warm", 80); else if (cool / chromStops.length >= 0.6 && warm === 0) add("cool", 80);
            else { if (warm) add("warm", 22); if (cool) add("cool", 22); }
          }
          const fset = new Set(chromStops.map((s) => s.grp));
          if (fset.size <= 1) { add("monochrome", 70); }
          if (fset.size >= 4) { add("multicolor", 80); add("rainbow", 50); add("spectrum", 50); }
          if (maxD >= 70) { add("contrast", 60); add("dramatic", 40); } else if (maxD < 28) { add("soft", 60); add("subtle", 60); add("minimalist", 20); }
          if (n === 2) add("duo", 30); else if (n === 3) add("trio", 30); else if (n === 4) add("quad", 30);
          if (L[0] < L[n - 1] - 0.35) add("lightening", 10); else if (L[0] > L[n - 1] + 0.35) add("darkening", 10);
          if (c.primary === "neutral") ["neutral", "grey"].forEach((w) => add(w, 40));
          if (c.primary !== "neutral" && c.primary !== "spectrum") add(c.primary, 100);
          if (c.secondary && SLT_CHROMATIC.has(c.secondary)) add(c.secondary, 70);
          const hexes = p.colors.map((h) => h.slice(1).toLowerCase());
          return { nameLow, words, phrases, hexes, labs: st };
        });
      }
      
      function sltRunSearch(index, order, query) {
        const raw = query.toLowerCase().trim();
        if (!raw) return null;
        const toks = [];
        raw.split(/[\s,;]+/).filter(Boolean).forEach((t) => {
          const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(t);
          if ((m && (t[0] === "#" || m[1].length === 6)) || (t[0] === "#" && /^#[0-9a-f]{1,6}$/.test(t))) { toks.push({ hex: t.replace("#", ""), raw: t, hashed: t[0] === "#" }); return; }
          const s = Object.prototype.hasOwnProperty.call(SLT_SYN, t) ? SLT_SYN[t] : t;
          if (s) toks.push({ w: s });
        });
        if (!toks.length) return null;
        const phrase = (i) => (toks[i].w && toks[i + 1] && toks[i + 1].w) ? toks[i].w + " " + toks[i + 1].w : "";
        const res = [];
        for (const oi of order) {
          const ix = index[oi]; let total = 0, ok = true;
          for (let k = 0; k < toks.length && ok; k++) {
            const t = toks[k]; let s = 0;
            if (t.hex !== undefined) {
              let full = t.hex.length === 3 ? t.hex.split("").map((x) => x + x).join("") : t.hex;
              if (full.length === 6) {
                const q = sltOk("#" + full); let best = 1e9;
                for (const o of ix.labs) best = Math.min(best, sltLabDist(q, o));
                if (best <= 14) s = 130 - best * 5;
                if (ix.hexes.includes(full)) s = 200;
              } else if (ix.hexes.some((h) => h.startsWith(t.hex))) s = 90;
            } else {
              const w = t.w;
              if (ix.nameLow.includes(w)) s = Math.max(s, ix.nameLow.split(/[^a-z0-9]+/).includes(w) ? 100 : ix.nameLow.split(/[^a-z0-9]+/).some((x) => x.startsWith(w)) ? 85 : 60);
              const exact = ix.words.get(w); if (exact) s = Math.max(s, exact);
              if (!s) for (const [k, v] of ix.words) if (k.startsWith(w) && w.length >= 3) { s = Math.max(s, v * 0.7); }
            }
            if (!s) ok = false; else total += s;
          }
          if (!ok) continue;
          for (let k = 0; k + 1 < toks.length; k++) { const ph = phrase(k); if (ph && ix.phrases.has(ph)) total += 90; }
          res.push({ i: oi, s: total });
        }
        res.sort((a, b) => b.s - a.s);
        return res.map((r) => r.i);
      }


      
      const gradientOrder = sltOrderGradients(gradientPresets);
      const sltBtnByIdx = new Map();

      function renderGradientPresets() {
        if (!gradientPresetsEl) return;
        gradientPresetsEl.innerHTML = "";
        sltBtnByIdx.clear();
        const frag = document.createDocumentFragment();
        gradientOrder.forEach((idx) => {
          const preset = gradientPresets[idx];
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "preset-btn";
          btn.dataset.preset = String(idx);
          btn.dataset.name = preset.name;
          btn.title = preset.name;
          btn.textContent = preset.name;
          btn.style.background = `linear-gradient(90deg, ${preset.colors.join(", ")})`;
          sltBtnByIdx.set(idx, btn);
          frag.appendChild(btn);
        });
        gradientPresetsEl.appendChild(frag);
      }

      function renderDefaultPresets() {
        if (defaultTagPresetList) {
          defaultTagPresetList.innerHTML = "";
          defaultTagPresets.forEach((preset, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "default-preset-btn";
            btn.classList.toggle("selected", idx === selectedTagPresetIndex);
            btn.dataset.defaultTagPreset = String(idx);
            const label = document.createElement("span");
            label.textContent = preset.name;
            const preview = document.createElement("span");
            preview.className = "default-preset-preview";
            preview.textContent = preset.preview;
            btn.appendChild(label);
            btn.appendChild(preview);
            if (idx === selectedTagPresetIndex) {
              const selected = document.createElement("span");
              selected.className = "default-preset-selected";
              selected.textContent = "Selected";
              btn.appendChild(selected);
            }
            defaultTagPresetList.appendChild(btn);
          });
        }

        if (defaultColorPresetList) {
          defaultColorPresetList.innerHTML = "";
          defaultColorPresets.forEach((preset, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "default-color-btn";
            btn.classList.toggle("selected", idx === selectedColorPresetIndex);
            btn.dataset.defaultColorPreset = String(idx);
            btn.textContent = idx === selectedColorPresetIndex ? `${preset.name} - Selected` : preset.name;
            btn.style.background = `linear-gradient(90deg, ${preset.colors.join(", ")})`;
            defaultColorPresetList.appendChild(btn);
          });
        }
      }

      function ensureAdvancedStyleLength(len) {
        Object.entries(ADV_DEFAULTS).forEach(([key, fallback]) => {
          if (!advancedStyle[key]) advancedStyle[key] = [];
          while (advancedStyle[key].length < len) advancedStyle[key].push(fallback);
          if (advancedStyle[key].length > len) advancedStyle[key].length = len;
        });
      }

      function resetAdvancedStyleRange(start, end) {
        Object.entries(ADV_DEFAULTS).forEach(([key, fallback]) => {
          for (let i = start; i < end; i++) advancedStyle[key][i] = fallback;
        });
      }

      function applyPresetIndexStyle(index, patch) {
        if (index < 0) return;
        Object.entries(patch).forEach(([key, value]) => {
          if (advancedStyle[key] && index < advancedStyle[key].length) {
            advancedStyle[key][index] = value;
          }
        });
      }

      function applyPresetRangeStyle(start, end, patch) {
        for (let i = Math.max(0, start); i < Math.max(start, end); i++) {
          applyPresetIndexStyle(i, patch);
        }
      }

      function applyPresetStyleToCurrentName(preset) {
        const glyphs = splitTagGlyphs(sanitizeTagText(stripTmpMarkup(nameInput.value || "")));
        ensureAdvancedStyleLength(glyphs.length);
        resetAdvancedStyleRange(0, glyphs.length);
        preset?.style?.(glyphs);
      }

      function restoreScrollPosition(x, y) {
        requestAnimationFrame(() => window.scrollTo(x, y));
      }

      function applyDefaultTagPreset(preset, usePresetText = true) {
        const scrollX = window.scrollX;
        const scrollY = window.scrollY;
        if (usePresetText) {
          const text = sanitizeTagText(preset.text || "AutoHost");
          nameInput.value = splitTagGlyphs(text).join("");
        } else {
          const text = sanitizeTagText(stripTmpMarkup(nameInput.value || "")) || sanitizeTagText(preset.text || "Custom");
          nameInput.value = splitTagGlyphs(text).join("");
        }
        fontSelect.value = preset.font || SLT_DEFAULT_FONT;
        if (materialSelect) materialSelect.value = preset.material || "";
        syncMaterialControl(Boolean(preset.material));
        sizeSelect.value = preset.size || "100%";

        activeTagPreset = preset;
        applyPresetStyleToCurrentName(preset);
        render();
        restoreScrollPosition(scrollX, scrollY);
      }

      function selectedTagPreset() {
        return defaultTagPresets[selectedTagPresetIndex] || defaultTagPresets[0] || null;
      }

      function customPhraseValue() {
        return sanitizeTagText(stripTmpMarkup(customPresetText?.value || ""))
          .replace(/\s+/g, " ")
          .trim();
      }

      function customPhrasePresetOrSelected() {
        const phrase = customPhraseValue();
        return phrase ? makeCustomPresetFromPhrase(phrase) : selectedTagPreset();
      }

      function selectDefaultTagPreset(index) {
        const preset = defaultTagPresets[index];
        if (!preset) return;
        selectedTagPresetIndex = index;
        renderDefaultPresets();
        applyDefaultTagPreset(preset, true);
      }

      function applyDefaultColorPreset(preset) {
        const scrollX = window.scrollX;
        const scrollY = window.scrollY;
        const idx = defaultColorPresets.indexOf(preset);
        if (idx >= 0) selectedColorPresetIndex = idx;
        setGradientStops(preset.colors);
        stopCount.textContent = String(gradStops.length);
        setColorMode("grad");
        renderStopRows();
        renderDefaultPresets();
        updateGradPreview();
        render();
        restoreScrollPosition(scrollX, scrollY);
      }

      function makeCustomPresetFromPhrase(rawPhrase) {
        let phrase = sanitizeTagText(stripTmpMarkup(rawPhrase || ""))
          .replace(/\s+/g, " ")
          .trim();
        if (!phrase) phrase = "Custom";
        phrase = splitTagGlyphs(phrase).slice(0, 30).join("");

        const patterns = [
          { name: "Heart Star", left: "\u2665", right: "\u2606", font: "BROOK SDF", size: "100%" },
          { name: "Flower Heart", left: "\u273f", right: "\u2661", font: "VCR SDF", size: "100%", material: "VCR Black Outline" },
          { name: "Star Flower", left: "\u2661", right: "\u273f", font: "OCRAEXT SDF", size: "90%" },
          { name: "Moon Star", left: "\u2600", right: "\u2606", font: "Barlow-Black SDF", size: "100%" }
        ];
        const pattern = patterns[customPresetCount % patterns.length];
        customPresetCount += 1;
        const tiltForward = customPresetCount % 2 === 1;

        const text = splitTagGlyphs(`${pattern.left}${phrase}${pattern.right}`).join("");
        return {
          name: `${pattern.name}: ${phrase}`,
          preview: text,
          text,
          font: pattern.font,
          material: pattern.material || "",
          size: pattern.size,
          style(glyphs) {
            glyphs.forEach((glyph, idx) => {
              if (glyph === pattern.left) {
                applyPresetIndexStyle(idx, {
                  size: "62%",
                  voffset: "0.28em",
                  rotate: tiltForward ? "-8" : "8"
                });
              } else if (glyph === pattern.right) {
                applyPresetIndexStyle(idx, {
                  size: "62%",
                  voffset: "-0.22em",
                  rotate: tiltForward ? "8" : "-8"
                });
              } else if (!isTagSpaceGlyph(glyph)) {
                applyPresetIndexStyle(idx, {
                  cspace: pattern.font === "OCRAEXT SDF" ? "0.12" : "0.08",
                  italic: pattern.font === "BROOK SDF"
                });
              }
            });
          }
        };
      }

      function addCustomPreset() {
        const preset = makeCustomPresetFromPhrase(customPhraseValue());
        defaultTagPresets.push(preset);
        selectedTagPresetIndex = defaultTagPresets.length - 1;
        renderDefaultPresets();
        applyDefaultTagPreset(preset, true);
      }

      function randomizeDefaultPreset() {
        const phrases = [
          "Sussy",
          "Lover",
          "Free Kill",
          "Bait",
          "Besties",
          "Vented",
          "Crewmate",
          "Sus Babe",
          "No Alibi",
          "Vote Me"
        ];
        const phrase = phrases[Math.floor(Math.random() * phrases.length)];
        const preset = makeCustomPresetFromPhrase(phrase);
        defaultTagPresets.push(preset);
        selectedTagPresetIndex = defaultTagPresets.length - 1;
        renderDefaultPresets();
        applyDefaultTagPreset(preset, true);
        const color = defaultColorPresets[Math.floor(Math.random() * defaultColorPresets.length)];
        if (color) applyDefaultColorPreset(color);
      }

      function glyphIndexFromCodeUnit(text, pos) {
        const glyphs = splitTagGlyphs(text);
        let offset = 0;
        for (let i = 0; i < glyphs.length; i++) {
          if (offset >= pos) return i;
          offset += glyphs[i].length;
          if (offset >= pos) return i + 1;
        }
        return glyphs.length;
      }

      function getAdvancedSelectionRange() {
        const text = sanitizeTagText(stripTmpMarkup(nameInput.value || ""));
        const glyphs = splitTagGlyphs(text);
        ensureAdvancedStyleLength(glyphs.length);
        let start = glyphIndexFromCodeUnit(text, nameInput.selectionStart ?? 0);
        let end = glyphIndexFromCodeUnit(text, nameInput.selectionEnd ?? text.length);
        if (end <= start) {
          start = 0;
          end = glyphs.length;
        }
        return { text, glyphs, start, end };
      }

      function updateAdvancedSelectionNote() {
        if (!advancedSelectionNote) return;
        const { glyphs, start, end } = getAdvancedSelectionRange();
        if (!glyphs.length) {
          advancedSelectionNote.textContent = "Type a tag, then select text to style.";
          return;
        }
        const hasSelection = (nameInput.selectionEnd ?? 0) > (nameInput.selectionStart ?? 0);
        advancedSelectionNote.textContent = hasSelection
          ? `Styling ${end - start} selected letter${end - start === 1 ? "" : "s"}.`
          : "No selection uses the whole tag.";
      }

      function advancedStyleAt(index) {
        const style = {};
        Object.keys(ADV_DEFAULTS).forEach((key) => {
          style[key] = advancedStyle[key]?.[index] ?? ADV_DEFAULTS[key];
        });
        return style;
      }

      function advancedStyleSignature(style) {
        return Object.keys(ADV_DEFAULTS).map((key) => `${key}:${style[key]}`).join("|");
      }

      function applyAdvancedWrapper(inner, style) {
        let out = inner;
        if (style.alpha) out = out.replace(/<color=(#[0-9A-Fa-f]{6})(>)/g, `<color=$1${style.alpha}$2`);
        if (style.underline) out = `<color=#FF8FAB><u>${out}</u></color>`;
        if (style.italic) out = `<i>${out}</i>`;
        if (style.baseline === "sub") out = `<sub>${out}</sub>`;
        if (style.baseline === "sup") out = `<sup>${out}</sup>`;
        if (style.size) out = `<size=${style.size}>${out}</size>`;
        if (style.case === "lowercase") out = `<lowercase>${out}</lowercase>`;
        if (style.case === "allcaps") out = `<allcaps>${out}</allcaps>`;
        if (style.mark) out = `<mark=${style.mark}>${out}</mark>`;
        if (style.width) out = `<width=${style.width}>${out}</width>`;
        if (style.mspace) out = `<mspace=${style.mspace}>${out}</mspace>`;
        if (style.cspace) out = `<cspace=${style.cspace}>${out}</cspace>`;
        if (style.rotate) out = `<rotate=${style.rotate}>${out}</rotate>`;
        if (style.voffset) out = `<voffset=${style.voffset}>${out}</voffset>`;
        if (style.nobr) out = `<nobr>${out}</nobr>`;
        if (style.align) out = `<align="${style.align}">${out}</align>`;
        return out;
      }

      function colorForGlyphs(text, mode) {
        const glyphs = splitTagGlyphs(text);
        const colors = Array(glyphs.length).fill("");
        const colorableIndexes = glyphs
          .map((glyph, idx) => (isTagSpaceGlyph(glyph) ? -1 : idx))
          .filter((idx) => idx >= 0);

        if (!colorableIndexes.length) return colors;

        if (mode === "solid") {
          const color = readHexValue(solidHexIn, solidColIn, "#FFB6C1", true);
          colorableIndexes.forEach((idx) => (colors[idx] = color));
          return colors;
        }

        const stops = gradStops.slice().map((c) => normHex(c, true));
        const positions = normalizeStopPositions(stops.length);
        colorableIndexes.forEach((idx, order) => {
          if (colorableIndexes.length === 1) {
            colors[idx] = colorAtGradientPosition(stops, positions, 50);
          } else {
            const t = (order / (colorableIndexes.length - 1)) * 100;
            colors[idx] = colorAtGradientPosition(stops, positions, t);
          }
        });

        return colors;
      }

      function buildAdvancedTagText(text, mode, fontName, materialName, tagSize) {
        const glyphs = splitTagGlyphs(text);
        ensureAdvancedStyleLength(glyphs.length);
        const colors = colorForGlyphs(text, mode);
        const segments = [];
        const solidColor = mode === "solid"
          ? readHexValue(solidHexIn, solidColIn, "#FFB6C1", true)
          : "";

        for (let i = 0; i < glyphs.length; i++) {
          const style = advancedStyleAt(i);
          const signature = advancedStyleSignature(style);
          const glyph = glyphs[i];
          const piece = mode === "solid"
            ? glyph
            : isTagSpaceGlyph(glyph) || !colors[i]
            ? glyph
            : `<color=${colors[i]}>${glyph}`;
          const hasColor = !isTagSpaceGlyph(glyph) && Boolean(colors[i] || solidColor);
          const last = segments[segments.length - 1];
          if (last && last.signature === signature) {
            last.inner += piece;
            last.hasColor = last.hasColor || hasColor;
          } else {
            segments.push({ signature, style, inner: piece, hasColor });
          }
        }

        let out = segments
          .map((segment) => {
            let inner = segment.inner;
            if (mode === "solid" && segment.hasColor) {
              inner = `<color=${solidColor}>${inner}</color>`;
            } else if (mode === "grad" && segment.hasColor) {
              inner = `${inner}</color>`;
            }
            return applyAdvancedWrapper(inner, segment.style);
          })
          .join("");
        out = applyFontTag(out, fontName, materialName);
        out = applySizeTag(out, tagSize);
        return out;
      }

      function readAdvancedNumber(input, fallback, min, max) {
        const parsed = parseFloat(input?.value ?? "");
        const safe = Number.isFinite(parsed) ? parsed : fallback;
        return clamp(safe, min, max);
      }

      function formatAdvancedNumber(value) {
        return String(Math.round(value * 1000) / 1000);
      }

      function percentToAlphaHex(value) {
        const percent = clamp(Number.isFinite(value) ? value : 100, 0, 100);
        return Math.round((percent / 100) * 255)
          .toString(16)
          .padStart(2, "0")
          .toUpperCase();
      }

      function resolveAdvancedToolValue(tool) {
        switch (tool.id) {
          case "selection-size":
            return `${formatAdvancedNumber(readAdvancedNumber(advancedSize, 100, 10, 300))}%`;
          case "raise":
            return `${formatAdvancedNumber(readAdvancedNumber(advancedOffset, 0.25, 0, 2))}em`;
          case "lower":
            return `-${formatAdvancedNumber(readAdvancedNumber(advancedOffset, 0.25, 0, 2))}em`;
          case "tilt-left":
            return `-${formatAdvancedNumber(readAdvancedNumber(advancedRotate, 8, 0, 45))}`;
          case "tilt-right":
            return formatAdvancedNumber(readAdvancedNumber(advancedRotate, 8, 0, 45));
          case "wide":
            return formatAdvancedNumber(readAdvancedNumber(advancedCspace, 0.25, 0, 1.5));
          case "tight":
            return `-${formatAdvancedNumber(readAdvancedNumber(advancedCspace, 0.25, 0, 1.5))}`;
          case "fixed":
            return `${formatAdvancedNumber(readAdvancedNumber(advancedMspace, 0.8, 0, 3))}em`;
          case "stretch":
            return `${formatAdvancedNumber(readAdvancedNumber(advancedStretch, 120, 10, 300))}%`;
          case "squash":
            return `${formatAdvancedNumber(readAdvancedNumber(advancedSquash, 80, 10, 300))}%`;
          case "highlight": {
            const color = readHexValue(
              advancedHighlightHex,
              advancedHighlightColor,
              "#FF5F7E",
              true
            );
            const alpha = percentToAlphaHex(readAdvancedNumber(advancedHighlightAlpha, 53, 0, 100));
            return `${color}${alpha}`;
          }
          case "soft":
            return percentToAlphaHex(readAdvancedNumber(advancedSoftAlpha, 67, 0, 100));
          default:
            return tool.value;
        }
      }

      function applyAdvancedTool(tool) {
        const { glyphs, start, end } = getAdvancedSelectionRange();
        if (!glyphs.length) return;
        const toolValue = resolveAdvancedToolValue(tool);
        if (tool.mode === "toggle") {
          let active = 0;
          for (let i = start; i < end; i++) if (advancedStyle[tool.key][i]) active++;
          const next = active < (end - start) / 2;
          for (let i = start; i < end; i++) advancedStyle[tool.key][i] = next;
        } else if (tool.mode === "choice") {
          let active = 0;
          for (let i = start; i < end; i++) if (advancedStyle[tool.key][i] === toolValue) active++;
          const next = active < (end - start) / 2 ? toolValue : "";
          for (let i = start; i < end; i++) advancedStyle[tool.key][i] = next;
        } else {
          let active = 0;
          for (let i = start; i < end; i++) if (advancedStyle[tool.key][i] === toolValue) active++;
          const next = active < (end - start) / 2 ? toolValue : "";
          for (let i = start; i < end; i++) advancedStyle[tool.key][i] = next;
        }
        render();
      }

      function renderAdvancedList() {
        if (!advancedList) return;
        advancedList.innerHTML = "";

        const grouped = advancedTools.reduce((acc, tool) => {
          const group = tool.group || "Other";
          if (!acc[group]) acc[group] = [];
          acc[group].push(tool);
          return acc;
        }, {});

        Object.entries(grouped).forEach(([groupName, tools]) => {
          const section = document.createElement("section");
          section.className = "advanced-section";
          const title = document.createElement("h4");
          title.textContent = groupName;
          section.appendChild(title);

          const grid = document.createElement("div");
          grid.className = "advanced-button-grid";
          tools.forEach((tool) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "advanced-tool-btn";
            btn.dataset.advancedTool = tool.id;
            btn.textContent = tool.label;
            grid.appendChild(btn);
          });
          section.appendChild(grid);

          advancedList.appendChild(section);
        });
      }

      async function copyAdvancedCode(code, btn) {
        try {
          await navigator.clipboard.writeText(code);
        } catch (err) {
          const ta = document.createElement("textarea");
          ta.value = code;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        if (btn) {
          const old = btn.textContent;
          btn.textContent = "Copied";
          setTimeout(() => {
            btn.textContent = old;
          }, 900);
        }
      }


      function iconNeedsTextPresentation(ch) {
        const cp = ch.codePointAt(0);
        return (
          (cp >= 0x2190 && cp <= 0x21ff) ||
          (cp >= 0x2300 && cp <= 0x23ff) ||
          (cp >= 0x2460 && cp <= 0x24ff) ||
          (cp >= 0x25a0 && cp <= 0x27bf) ||
          (cp >= 0x2b00 && cp <= 0x2bff) ||
          (cp >= 0x1f100 && cp <= 0x1f1ff)
        );
      }

      function textStyleIcon(icon) {
        return [...String(icon || "")]
          .map((ch) => {
            const cp = ch.codePointAt(0);
            if (cp === 0xfe0e || cp === 0xfe0f) return "";
            return iconNeedsTextPresentation(ch) ? ch + "\uFE0E" : ch;
          })
          .join("");
      }

      function renderIconPicker() {
        if (!iconPicker) return;
        const query = (iconSearch?.value || "").trim().toLowerCase();
        iconPicker.innerHTML = "";
        let visibleGroups = 0;

        iconGroups.forEach((group) => {
          const groupMatch = group.name.toLowerCase().includes(query);
          const visibleIcons = group.icons.filter((icon) => {
            const textIcon = textStyleIcon(icon);
            return !query || groupMatch || icon.toLowerCase().includes(query) || textIcon.toLowerCase().includes(query);
          });
          if (!visibleIcons.length) return;

          visibleGroups += 1;
          const section = document.createElement("section");
          section.className = "icon-group";
          section.dataset.group = group.name;

          const head = document.createElement("div");
          head.className = "icon-group-head";
          const title = document.createElement("span");
          title.textContent = group.name;
          const count = document.createElement("span");
          count.className = "icon-group-count";
          count.textContent = String(visibleIcons.length);
          head.append(title, count);

          const grid = document.createElement("div");
          grid.className = "icon-group-grid";
          visibleIcons.forEach((icon) => {
            const textIcon = textStyleIcon(icon);
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "icon-btn";
            btn.dataset.icon = sanitizeTagText(icon);
            btn.textContent = textIcon;
            btn.title = "Add " + icon;
            grid.appendChild(btn);
          });

          section.append(head, grid);
          iconPicker.appendChild(section);
        });

        if (iconEmpty) iconEmpty.hidden = visibleGroups !== 0;
      }

      
      var lastStopEl, lastStopMemo, lastStopNote;
      document.getElementById("ntg-laststop-name")?.addEventListener("change", () => render());
      function syncLastStopName() {
        lastStopEl = lastStopEl || document.getElementById("ntg-laststop-name");
        lastStopMemo = lastStopMemo || document.getElementById("ntg-laststop-manual");
        lastStopNote = lastStopNote || document.getElementById("ntg-laststop-note");
        if (!lastStopEl || !lastStopMemo || !coloredNameEl || !trailHexInput) return;
        const auto = lastStopEl.checked;
        if (auto) {
          if (lastStopMemo.value === "") lastStopMemo.value = (coloredNameEl.checked ? "1" : "0") + "|" + (isCompleteHex(trailHexInput.value) ? normHex(trailHexInput.value, true) : "#00CFFF");
          const h = normHex(gradStops[gradStops.length - 1], true);
          coloredNameEl.checked = true;
          trailHexInput.value = h;
          if (trailColorInput) trailColorInput.value = h;
        } else if (lastStopMemo.value !== "") {
          const [c, h] = lastStopMemo.value.split("|");
          coloredNameEl.checked = c === "1";
          if (/^#[0-9A-F]{6}$/i.test(h || "")) { trailHexInput.value = h.toUpperCase(); if (trailColorInput) trailColorInput.value = h.toUpperCase(); }
          lastStopMemo.value = "";
        }
        coloredNameEl.disabled = auto;
        sltNoteSwap(sltLastStopNotes, auto ? "auto" : "manual");
        const sltCnCat = document.getElementById("slt-cat-colorname");
        if (sltCnCat) sltCnCat.dataset.auto = auto ? "1" : "";
        if (auto) coloredNameEl.setAttribute("aria-describedby", "ntg-laststop-note"); else coloredNameEl.removeAttribute("aria-describedby");
      }

      
      var cpOpen = -1, cpTemp = [], cpPanel = null, cpEls = null; 
      function cpHex(v) { const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(v || "").trim()); if (!m) return null; let x = m[1]; if (x.length === 3) x = x.replace(/./g, "$&$&"); return "#" + x.toUpperCase(); }
      function cpHsv2Hex(h, s, v) {
        const f = (n) => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); };
        return "#" + [f(5), f(3), f(1)].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
      }
      function cpHex2Hsv(hex, keepH) {
        const n = parseInt(hex.slice(1), 16), r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
        const M = Math.max(r, g, b), d = M - Math.min(r, g, b);
        let h = keepH || 0;
        if (d) { h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
        return { h, s: M ? d / M : 0, v: M };
      }
      function cpDraft(i) {
        const base = normHex(gradStops[i], true);
        const t = cpTemp[i];
        if (t && t.base === base) return t;
        return (cpTemp[i] = Object.assign({ base, hex: base }, cpHex2Hsv(base)));
      }
      function cpBuild() {
        if (cpPanel) return;
        cpPanel = document.createElement("div");
        cpPanel.className = "cp-panel";
        cpPanel.id = "ntg-cp-panel";
        cpPanel.setAttribute("role", "group");
        cpPanel.innerHTML = '<div class="cp-top"><span class="cp-swatch" aria-hidden="true"></span><input type="text" class="cp-hex" maxlength="7" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="HEX colour"></div>' +
          '<div class="cp-sv" tabindex="0" role="slider" aria-label="Saturation and brightness" aria-valuemin="0" aria-valuemax="100"><div class="cp-knob"></div></div>' +
          '<input type="range" class="cp-hue" min="0" max="360" step="1" aria-label="Hue">' +
          '<div class="cp-btns"><button type="button" class="copy-btn cp-ok">Select Colour</button><button type="button" class="copy-btn cp-close">Close</button></div>';
        const q = (c) => cpPanel.querySelector(c);
        cpEls = { sw: q(".cp-swatch"), hex: q(".cp-hex"), sv: q(".cp-sv"), knob: q(".cp-knob"), hue: q(".cp-hue") };
        ["input", "change", "focusout", "keydown"].forEach((t) => cpPanel.addEventListener(t, (e) => { if (t !== "keydown" || e.key === "Escape") e.stopPropagation(); }));
        cpEls.hex.addEventListener("input", () => {
          const t = cpDraft(cpOpen), h = cpHex(cpEls.hex.value);
          cpEls.hex.setAttribute("aria-invalid", h ? "false" : "true");
          if (!h) return;
          Object.assign(t, cpHex2Hsv(h, t.h), { hex: h });
          cpPaint(false);
        });
        cpEls.hex.addEventListener("blur", () => { cpEls.hex.value = cpDraft(cpOpen).hex; cpEls.hex.setAttribute("aria-invalid", "false"); });
        cpEls.hue.addEventListener("input", () => { const t = cpDraft(cpOpen); t.h = +cpEls.hue.value; t.hex = cpHsv2Hex(t.h, t.s, t.v); cpPaint(true); });
        let svRect = null, svScrollY = 0; 
        const svSet = (e) => {
          if (!svRect || svScrollY !== window.scrollY) { svRect = cpEls.sv.getBoundingClientRect(); svScrollY = window.scrollY; }
          const r = svRect, t = cpDraft(cpOpen);
          t.s = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
          t.v = 1 - Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
          t.hex = cpHsv2Hex(t.h, t.s, t.v);
          cpPaint(true);
        };
        cpEls.sv.addEventListener("pointerdown", (e) => { e.preventDefault(); svRect = null; cpEls.sv.focus(); cpEls.sv.setPointerCapture(e.pointerId); svSet(e); });
        ["pointerup", "pointercancel", "lostpointercapture"].forEach((t) => cpEls.sv.addEventListener(t, () => { svRect = null; }));
        cpEls.sv.addEventListener("pointermove", (e) => { if (cpEls.sv.hasPointerCapture(e.pointerId)) svSet(e); });
        cpEls.sv.addEventListener("keydown", (e) => {
          const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
          if (!d) return;
          e.preventDefault();
          const t = cpDraft(cpOpen), st = e.shiftKey ? 0.1 : 0.01;
          t.s = Math.min(1, Math.max(0, t.s + d[0] * st));
          t.v = Math.min(1, Math.max(0, t.v + d[1] * st));
          t.hex = cpHsv2Hex(t.h, t.s, t.v);
          cpPaint(true);
        });
        cpPanel.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); cpClose(true); } });
        q(".cp-close").addEventListener("click", () => cpClose(true));
        q(".cp-ok").addEventListener("click", () => {
          const i = cpOpen, t = cpDraft(i), row = stopsEl.children[i];
          gradStops[i] = t.hex;
          cpTemp[i] = null;
          if (row) { row.querySelector('input[type="text"]').value = t.hex; row.querySelector('input[type="color"]').value = t.hex; }
          cpClose(true);
          updateGradPreview();
          render(); 
        });
      }
      function cpPaint(syncHex) {
        const t = cpDraft(cpOpen);
        cpEls.sv.style.backgroundColor = `hsl(${t.h},100%,50%)`;
        cpEls.knob.style.left = t.s * 100 + "%";
        cpEls.knob.style.top = (1 - t.v) * 100 + "%";
        cpEls.knob.style.background = t.hex;
        cpEls.sw.style.background = t.hex;
        if (+cpEls.hue.value !== Math.round(t.h)) cpEls.hue.value = String(Math.round(t.h));
        if (syncHex) { cpEls.hex.value = t.hex; cpEls.hex.setAttribute("aria-invalid", "false"); }
        cpEls.sv.setAttribute("aria-valuetext", `${t.hex}, saturation ${Math.round(t.s * 100)}%, brightness ${Math.round(t.v * 100)}%`);
      }
      function cpAttach(animate) {
        if (typeof cpOpen !== "number" || !stopsEl || !Array.isArray(gradStops)) return;
        stopsEl.querySelectorAll(".ntg-cp").forEach((b) => b.setAttribute("aria-expanded", String(+b.dataset.idx === cpOpen)));
        if (cpOpen < 0 || cpOpen >= gradStops.length) { cpOpen = -1; cpDetach(animate); return; }
        cpBuild();
        const row = stopsEl.children[cpOpen];
        if (!row) return;
        cpPanel.setAttribute("aria-label", `Colour picker for stop ${cpOpen + 1}`);
        const btn = row.querySelector(".ntg-cp");
        if (btn) btn.setAttribute("aria-controls", "ntg-cp-panel");
        const moved = cpPanel.parentNode !== row;
        const reopening = sltBoxState(cpPanel).want === false; 
        let ghost = null;
        if (moved) {
          
          if (animate && cpPanel.isConnected && !reopening && SLT_MOTION.on()) ghost = cpMakeGhost();
          sltBoxCancel(cpPanel);
          row.appendChild(cpPanel);
        }
        cpPaint(true);
        cpPanel.classList.add("cp-in");
        if (animate && (moved || reopening)) sltBoxEnter(cpPanel);
        if (ghost) sltBoxExit(ghost, () => ghost.remove());
      }
      function cpMakeGhost() {
        const g = cpPanel.cloneNode(true);
        g.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
        g.removeAttribute("id");
        g.classList.add("cp-ghost");
        g.setAttribute("inert", "");
        g.setAttribute("aria-hidden", "true");
        const hx = g.querySelector(".cp-hex"), hu = g.querySelector(".cp-hue");
        if (hx && cpEls) hx.value = cpEls.hex.value; 
        if (hu && cpEls) hu.value = cpEls.hue.value;
        cpPanel.parentNode.insertBefore(g, cpPanel);
        return g;
      }
      function cpDetach(animate) {
        if (!cpPanel || !cpPanel.isConnected) return;
        if (sltBoxState(cpPanel).want === false) return; 
        if (!animate || !SLT_MOTION.on()) { sltBoxCancel(cpPanel); cpPanel.remove(); return; }
        sltBoxExit(cpPanel, () => { if (cpOpen < 0 && cpPanel) cpPanel.remove(); });
      }
      
      function cpResetDrafts() {
        cpTemp = [];
        if (cpPanel && cpPanel.isConnected && cpOpen >= 0 && cpEls) cpPaint(true);
      }
      function cpOpenAt(i) {
        if (!(i >= 0 && i < gradStops.length)) return;
        if (cpOpen === i && cpPanel && cpPanel.isConnected && sltBoxState(cpPanel).want !== false) { cpClose(true); return; } 
        cpOpen = i;
        cpAttach(true);
        if (cpEls) cpEls.sv.focus({ preventScroll: true });
      }
      function cpClose(focusBtn) {
        const i = cpOpen;
        cpOpen = -1;
        cpAttach(true);
        if (focusBtn) stopsEl.querySelector(`.ntg-cp[data-idx="${i}"]`)?.focus({ preventScroll: true });
      }
      function cpMove(from, to) {
        if (to < 0) { cpTemp.splice(from, 1); if (cpOpen === from) cpOpen = -1; else if (cpOpen > from) cpOpen--; return; }
        [cpTemp[from], cpTemp[to]] = [cpTemp[to], cpTemp[from]];
        if (cpOpen === from) cpOpen = to; else if (cpOpen === to) cpOpen = from;
      }

      function renderStopRows() {
        gradStopPositions = normalizeStopPositions(gradStops.length);
        stopsEl.innerHTML = "";
        gradStops.forEach((hex, idx) => {
          const row = document.createElement("div");
          row.className = "gen-stop";
          const position = gradStopPositions[idx];
          row.innerHTML = `
            <div class="color">
              <label>Stop ${idx + 1}</label>
            </div>
            <div class="color">
              <input type="text" value="${normHex(
                hex,
                true
              )}" aria-label="Hex stop ${idx + 1}" autocomplete="off" autocapitalize="off" spellcheck="false">
              <input type="color" value="${normHex(
                hex,
                true
              )}" aria-label="Stop ${idx + 1} colour preview" tabindex="-1" aria-hidden="true">
            </div>
            <div class="stop-position">
              <div class="stop-position-head">
                <span>Position</span>
                <output>${position}%</output>
              </div>
              <input type="range" min="0" max="100" step="1" value="${position}" aria-label="Position for stop ${idx + 1}">
            </div>
            <div class="row-btns">
              <button class="copy-btn ntg-cp" data-idx="${idx}" title="Open Colour Picker" aria-label="Open Colour Picker for stop ${idx + 1}" aria-expanded="false" type="button">🎨</button>
              <button class="copy-btn ntg-up" data-idx="${idx}" title="Up" type="button">▲</button>
              <button class="copy-btn ntg-down" data-idx="${idx}" title="Down" type="button">▼</button>
              <button class="copy-btn ntg-del" data-idx="${idx}" title="Remove" type="button">✕</button>
            </div>
          `;
          stopsEl.appendChild(row);
        });
        updateGradPreview();
        cpAttach(false);
      }

      function updateGradPreview() {
        gradStopPositions = normalizeStopPositions(gradStops.length);
        prevEl.style.background = gradientCss();
      }

      stopsEl.addEventListener("input", (e) => {
        const row = e.target.closest(".gen-stop");
        if (!row) return;
        const idx = [...stopsEl.children].indexOf(row);
        const hexInput = row.querySelector('input[type="text"]');
        const colorInput = row.querySelector('input[type="color"]');
        const positionInput = row.querySelector('input[type="range"]');
        const positionOutput = row.querySelector("output");
        if (e.target === hexInput) {
          hexInput.value = cleanHexDraft(hexInput.value);
          if (isCompleteHex(hexInput.value)) {
            const h = normHex(hexInput.value, true);
            colorInput.value = h;
            gradStops[idx] = h;
          }
        } else if (e.target === colorInput) {
          const h = normHex(colorInput.value, true);
          hexInput.value = h;
          gradStops[idx] = h;
        } else if (e.target === positionInput) {
          const pos = clamp(parseInt(positionInput.value || "0", 10), 0, 100);
          positionInput.value = String(pos);
          if (positionOutput) positionOutput.textContent = `${pos}%`;
          gradStopPositions[idx] = pos;
        }
        updateGradPreview();
        render();
      });

      stopsEl.addEventListener("focusout", (e) => {
        if (!e.target.matches('input[type="text"]')) return;
        const row = e.target.closest(".gen-stop");
        if (!row) return;
        const idx = [...stopsEl.children].indexOf(row);
        const hexInput = row.querySelector('input[type="text"]');
        const colorInput = row.querySelector('input[type="color"]');
        const h = readHexValue(hexInput, colorInput, gradStops[idx], true);
        hexInput.value = h;
        colorInput.value = h;
        gradStops[idx] = h;
        updateGradPreview();
        render();
      });

      stopsEl.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (!btn || btn.closest(".cp-panel")) return;
        const i = parseInt(btn.dataset.idx, 10);
        if (btn.classList.contains("ntg-cp")) { cpOpenAt(i); return; }
        if (btn.classList.contains("ntg-del") && gradStops.length > 2) {
          cpMove(i, -1);
          gradStops.splice(i, 1);
          gradStopPositions.splice(i, 1);
        } else if (btn.classList.contains("ntg-up") && i > 0) {
          cpMove(i, i - 1);
          [gradStops[i - 1], gradStops[i]] = [gradStops[i], gradStops[i - 1]];
          [gradStopPositions[i - 1], gradStopPositions[i]] = [
            gradStopPositions[i],
            gradStopPositions[i - 1]
          ];
        } else if (btn.classList.contains("ntg-down") && i < gradStops.length - 1) {
          cpMove(i, i + 1);
          [gradStops[i + 1], gradStops[i]] = [gradStops[i], gradStops[i + 1]];
          [gradStopPositions[i + 1], gradStopPositions[i]] = [
            gradStopPositions[i],
            gradStopPositions[i + 1]
          ];
        }
        stopCount.textContent = String(gradStops.length);
        renderStopRows();
        render();
      });

      btnAdd.addEventListener("click", () => {
        if (gradStops.length >= 10) return;
        gradStops.push(
          "#" +
            Array.from(
              { length: 6 },
              () => "89ABCDEF01234567"[Math.floor(Math.random() * 16)]
            ).join("")
        );
        gradStopPositions = normalizeStopPositions(gradStops.length - 1);
        gradStopPositions.push(
          gradStopPositions.length
            ? clamp(gradStopPositions[gradStopPositions.length - 1] + 10, 0, 100)
            : 100
        );
        stopCount.textContent = String(gradStops.length);
        renderStopRows();
        render();
      });
      btnRem.addEventListener("click", () => {
        if (gradStops.length <= 2) return;
        gradStops.pop();
        gradStopPositions.pop();
        stopCount.textContent = String(gradStops.length);
        renderStopRows();
        render();
      });
      btnRand.addEventListener("click", () => {
        gradStops = gradStops.map(
          () =>
            "#" +
            Array.from(
              { length: 6 },
              () => "89ABCDEF01234567"[Math.floor(Math.random() * 16)]
            ).join("")
        );
        renderStopRows();
        render();
      });

      gradientPresetsEl?.addEventListener("click", (e) => {
        const btn = e.target.closest(".preset-btn");
        if (!btn) return;
        const preset = gradientPresets[parseInt(btn.dataset.preset, 10)];
        if (!preset) return;
        sltSelIdx = parseInt(btn.dataset.preset, 10);
        sltPulse(prevEl);
        setGradientStops(preset.colors);
        stopCount.textContent = String(gradStops.length);
        setColorMode("grad");
        renderStopRows();
        render();
      });

      modeRadios.forEach((r) =>
        r.addEventListener("change", () => {
          const m = currentMode();
          setColorMode(m);
          render();
        })
      );

      friendCode.addEventListener("input", render);
      nameInput.addEventListener("input", () => {
        const clean = sanitizeTagText(stripTmpMarkup(nameInput.value || ""));
        if (clean !== nameInput.value) nameInput.value = clean;
        if (activeTagPreset) {
          applyPresetStyleToCurrentName(activeTagPreset);
        } else {
          ensureAdvancedStyleLength(splitTagGlyphs(clean).length);
        }
        render();
      });
      nameResetBtn?.addEventListener("click", () => {
        if (!confirm("Reset Name / Icons and clear its advanced styling?")) return;
        activeTagPreset = null;
        nameInput.value = "✽ Steve's da Goat ✽ || ";
        ensureAdvancedStyleLength(0);
        render();
        nameInput.focus();
      });
      ["select", "click", "keyup", "mouseup"].forEach((eventName) => {
        nameInput.addEventListener(eventName, updateAdvancedSelectionNote);
      });
      playerNameInput.addEventListener("input", render);
      fontSelect.addEventListener("change", () => {
        syncMaterialControl(true);
        render();
      });
      materialSelect?.addEventListener("change", render);
      sizeSelect.addEventListener("change", render);
      advancedWrapCopy?.addEventListener("click", (e) => {
        copyAdvancedCode(buildOutputs().exportTagText, e.currentTarget);
      });
      advancedClear?.addEventListener("click", () => {
        const { start, end } = getAdvancedSelectionRange();
        resetAdvancedStyleRange(start, end);
        render();
      });
      advancedClearAll?.addEventListener("click", () => {
        const len = splitTagGlyphs(sanitizeTagText(stripTmpMarkup(nameInput.value || ""))).length;
        ensureAdvancedStyleLength(len);
        resetAdvancedStyleRange(0, len);
        render();
      });
      advancedList?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-advanced-tool]");
        if (!btn) return;
        const tool = advancedTools.find((item) => item.id === btn.dataset.advancedTool);
        if (!tool) return;
        applyAdvancedTool(tool);
      });

      function insertTextAtCursor(input, value) {
        value = sanitizeTagText(value);
        if (!input || !value) return;
        const max = input.maxLength > 0 ? input.maxLength : Infinity;
        const start = input.selectionStart ?? input.value.length;
        const end = input.selectionEnd ?? input.value.length;
        const next = input.value.slice(0, start) + value + input.value.slice(end);
        input.value = max === Infinity ? next : splitTagGlyphs(next).slice(0, max).join("");
        const pos = Math.min(start + value.length, input.value.length);
        input.focus();
        input.setSelectionRange(pos, pos);
        render();
      }

      iconSearch?.addEventListener("input", renderIconPicker);

      iconPicker?.addEventListener("click", (e) => {
        const btn = e.target.closest(".icon-btn");
        if (!btn) return;
        insertTextAtCursor(nameInput, btn.dataset.icon || btn.textContent || "");
      });

      defaultTagPresetList?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-default-tag-preset]");
        if (!btn) return;
        selectDefaultTagPreset(parseInt(btn.dataset.defaultTagPreset, 10));
      });

      defaultColorPresetList?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-default-color-preset]");
        if (!btn) return;
        const preset = defaultColorPresets[parseInt(btn.dataset.defaultColorPreset, 10)];
        if (!preset) return;
        applyDefaultColorPreset(preset);
      });

      customPresetAdd?.addEventListener("click", addCustomPreset);
      customPresetText?.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        addCustomPreset();
      });
      presetUseTextBtn?.addEventListener("click", () => {
        const preset = customPhrasePresetOrSelected();
        if (!preset) return;
        applyDefaultTagPreset(preset, true);
      });
      presetStyleCurrentBtn?.addEventListener("click", () => {
        const preset = customPhrasePresetOrSelected();
        if (!preset) return;
        applyDefaultTagPreset(preset, false);
      });
      presetRandomizeBtn?.addEventListener("click", randomizeDefaultPreset);

      let lotusGradStops = {
        upper: ["#4EF3FF", "#FF9DF2", "#FFD66B"],
        name: ["#FF9DF2", "#FFD66B", "#FF75A0"],
        lower: ["#9BFFD0", "#6BD3FF"]
      };

      function getLotusStops() {
        return lotusGradStops[currentLotusTarget()];
      }

      function setLotusStops(arr) {
        lotusGradStops[currentLotusTarget()] = arr;
      }

      function renderLotusStopRows() {
        const arr = getLotusStops();
        lotusStopsEl.innerHTML = "";
        arr.forEach((hex, idx) => {
          const row = document.createElement("div");
          row.className = "gen-stop";
          row.innerHTML = `
            <div class="color">
              <label>Stop ${idx + 1}</label>
            </div>
            <div class="color">
              <input type="text" value="${normHex(
                hex,
                true
              )}" aria-label="Lotus hex stop ${idx + 1}" autocomplete="off" autocapitalize="off" spellcheck="false">
              <input type="color" value="${normHex(
                hex,
                true
              )}" aria-label="Lotus stop ${idx + 1} colour preview" tabindex="-1" aria-hidden="true">
            </div>
            <div class="row-btns">
              <button class="copy-btn lotus-up" data-idx="${idx}" title="Up" type="button">▲</button>
              <button class="copy-btn lotus-down" data-idx="${idx}" title="Down" type="button">▼</button>
              <button class="copy-btn lotus-del" data-idx="${idx}" title="Remove" type="button">✕</button>
            </div>
          `;
          lotusStopsEl.appendChild(row);
        });
        lotusStopCount.textContent = String(arr.length);
        updateLotusGradPreview();
      }

      function updateLotusGradPreview() {
        const arr = getLotusStops();
        const css = `linear-gradient(90deg, ${arr
          .map(
            (c, i) =>
              `${normHex(c, true)} ${
                (i * 100) / Math.max(arr.length - 1, 1)
              }%`
          )
          .join(", ")})`;
        lotusPrevEl.style.background = css;
      }

      lotusStopsEl.addEventListener("input", (e) => {
        const row = e.target.closest(".gen-stop");
        if (!row) return;
        const idx = [...lotusStopsEl.children].indexOf(row);
        const [hexInput, colorInput] = row.querySelectorAll("input");
        const arr = getLotusStops().slice();
        if (e.target === hexInput) {
          hexInput.value = cleanHexDraft(hexInput.value);
          if (isCompleteHex(hexInput.value)) {
            const h = normHex(hexInput.value, true);
            colorInput.value = h;
            arr[idx] = h;
          }
        } else if (e.target === colorInput) {
          const h = normHex(colorInput.value, true);
          hexInput.value = h;
          arr[idx] = h;
        }
        setLotusStops(arr);
        updateLotusGradPreview();
        render();
      });

      lotusStopsEl.addEventListener("focusout", (e) => {
        if (!e.target.matches('input[type="text"]')) return;
        const row = e.target.closest(".gen-stop");
        if (!row) return;
        const idx = [...lotusStopsEl.children].indexOf(row);
        const [hexInput, colorInput] = row.querySelectorAll("input");
        const arr = getLotusStops().slice();
        const h = readHexValue(hexInput, colorInput, arr[idx], true);
        hexInput.value = h;
        colorInput.value = h;
        arr[idx] = h;
        setLotusStops(arr);
        updateLotusGradPreview();
        render();
      });

      lotusStopsEl.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;
        const i = parseInt(btn.dataset.idx, 10);
        let arr = getLotusStops().slice();
        if (btn.classList.contains("lotus-del") && arr.length > 2) {
          arr.splice(i, 1);
        } else if (btn.classList.contains("lotus-up") && i > 0) {
          [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
        } else if (btn.classList.contains("lotus-down") && i < arr.length - 1) {
          [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
        }
        setLotusStops(arr);
        renderLotusStopRows();
        render();
      });

      lotusAddBtn.addEventListener("click", () => {
        let arr = getLotusStops().slice();
        if (arr.length >= 5) return;
        arr.push(
          "#" +
            Array.from(
              { length: 6 },
              () => "89ABCDEF01234567"[Math.floor(Math.random() * 16)]
            ).join("")
        );
        setLotusStops(arr);
        renderLotusStopRows();
        render();
      });
      lotusRemBtn.addEventListener("click", () => {
        let arr = getLotusStops().slice();
        if (arr.length <= 2) return;
        arr.pop();
        setLotusStops(arr);
        renderLotusStopRows();
        render();
      });
      lotusRandBtn.addEventListener("click", () => {
        let arr = getLotusStops().map(
          () =>
            "#" +
            Array.from(
              { length: 6 },
              () => "89ABCDEF01234567"[Math.floor(Math.random() * 16)]
            ).join("")
        );
        setLotusStops(arr);
        renderLotusStopRows();
        render();
      });
      lotusTargetRadios.forEach((r) =>
        r.addEventListener("change", () => {
          renderLotusStopRows();
          render();
        })
      );

      [
        lotusUpperText,
        lotusUpperSize,
        lotusNameText,
        lotusNameSize,
        lotusLowerText,
        lotusLowerSize
      ].forEach((el) => el && el.addEventListener("input", render));

      function gradientTextHtml(text, stops) {
        text = sanitizeTagText(text || "");
        const chars = splitTagGlyphs(text);
        if (!chars.length) return "";

        const cols = (stops || []).map((c) => normHex(c, true));
        if (!cols.length) cols.push("#FFFFFF");

        const result = [];
        const L = chars.length;
        const S = cols.length;

        if (L === 1) {
          const mid = cols[Math.floor((S - 1) / 2)];
          const ch = chars[0] === " " ? "&nbsp;" : chars[0];
          result.push(`<span style="color:${mid}">${ch}</span>`);
        } else {
          for (let i = 0; i < L; i++) {
            const t = i / (L - 1);
            const seg = (S - 1) * t;
            const i0 = Math.floor(seg);
            const i1 = Math.min(S - 1, i0 + 1);
            const localT = seg - i0;
            const col = lerpColor(cols[i0], cols[i1], localT);
            const hex = normHex(col, true);
            const ch = chars[i] === " " ? "&nbsp;" : chars[i];
            result.push(`<span style="color:${hex}">${ch}</span>`);
          }
        }
        return result.join("");
      }

      function buildPerCharTags(text, colors) {
        text = sanitizeTagText(text || "");
        const chars = splitTagGlyphs(text);
        if (!chars.length) return "";
        const colorableChars = chars.filter((c) => !isTagSpaceGlyph(c));
        if (!colorableChars.length) return chars.join("");
        let perCharColors = [];
        if (Array.isArray(colors)) {
          const L = colorableChars.length;
          if (L === 1) {
            perCharColors = [normHex(colors[0], true)];
          } else {
            for (let i = 0; i < L; i++) {
              const t = i / (L - 1);
              const seg = (colors.length - 1) * t;
              const i0 = Math.floor(seg),
                i1 = Math.min(colors.length - 1, i0 + 1);
              const localT = seg - i0;
              const col = lerpColor(colors[i0], colors[i1], localT);
              perCharColors.push(normHex(col, true));
            }
          }
        } else {
          const h = normHex(colors, true);
          perCharColors = Array(colorableChars.length).fill(h);
        }
        let colorIndex = 0;
        const out = chars
          .map((c) => {
            if (isTagSpaceGlyph(c)) return c;
            const color = perCharColors[colorIndex++] || perCharColors[perCharColors.length - 1];
            return `<color=${color}>${c}`;
          })
          .join("");
        return colorIndex ? `${out}</color>` : out;
      }

      function applyFontTag(inner, fontName, materialName = "") {
        if (!fontName) return inner;
        const material = materialName ? ` material="${materialName}"` : "";
        return `<font="${fontName}"${material}>${inner}</font>`;
      }

      function escapeYamlString(str) {
        return (str || "").replace(/"/g, '\\"');
      }

      function escapeHtml(s) {
        return (s || "").replace(/[&<>"]/g, (c) => {
          return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;"
          }[c];
        });
      }

      function lotusPreviewSize(rawValue, fallback = 2) {
        const parsed = parseFloat(String(rawValue ?? "").trim());
        return Number.isFinite(parsed) ? clamp(parsed, 0.5, 6) : fallback;
      }

      function wrapLotusScaledHtml(innerHtml, size) {
        return `<span class="lotus-scale" style="font-size:${size}em">${innerHtml}</span>`;
      }

      function lotusSolidHtml(text, color, size) {
        return wrapLotusScaledHtml(
          `<span style="color:${color}">${escapeHtml(text)}</span>`,
          size
        );
      }

      function syncLotusColor(hexInput, picker) {
        wireHexPair(hexInput, picker, "#FFFFFF", render);
      }
      syncLotusColor(lotusPrefixColor, lotusPrefixColorPick);
      syncLotusColor(lotusSuffixColor, lotusSuffixColorPick);

      [lotusPrefixText, lotusPrefixSize, lotusSuffixText, lotusSuffixSize].forEach(
        (el) => el && el.addEventListener("input", render)
      );
      lotusPrefixSpaceRadios.forEach((r) =>
        r.addEventListener("change", render)
      );
      lotusSuffixSpaceRadios.forEach((r) =>
        r.addEventListener("change", render)
      );

      function buildLotusYaml() {
        const upperText = sanitizeTagText(lotusUpperText.value || "");
        const nameText = sanitizeTagText(lotusNameText.value || "");
        const lowerText = sanitizeTagText(lotusLowerText.value || "");

        const upperSize = lotusUpperSize.value || "2";
        const nameSize = lotusNameSize.value || "2";
        const lowerSize = lotusLowerSize.value || "2";

        const upperCols = lotusGradStops.upper.map((c) => normHex(c, true));
        const nameCols = lotusGradStops.name.map((c) => normHex(c, true));
        const lowerCols = lotusGradStops.lower.map((c) => normHex(c, true));

        const prefixTextRaw = lotusPrefixText?.value || "";
        const prefixText = sanitizeTagText(prefixTextRaw);
        const prefixColor = readHexValue(
          lotusPrefixColor,
          lotusPrefixColorPick,
          "#FFFFFF",
          true
        );
        const prefixSpaced =
          [...lotusPrefixSpaceRadios].find((r) => r.checked)?.value === "true";
        const prefixSizeRaw = (lotusPrefixSize?.value || "").trim();
        const prefixSize = prefixSizeRaw ? prefixSizeRaw : "null";

        const suffixTextRaw = lotusSuffixText?.value || "";
        const suffixText = sanitizeTagText(suffixTextRaw);
        const suffixColor = readHexValue(
          lotusSuffixColor,
          lotusSuffixColorPick,
          "#FFFFFF",
          true
        );
        const suffixSpaced =
          [...lotusSuffixSpaceRadios].find((r) => r.checked)?.value === "true";
        const suffixSizeRaw = (lotusSuffixSize?.value || "").trim();
        const suffixSize = suffixSizeRaw ? suffixSizeRaw : "null";

        return `UpperText:
  Text: ${upperText}
  Gradient: "${upperCols.join(", ")}"
  Size: ${upperSize}

Name:
  Gradient: "${nameCols.join(", ")}"
  Size: ${nameSize}

Prefix:
  Spaced: ${prefixSpaced ? "true" : "false"}
  Text: ${prefixText}
  Color: "${prefixColor}"
  Size: ${prefixSize}

Suffix:
  Spaced: ${suffixSpaced ? "true" : "false"}
  Text: ${suffixText}
  Color: "${suffixColor}"
  Size: ${suffixSize}

LowerText:
  Text: ${lowerText}
  Gradient: "${lowerCols.join(", ")}"
  Size: ${lowerSize}
`;
      }

      function renderLotusPreview() {
        const upperText = sanitizeTagText(
          lotusUpperText.value || "Steve's Lobby Tag"
        );
        const nameText = sanitizeTagText(
          lotusNameText.value || "Steve"
        );
        const lowerText = sanitizeTagText(
          lotusLowerText.value || "I like cookies"
        );

        const upperCols = lotusGradStops.upper;
        const nameCols = lotusGradStops.name;
        const lowerCols = lotusGradStops.lower;

        const upperSize = lotusPreviewSize(lotusUpperSize.value, 2);
        const nameSize = lotusPreviewSize(lotusNameSize.value, 2);
        const lowerSize = lotusPreviewSize(lotusLowerSize.value, 2);

        const prefixText = sanitizeTagText(lotusPrefixText.value || "");
        const prefixColor = readHexValue(
          lotusPrefixColor,
          lotusPrefixColorPick,
          "#FF0000",
          true
        );
        const prefixSize = lotusPreviewSize(lotusPrefixSize.value, nameSize);
        const prefixSpaced =
          [...lotusPrefixSpaceRadios].find((r) => r.checked)?.value === "true";

        const suffixText = sanitizeTagText(lotusSuffixText.value || "");
        const suffixColor = readHexValue(
          lotusSuffixColor,
          lotusSuffixColorPick,
          "#FF00FF",
          true
        );
        const suffixSize = lotusPreviewSize(lotusSuffixSize.value, nameSize);
        const suffixSpaced =
          [...lotusSuffixSpaceRadios].find((r) => r.checked)?.value === "true";

        const prefixHtml = prefixText
          ? lotusSolidHtml(prefixText, prefixColor, prefixSize)
          : "";
        const suffixHtml = suffixText
          ? lotusSolidHtml(suffixText, suffixColor, suffixSize)
          : "";

        const prefixSpace = prefixHtml && prefixSpaced ? "&nbsp;" : "";
        const suffixSpace = suffixHtml && suffixSpaced ? "&nbsp;" : "";

        lotusUpperLine.innerHTML = wrapLotusScaledHtml(
          gradientTextHtml(upperText, upperCols),
          upperSize
        );
        lotusNameLine.innerHTML = `${prefixHtml}${prefixSpace}${wrapLotusScaledHtml(
          gradientTextHtml(nameText, nameCols),
          nameSize
        )}${suffixSpace}${suffixHtml}`;
        lotusLowerLine.innerHTML = wrapLotusScaledHtml(
          gradientTextHtml(lowerText, lowerCols),
          lowerSize
        );
      }

      function tmpColorToCss(raw) {
        const named = {
          black: "#000000",
          blue: "#0000FF",
          green: "#008000",
          orange: "#FFA500",
          purple: "#800080",
          red: "#FF0000",
          white: "#FFFFFF",
          yellow: "#FFFF00",
          grey: "#808080",
          gray: "#808080",
          cyan: "#00FFFF",
          magenta: "#FF00FF",
          lime: "#00FF00",
          teal: "#008080",
          navy: "#000080",
          maroon: "#800000",
          olive: "#808000",
          silver: "#C0C0C0",
          aqua: "#00FFFF",
          fuchsia: "#FF00FF",
          brown: "#A52A2A"
        };
        let value = String(raw || "").trim().replace(/^['"]|['"]$/g, "");
        if (!value) return "#FFFFFF";
        if (named[value.toLowerCase()]) value = named[value.toLowerCase()];
        const hex = value.replace(/^#/, "");
        if (/^[0-9a-fA-F]{8}$/.test(hex)) {
          const r = parseInt(hex.slice(0, 2), 16);
          const g = parseInt(hex.slice(2, 4), 16);
          const b = parseInt(hex.slice(4, 6), 16);
          const a = Math.round((parseInt(hex.slice(6, 8), 16) / 255) * 1000) / 1000;
          return `rgba(${r}, ${g}, ${b}, ${a})`;
        }
        if (/^[0-9a-fA-F]{6}$/.test(hex)) return `#${hex.toUpperCase()}`;
        if (/^[a-zA-Z]+$/.test(value)) return value.toLowerCase();
        return "#FFFFFF";
      }

      function tmpLengthToCss(raw, fallback = "0em") {
        const value = String(raw || "").trim().replace(/^['"]|['"]$/g, "");
        if (!value) return fallback;
        if (/^-?\d*\.?\d+(em|px|%)$/i.test(value)) return value;
        if (/^-?\d*\.?\d+$/.test(value)) return `${value}em`;
        return fallback;
      }

      function tmpOffsetTop(raw) {
        const value = String(raw || "").trim().replace(/^['"]|['"]$/g, "");
        const match = value.match(/^(-?\d*\.?\d+)(em|px|%)?$/i);
        if (!match) return "0em";
        const amount = -parseFloat(match[1]);
        const unit = match[2] || "em";
        return `${amount}${unit}`;
      }

      function tmpStyleSpan(style) {
        return `<span class="tmp-preview-tag" style="${escapeHtml(style)}">`;
      }

      function tmpTagName(content) {
        const normalized = content.trim().toLowerCase();
        if (normalized.startsWith("font=")) return "font";
        if (normalized.startsWith("color=")) return "color";
        if (normalized.startsWith("mark=")) return "mark";
        const match = normalized.match(/^\/?([a-z0-9-]+)/);
        return match ? match[1] : "";
      }

      function tmpTagValue(content) {
        const eq = content.indexOf("=");
        if (eq === -1) return "";
        return content.slice(eq + 1).trim().replace(/^['"]|['"]$/g, "");
      }

      function tmpFontStyle(content) {
        const match = content.match(/font\s*=\s*(?:"([^"]+)"|'([^']+)'|([^>\s]+))/i);
        const materialMatch = content.match(/material\s*=\s*(?:"([^"]+)"|'([^']+)'|([^>\s]+))/i);
        const fontName = match ? (match[1] || match[2] || match[3]) : tmpTagValue(content);
        const materialName = materialMatch
          ? materialMatch[1] || materialMatch[2] || materialMatch[3] || ""
          : "";
        return previewFontCss(fontName) + previewMaterialCss(materialName);
      }

      function tagTextToPreviewHtml(tagText, tailHtml = "") {
        const input = String(tagText || "");
        const closeable = new Set([
          "align",
          "allcaps",
          "b",
          "color",
          "cspace",
          "font",
          "i",
          "indent",
          "line-height",
          "link",
          "lowercase",
          "margin",
          "mark",
          "mspace",
          "nobr",
          "rotate",
          "s",
          "size",
          "smallcaps",
          "sub",
          "sup",
          "u",
          "uppercase",
          "voffset",
          "width"
        ]);
        const optionalCloseOnly = new Set(["pos", "space", "br", "page"]);
        const tagRe = /<[^>]+>/g;
        const stack = [];
        const htmls = [];
        const textTransformStack = [];
        const ignoredCloseStack = [];
        let out = "";
        let idx = 0;
        let match;

        while ((match = tagRe.exec(input))) {
          const raw = match[0];
          const content = raw.slice(1, -1).trim();
          const name = tmpTagName(content);
          out += escapeHtml(input.slice(idx, match.index));

          if (!content) {
            out += escapeHtml(raw);
            idx = tagRe.lastIndex;
            continue;
          }

          if (!content.startsWith("/") && name === "noparse") {
            const closeText = "</noparse>";
            const closeIndex = input.toLowerCase().indexOf(closeText, tagRe.lastIndex);
            if (closeIndex >= 0) {
              out += escapeHtml(input.slice(tagRe.lastIndex, closeIndex));
              tagRe.lastIndex = closeIndex + closeText.length;
              idx = tagRe.lastIndex;
              continue;
            }
          }

          if (content.startsWith("/")) {
            const closeName = tmpTagName(content.slice(1));
            if (optionalCloseOnly.has(closeName)) {
              idx = tagRe.lastIndex;
              continue;
            }
            if (ignoredCloseStack[ignoredCloseStack.length - 1] === closeName) {
              ignoredCloseStack.pop();
              idx = tagRe.lastIndex;
              continue;
            }
            if (closeable.has(closeName)) {
              const norm = (n) => (n === "allcaps" ? "uppercase" : n);
              const k = stack.map(norm).lastIndexOf(norm(closeName));
              if (k >= 0) {
                const above = stack.splice(k + 1);
                const aboveHtml = htmls.splice(k + 1);
                out += "</span>".repeat(above.length + 1);
                const openedName = stack.pop();
                htmls.pop();
                if (openedName === "uppercase" || openedName === "allcaps" || openedName === "lowercase") {
                  textTransformStack.pop();
                }
                above.forEach((n, j) => {
                  out += aboveHtml[j];
                  stack.push(n);
                  htmls.push(aboveHtml[j]);
                });
              }
            } else {
              out += escapeHtml(raw);
            }
            idx = tagRe.lastIndex;
            continue;
          }

          const value = tmpTagValue(content);
          let html = "";

          switch (name) {
            case "b":
              html = tmpStyleSpan("font-weight:700;");
              break;
            case "i":
              html = tmpStyleSpan("font-style:italic;");
              break;
            case "u":
              html = tmpStyleSpan(
                "text-decoration-line:underline;text-decoration-color:currentColor;text-decoration-thickness:0.08em;text-underline-offset:0.13em;"
              );
              break;
            case "s":
              html = tmpStyleSpan(
                "text-decoration-line:line-through;text-decoration-color:currentColor;text-decoration-thickness:0.08em;"
              );
              break;
            case "color":
              html = tmpStyleSpan(`color:${tmpColorToCss(value)};`);
              break;
            case "mark":
              html = tmpStyleSpan(`background:${tmpColorToCss(value)};padding:0 0.06em;`);
              break;
            case "font":
              html = tmpStyleSpan(tmpFontStyle(content));
              break;
            case "size":
              html = tmpStyleSpan(`font-size:${tmpLengthToCss(value, "100%")};`);
              break;
            case "voffset":
              html = tmpStyleSpan(`position:relative;top:${tmpOffsetTop(value)};`);
              break;
            case "rotate":
              html = tmpStyleSpan(`transform:rotate(${parseFloat(value) || 0}deg);`);
              break;
            case "width": {
              const rawWidth = String(value || "").trim();
              const scale = rawWidth.endsWith("%")
                ? (parseFloat(rawWidth) || 100) / 100
                : parseFloat(rawWidth) || 1;
              html = tmpStyleSpan(`transform:scaleX(${scale});transform-origin:left center;`);
              break;
            }
            case "cspace":
              html = tmpStyleSpan(`letter-spacing:${tmpLengthToCss(value, "0em")};`);
              break;
            case "mspace":
              html = tmpStyleSpan(
                `font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;letter-spacing:${tmpLengthToCss(value, "0em")};`
              );
              break;
            case "line-height":
              html = tmpStyleSpan(`line-height:${tmpLengthToCss(value, "1em")};`);
              break;
            case "indent":
              html = tmpStyleSpan(`display:inline-block;padding-left:${tmpLengthToCss(value, "0em")};`);
              break;
            case "margin":
              html = tmpStyleSpan(`display:inline-block;margin-inline:${tmpLengthToCss(value, "0em")};`);
              break;
            case "align": {
              const align = /^(left|right|center|justified)$/i.test(value)
                ? value.toLowerCase().replace("justified", "justify")
                : "left";
              html = tmpStyleSpan(`display:block;text-align:${align};`);
              break;
            }
            case "nobr":
              html = tmpStyleSpan("white-space:nowrap;");
              break;
            case "sub":
              html = tmpStyleSpan("font-size:65%;position:relative;top:0.32em;");
              break;
            case "sup":
              html = tmpStyleSpan("font-size:65%;position:relative;top:-0.45em;");
              break;
            case "uppercase":
            case "allcaps":
              if (textTransformStack.length) {
                ignoredCloseStack.push(name);
                idx = tagRe.lastIndex;
                continue;
              }
              textTransformStack.push("uppercase");
              html = tmpStyleSpan("text-transform:uppercase;");
              break;
            case "lowercase":
              if (textTransformStack.length) {
                ignoredCloseStack.push(name);
                idx = tagRe.lastIndex;
                continue;
              }
              textTransformStack.push("lowercase");
              html = tmpStyleSpan("text-transform:lowercase;");
              break;
            case "smallcaps":
              html = tmpStyleSpan("font-variant:small-caps;");
              break;
            case "link":
              html = tmpStyleSpan("");
              break;
            case "space":
              out += `<span style="display:inline-block;width:${tmpLengthToCss(value, "0.5em")}"></span>`;
              idx = tagRe.lastIndex;
              continue;
            case "pos":
              out += `<span style="display:inline-block;width:${tmpLengthToCss(value, "0em")}"></span>`;
              idx = tagRe.lastIndex;
              continue;
            case "br":
            case "page":
              out += "<br>";
              idx = tagRe.lastIndex;
              continue;
            default:
              out += escapeHtml(raw);
              idx = tagRe.lastIndex;
              continue;
          }

          out += html;
          stack.push(name);
          htmls.push(html);
          idx = tagRe.lastIndex;
        }

        out += escapeHtml(input.slice(idx));
        out += tailHtml;
        while (stack.length) {
          out += "</span>";
          stack.pop();
        }
        return out;
      }

      function playerNamePreviewHtml() {
        const playerName = escapeHtml(sanitizeTagText(playerNameInput.value || "YourName"));
        return `<span class="tmp-preview-name">${playerName}</span>`;
      }

      
      function syncNameFont() {
        if (!nameFontSelect || !trailEnabled) return "";
        const forced = nameFontSelect.value !== "";
        if (forced) {
          if (trailMemo && trailMemo.value === "") trailMemo.value = trailEnabled.checked ? "1" : "0";
          trailEnabled.checked = true;
        } else if (trailMemo && trailMemo.value !== "") {
          trailEnabled.checked = trailMemo.value === "1";
          trailMemo.value = "";
        }
        trailEnabled.disabled = forced;
        if (forced) trailEnabled.setAttribute("aria-describedby", "ntg-trail-force-note"); else trailEnabled.removeAttribute("aria-describedby");
        sltNoteSwap(sltTrailNotes, forced ? "forced" : "default");
        return nameFontSelect.value;
      }

      function buildOutputs() {
        const mod = currentMod();
        const mode = currentMode();
        const nameFontName = syncNameFont();
        const fontName = fontSelect.value || "";
        const materialName = syncMaterialControl();
        const tagSize = sizeSelect.value || "100%";

        const rawText = nameInput.value || "";
        const text = sanitizeTagText(stripTmpMarkup(rawText));

        let baseTagText = "";
        let exportTagText = "";
        let payload = "";

        if (mod === "lotus") {
          payload = buildLotusYaml();
          return { baseTagText: "", exportTagText: "", payload };
        }

        baseTagText = buildAdvancedTagText(text, mode, fontName, materialName, tagSize);
        exportTagText = baseTagText;

        if (["ehr", "tone", "toho"].includes(mod) && trailEnabled && trailEnabled.checked) {
          const at = baseTagText.lastIndexOf("</font>");
          if (at >= 0) exportTagText = baseTagText.slice(0, at) + baseTagText.slice(at + 7);
        }
        if (["ehr", "tone", "toho"].includes(mod) && nameFontName && (nameFontName !== fontName || materialName)) {
          
          exportTagText += `<font="${nameFontName}">`;
        }
        if (coloredNameEl && trailHexInput) { trailHexInput.disabled = trailColorInput.disabled = !coloredNameEl.checked || !!(lastStopEl && lastStopEl.checked); }
        if (["ehr", "tone", "toho"].includes(mod) && coloredNameEl && coloredNameEl.checked) {
          const nc = isCompleteHex(trailHexInput.value) ? normHex(trailHexInput.value, true) : "#00CFFF";
          exportTagText += `<color=${nc}>`;
        }

        if (mod === "ehr") {
          const vip =
            document.querySelector('input[name="ntg-vip"]:checked')?.value ===
            "true";
          const moderator =
            document.querySelector(
              'input[name="ntg-moderator"]:checked'
            )?.value === "true";
          const admin =
            document.querySelector('input[name="ntg-admin"]:checked')?.value ===
            "true";

          payload = JSON.stringify(
            { Vip: vip, Moderator: moderator, Admin: admin, Tag: exportTagText },
            null,
            2
          );
        } else if (mod === "tone") {
          const level = document.getElementById("ntg-tone-level").value;
          const say =
            document.querySelector('input[name="ntg-say"]:checked')?.value ===
            "true"
              ? "y"
              : "n";
          const end =
            document.querySelector('input[name="ntg-end"]:checked')?.value ===
            "true"
              ? "y"
              : "n";
          const exec =
            document.querySelector('input[name="ntg-exec"]:checked')?.value ===
            "true"
              ? "y"
              : "n";
          const gm =
            document.querySelector('input[name="ntg-gm"]:checked')?.value ===
            "true"
              ? "y"
              : "n";

          const tagNameLine = `TagName: ${exportTagText}`;
          const tagColorLine =
            mode === "solid"
              ? `TagColor: ${readHexValue(solidHexIn, solidColIn, "#FFB6C1", false)}`
              : `TagColor:`;

          payload = [
            tagNameLine,
            tagColorLine,
            `PermissionLevel: ${level}`,
            `SayCommandAccess: ${say}`,
            `EndCommandAccess: ${end}`,
            `ExecuteCommandAccess: ${exec}`,
            `AssignGameMaster: ${gm}`
          ].join("\n");
        } else if (mod === "toho") {
          payload = exportTagText;
        }

        return { baseTagText, exportTagText, payload };
      }

      function render() {
        syncLastStopName();
        const { baseTagText, exportTagText, payload } = buildOutputs();
        const mod = currentMod();

        if (mod === "lotus") {
          outEl.textContent = "Lotus titles export as YAML (see below).";
          visEl.innerHTML = "";
          renderLotusPreview();
        } else {
          outEl.textContent = exportTagText;
          const sep = '<span style="opacity:0.75"> </span>';
          visEl.style.fontFamily = "";
          visEl.style.fontSize = "1.3em";
          
          visEl.innerHTML = `<span class="tmp-preview-tag">${tagTextToPreviewHtml(exportTagText, sep + playerNamePreviewHtml())}</span>`;

          updateGradPreview();
        }

        payloadEl.textContent = payload;
        sltCounts(mod === "lotus" ? "" : exportTagText, payload);
        updateAdvancedSelectionNote();
        sltSyncPresetSelection();
      }

      dlBtn.addEventListener("click", (event) => {
        const check=window.SLT_FRIEND_CODE.validate(friendCode.value,false); if(!check.valid){event.preventDefault();window.SLT_VALIDATE_FRIEND_CODE();window.SLT_SHOW_FRIEND_CODE_ERROR({scroll:true});return;}
        const mod = currentMod();
        if (mod === "lotus") return;
        const { payload } = buildOutputs();
        let fcRaw = friendCode.value || "steve#1234";
        let fcFile = fcRaw.replace(/[\/\\:*?"<>|]/g, "").slice(0, 32) || "steve#1234";

        const blob = new Blob([payload], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fcFile + ".txt";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });

      lotusDlBtn.addEventListener("click", (event) => {
        const check=window.SLT_FRIEND_CODE.validate(friendCode.value,false); if(!check.valid){event.preventDefault();window.SLT_VALIDATE_FRIEND_CODE();window.SLT_SHOW_FRIEND_CODE_ERROR({scroll:true});return;}
        const yaml = buildLotusYaml();
        let fcRaw = friendCode.value || "steve#1234";
        let fcFile = fcRaw.replace(/[\/\\:*?"<>|]/g, "").slice(0, 32) || "steve#1234";

        const blob = new Blob([yaml], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fcFile + ".yaml.txt";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });

      

      
      document.addEventListener("click", (e) => {
        const sum = e.target.closest ? e.target.closest("#name-tag-generator details > summary") : null;
        if (!sum) return;
        e.preventDefault(); 
        sltDetailsToggle(sum.parentElement);
      });
      
      document.addEventListener("toggle", (e) => {
        const d = e.target;
        if (!d || d.tagName !== "DETAILS" || !d.closest || !d.closest("#name-tag-generator")) return;
        const body = Array.from(d.children).find((c) => c.tagName !== "SUMMARY");
        if (body && sltBoxState(body).anim) return; 
        d.dataset.sltOpen = d.open ? "1" : "0";
      }, true);

      const sltPresetPrev = document.getElementById("slt-presets-prev");
      const sltPresetNext = document.getElementById("slt-presets-next");
      const sltPresetSlider = document.getElementById("slt-presets-slider");
      const sltPresetEmpty = document.getElementById("slt-presets-empty");
      const sltPresetEmptyMsg = document.getElementById("slt-presets-empty-msg");
      const sltPresetCurrent = document.getElementById("slt-preset-current");
      let sltNavRaf = 0;
      function sltPresetNavSync() {
        sltNavRaf = 0;
        const el = gradientPresetsEl;
        if (!el || !sltPresetPrev || !sltPresetNext) return;
        const max = el.scrollWidth - el.clientWidth;
        
        sltPresetPrev.disabled = el.scrollLeft <= 4;
        sltPresetNext.disabled = max <= 4 || el.scrollLeft >= max - 4;
      }
      function sltPresetNavSoon() { if (!sltNavRaf) sltNavRaf = requestAnimationFrame(sltPresetNavSync); }
      if (gradientPresetsEl) {
        gradientPresetsEl.addEventListener("scroll", sltPresetNavSoon, { passive: true });
        if (window.ResizeObserver) new ResizeObserver(sltPresetNavSoon).observe(gradientPresetsEl); 
        else window.addEventListener("resize", sltPresetNavSoon);
      }
      [sltPresetPrev, sltPresetNext].forEach((btn) => btn && btn.addEventListener("click", () => {
        const dir = btn === sltPresetPrev ? -1 : 1;
        const reduce = SLT_MOTION.mq && SLT_MOTION.mq.matches;
        gradientPresetsEl.scrollBy({ left: dir * Math.max(160, gradientPresetsEl.clientWidth * 0.8), behavior: reduce ? "auto" : "smooth" });
      }));

      
      function sltPresetEmptyState(isEmpty, q) {
        if (isEmpty && sltPresetEmptyMsg) sltPresetEmptyMsg.textContent = "No gradients match “" + q.trim() + "”. Try a color name like “blue”, a mood like “sunset”, or a HEX like #ff0000.";
        sltSetRegion(sltPresetEmpty, isEmpty);
        sltSetRegion(sltPresetSlider, !isEmpty);
        sltPresetNavSoon();
      }

      
      let sltSelIdx = -1, sltSelBtn = null, sltPresetKeys = null;
      function sltSyncPresetSelection() {
        if (!gradientPresetsEl || !sltBtnByIdx.size) return;
        if (!sltPresetKeys) {
          sltPresetKeys = new Map();
          gradientPresets.forEach((p, i) => {
            const k = p.colors.map((c) => normHex(c, true)).join(",");
            const list = sltPresetKeys.get(k);
            if (list) list.push(i); else sltPresetKeys.set(k, [i]);
          });
        }
        const list = sltPresetKeys.get(gradStops.map((c) => normHex(c, true)).join(","));
        const idx = list ? (list.includes(sltSelIdx) ? sltSelIdx : list[0]) : -1;
        const btn = idx >= 0 ? sltBtnByIdx.get(idx) || null : null;
        if (btn === sltSelBtn) return;
        if (sltSelBtn) { sltSelBtn.classList.remove("is-selected"); sltSelBtn.removeAttribute("aria-pressed"); }
        if (btn) { btn.classList.add("is-selected"); btn.setAttribute("aria-pressed", "true"); }
        sltSelBtn = btn;
        if (sltPresetCurrent) sltPresetCurrent.textContent = btn ? "Selected: " + gradientPresets[idx].name : "";
      }

      
      function sltMotionStart() {
        sltPresetNavSoon();
        requestAnimationFrame(() => requestAnimationFrame(() => { SLT_MOTION.ready = true; }));
        setTimeout(() => document.documentElement.classList.remove("slt-intro"), 1300);
      }

      const sltSearch = document.getElementById("ntg-gradient-search");
      const sltSearchInfo = document.getElementById("ntg-gradient-search-info");
      let sltSearchIdx = null, sltReordered = false, sltVisible = null, sltScrollRaf = 0;
      const sltResetScroll = () => { if (!sltScrollRaf) sltScrollRaf = requestAnimationFrame(() => { sltScrollRaf = 0; gradientPresetsEl.scrollLeft = 0; }); };
      function applyPresetSearch() {
        const q = sltSearch?.value || "";
        const total = gradientPresets.length;
        let hits = null;
        if (q.trim()) {
          if (!sltSearchIdx) sltSearchIdx = sltBuildSearchIndex(gradientPresets);
          hits = sltRunSearch(sltSearchIdx, gradientOrder, q);
        }
        if (hits) {
          
          const next = new Set(hits);
          if (sltVisible === null) sltBtnByIdx.forEach((b, i) => { if (!next.has(i)) b.hidden = true; });
          else sltVisible.forEach((i) => { if (!next.has(i)) sltBtnByIdx.get(i).hidden = true; });
          const frag = document.createDocumentFragment();
          hits.forEach((i) => { const b = sltBtnByIdx.get(i); if (b) { b.hidden = false; frag.appendChild(b); } });
          gradientPresetsEl.prepend(frag);
          sltVisible = next; sltReordered = true;
          sltResetScroll();
        } else if (sltReordered) {
          const frag = document.createDocumentFragment();
          gradientOrder.forEach((i) => { const b = sltBtnByIdx.get(i); if (b) { b.hidden = false; frag.appendChild(b); } });
          gradientPresetsEl.appendChild(frag);
          sltVisible = null; sltReordered = false;
          sltResetScroll();
        }
        const shown = hits ? hits.length : total;
        sltSearchInfo.textContent = shown ? `${shown} gradient${shown === 1 ? "" : "s"}` : "No gradients match";
        sltPresetEmptyState(shown === 0, q);
      }
      let sltSearchRaf = 0;
      sltSearch?.addEventListener("input", () => { if (!sltSearchRaf) sltSearchRaf = requestAnimationFrame(() => { sltSearchRaf = 0; applyPresetSearch(); }); });
      (window.requestIdleCallback || ((f) => setTimeout(f, 800)))(() => { if (!sltSearchIdx) sltSearchIdx = sltBuildSearchIndex(gradientPresets); });
      document.getElementById("ntg-gradient-search-clear")?.addEventListener("click", () => {
        sltSearch.value = "";
        applyPresetSearch();
        gradientPresetsEl.scrollLeft = 0;
        sltSearch.focus();
      });

      function sltDist(a, b) {
        const p = hexToRgb(a), q = hexToRgb(b), rm = (p.r + q.r) / 2;
        const dr = p.r - q.r, dg = p.g - q.g, db = p.b - q.b;
        return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db);
      }
      function sltAutoAdjust() {
        const n = gradStops.length;
        if (n < 2) return;
        const L = Math.max(splitTagGlyphs(sanitizeTagText(stripTmpMarkup(nameInput.value || ""))).filter((g) => !isTagSpaceGlyph(g)).length, 1);
        const d = [];
        let total = 0;
        for (let i = 1; i < n; i++) { const v = sltDist(gradStops[i - 1], gradStops[i]) + 1; d.push(v); total += v; }
        let acc = 0;
        const raw = gradStops.map((_, i) => { if (i) acc += d[i - 1]; return ((acc / total) * 100) * 0.5 + ((i * 100) / (n - 1)) * 0.5; });
        const step = L > 1 ? 100 / (L - 1) : 100;
        const gap = L >= n ? step * 0.999 : 0;
        const pos = raw.map((p, i) => (i === 0 ? 0 : i === n - 1 ? 100 : Math.round(p / step) * step));
        for (let i = 1; i < n - 1; i++) pos[i] = Math.max(pos[i], pos[i - 1] + gap);
        for (let i = n - 2; i > 0; i--) pos[i] = Math.min(pos[i], pos[i + 1] - gap);
        gradStopPositions = pos.map((p) => clamp(Math.round(p), 0, 100));
      }
      function sltReverse() {
        gradStops.reverse();
        gradStopPositions = gradStopPositions.map((p) => 100 - p).reverse();
      }
      document.getElementById("ntg-autoadjust")?.addEventListener("click", () => { sltAutoAdjust(); renderStopRows(); render(); });
      document.getElementById("ntg-reverse")?.addEventListener("click", () => { sltReverse(); renderStopRows(); render(); });

      function sltCounts(tag, payload) {
        const a = document.getElementById("slt-name-count");
        if (a) a.textContent = String([...(nameInput.value || "")].length);
        const b = document.getElementById("slt-gen-count");
        if (b) b.textContent = `Generated tag: ${tag.length} characters · Full configuration: ${payload.length} characters`;
      }

      
      const SLT_KEY = "stevesLobbyTag.project.v1";
      const SLT_FORM = "#name-tag-generator input, #name-tag-generator select, #name-tag-generator textarea";
      const sltSkip = (el) => el.closest("#ntg-stops, #ntg-lotus-stops") || el.type === "file" || /^(slt-|ntg-gradient-search|ntg-icon-search|ntg-custom-preset-text)/.test(el.id);
      const sltKey = (el) => (el.type === "radio" ? `${el.name}:${el.value}` : el.id || "");
      const sltIsToggle = (el) => el.type === "checkbox" || el.type === "radio";
      let sltHist = [], sltPtr = -1, sltTimer = null, sltSaveTimer = null, sltBusy = false, sltDefault = "";
      const sltEl = (id) => document.getElementById(id);
      function sltSnap() {
        const f = {};
        document.querySelectorAll(SLT_FORM).forEach((el) => {
          if (sltSkip(el)) return;
          const k = sltKey(el);
          if (k) f[k] = sltIsToggle(el) ? el.checked : el.value;
        });
        return JSON.stringify({ f, stops: gradStops, pos: gradStopPositions, adv: advancedStyle, lotus: lotusGradStops });
      }
      const sltHexes = (a, min, max) => Array.isArray(a) && a.length >= min && a.length <= max && a.every((c) => /^#[0-9A-F]{6}$/i.test(c));
      function sltApply(json) {
        let s;
        try { s = JSON.parse(json); } catch (e) { return false; }
        if (!s || typeof s.f !== "object" || !sltHexes(s.stops, 2, 10)) return false;
        sltBusy = true;
        try {
          document.querySelectorAll(SLT_FORM).forEach((el) => {
            if (sltSkip(el)) return;
            const k = sltKey(el);
            if (!(k in s.f)) return;
            if (sltIsToggle(el)) el.checked = !!s.f[k];
            else el.value = String(s.f[k]);
          });
          if (nameFontSelect && !("ntg-name-font" in s.f)) nameFontSelect.value = "";
          if (trailMemo && !("ntg-trail-manual" in s.f)) trailMemo.value = "";
          gradStops = s.stops.map((c) => normHex(c, true));
          gradStopPositions = normalizeStopPositions(gradStops.length, Array.isArray(s.pos) ? s.pos : undefined);
          if (s.adv && typeof s.adv === "object" && !Array.isArray(s.adv)) advancedStyle = s.adv;
          if (s.lotus && sltHexes(s.lotus.upper, 2, 5) && sltHexes(s.lotus.name, 2, 5) && sltHexes(s.lotus.lower, 2, 5)) lotusGradStops = s.lotus;
          activeTagPreset = null;
          stopCount.textContent = String(gradStops.length);
          syncVisibility();
          setColorMode(currentMode());
          syncMaterialControl(false);
          renderStopRows();
          renderLotusStopRows();
          render();
        } finally { sltBusy = false; }
        return true;
      }
      function sltButtons() {
        sltEl("slt-undo").disabled = sltPtr <= 0;
        sltEl("slt-redo").disabled = sltPtr >= sltHist.length - 1;
      }
      function sltStatus(t) { sltEl("slt-save-status").textContent = t; }
      function sltSave() {
        clearTimeout(sltSaveTimer);
        try {
          const rec = { v: 2, fd: 1, savedAt: Date.now(), state: sltSnap(), hist: sltHist.slice(), ptr: sltPtr };
          let size = rec.hist.reduce((n, x) => n + x.length, 0);
          while (rec.hist.length > 1 && (rec.hist.length > 60 || size > 1200000)) { size -= rec.hist[0].length; rec.hist.shift(); rec.ptr--; }
          rec.ptr = Math.max(0, rec.ptr);
          try { localStorage.setItem(SLT_KEY, JSON.stringify(rec)); }
          catch (e2) { rec.hist = [rec.state]; rec.ptr = 0; localStorage.setItem(SLT_KEY, JSON.stringify(rec)); }
          sltStatus("Saved " + new Date().toLocaleTimeString());
          return true;
        } catch (e) {
          sltStatus("Not saved: browser storage is unavailable or full.");
          return false;
        }
      }
      function sltScheduleSave() { clearTimeout(sltSaveTimer); sltStatus("Saving…"); sltSaveTimer = setTimeout(sltSave, 800); }
      function sltCommit() {
        clearTimeout(sltTimer);
        sltTimer = null;
        const snap = sltSnap();
        if (sltPtr >= 0 && sltHist[sltPtr] === snap) return;
        sltHist = sltHist.slice(0, sltPtr + 1);
        sltHist.push(snap);
        if (sltHist.length > 100) sltHist.shift();
        sltPtr = sltHist.length - 1;
        sltButtons();
        sltScheduleSave();
      }
      function sltQueue(ms) { if (sltBusy) return; clearTimeout(sltTimer); sltTimer = setTimeout(sltCommit, ms); }
      function sltUndo() { if (sltTimer) sltCommit(); if (sltPtr <= 0) return; sltPtr--; sltApply(sltHist[sltPtr]); sltHist[sltPtr] = sltSnap(); sltButtons(); sltScheduleSave(); }
      function sltRedo() { if (sltTimer) sltCommit(); if (sltPtr >= sltHist.length - 1) return; sltPtr++; sltApply(sltHist[sltPtr]); sltHist[sltPtr] = sltSnap(); sltButtons(); sltScheduleSave(); }
      function sltReset() {
        if (!confirm("Reset this tag to the Steve's Lobby Tag defaults?\n\nOnly the current editor is reset. You can undo it afterwards.")) return;
        sltCommit();
        clearTimeout(sltSaveTimer);
        const resetScrollX = window.scrollX, resetScrollY = window.scrollY;
        cpClose(false);
        cpTemp.length = 0; 
        sltApply(sltDefault);
        cpResetDrafts();
        cpOpenAt(0);
        window.dispatchEvent(new Event("slt-reset-defaults"));
        sltCommit();
        
        requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(resetScrollX, resetScrollY)));
      }

      
      function sltNote(msg, bad) { const n = sltEl("slt-copy-status"); n.textContent = msg; n.dataset.bad = bad ? "1" : ""; }
      async function sltCopy(text, label) {
        const fb = sltEl("slt-copy-fallback");
        fb.hidden = true;
        if (!text) { sltNote(`Nothing to copy for ${label}.`, true); return; }
        try {
          if (!navigator.clipboard || !window.isSecureContext) throw new Error("clipboard unavailable");
          await navigator.clipboard.writeText(text);
          sltNote(`Copied ${label}.`);
          return;
        } catch (e) {  }
        try {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand("copy");
          ta.remove();
          if (ok) { sltNote(`Copied ${label}.`); return; }
        } catch (e) {  }
        fb.value = text;
        fb.hidden = false;
        fb.focus();
        fb.select();
        sltNote(`Clipboard blocked. ${label} is selected below; press Ctrl+C (Cmd+C) to copy it.`, true);
      }
      sltEl("slt-copy-tag").addEventListener("click", () => {
        if (currentMod() === "lotus") { sltNote("Lotus exports YAML, so use Copy full configuration.", true); return; }
        sltCopy(buildOutputs().exportTagText, "the tag");
      });
      sltEl("slt-copy-full").addEventListener("click", () => sltCopy(buildOutputs().payload, "the full configuration"));

      function sltInit() {
        sltDefault = sltSnap();
        let restored = false, histOk = false;
        try {
          const o = JSON.parse(localStorage.getItem(SLT_KEY) || "null");
          if (o && !o.fd) {
            
            const mg = (x) => { try { const j = JSON.parse(x); if (j && j.f && j.f["ntg-font"] === "") { j.f["ntg-font"] = SLT_DEFAULT_FONT; return JSON.stringify(j); } } catch (e) {} return x; };
            if (typeof o.state === "string") o.state = mg(o.state);
            if (Array.isArray(o.hist)) o.hist = o.hist.map((x) => (typeof x === "string" ? mg(x) : x));
          }
          if (o && (o.v === 1 || o.v === 2) && typeof o.state === "string") {
            restored = sltApply(o.state);
            const okEntry = (x) => { try { const j = JSON.parse(x); return !!j && typeof j.f === "object" && sltHexes(j.stops, 2, 10); } catch (e) { return false; } };
            if (restored && o.v === 2 && Array.isArray(o.hist) && o.hist.length > 0 && o.hist.length <= 100 && Number.isInteger(o.ptr) && o.ptr >= 0 && o.ptr < o.hist.length && o.hist.every((x) => typeof x === "string" && okEntry(x))) {
              const cur = sltSnap();
              sltHist = o.hist.slice();
              sltPtr = o.ptr;
              if (sltHist[sltPtr] !== cur) { sltHist = sltHist.slice(0, sltPtr + 1); sltHist.push(cur); sltPtr = sltHist.length - 1; }
              histOk = true;
            }
          }
        } catch (e) {  }
        if (!histOk) { sltHist = [sltSnap()]; sltPtr = 0; }
        sltButtons();
        sltStatus(restored ? "Restored your last session" : "Autosave on");
        applyPresetSearch();
        cpAttach(true);
        cpOpenAt(0);
        const gen = sltEl("name-tag-generator");
        gen.addEventListener("input", () => sltQueue(700));
        gen.addEventListener("change", () => { if (!sltBusy) sltCommit(); });
        gen.addEventListener("click", (e) => { if (!sltBusy && !e.target.matches?.('input[type="checkbox"], input[type="radio"]')) sltCommit(); }); 
        sltEl("slt-undo").addEventListener("click", sltUndo);
        sltEl("slt-redo").addEventListener("click", sltRedo);
        sltEl("slt-reset").addEventListener("click", sltReset);
        const sltFlush = () => { if (sltTimer) sltCommit(); sltSave(); };
        window.addEventListener("pagehide", sltFlush);
        document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") sltFlush(); });
        document.addEventListener("keydown", (e) => {
          if (!(e.ctrlKey || e.metaKey) || e.altKey || document.body.classList.contains("wizard-active")) return;
          const k = e.key.toLowerCase(), t = e.target;
          const typing = t && (t.isContentEditable || t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && !/^(range|color|checkbox|radio|button|submit)$/.test(t.type)));
          if (k === "s") { e.preventDefault(); sltCommit(); sltSave(); return; }
          if (typing) return;
          if (k === "z" && !e.shiftKey) { e.preventDefault(); sltUndo(); }
          else if (k === "y" || (k === "z" && e.shiftKey)) { e.preventDefault(); sltRedo(); }
        });
      }

      
      (function sltPreviewBg() {
        const KEY = "stevesLobbyTag.previewBg.v1", st = document.getElementById("slt-pv-stage"), on = document.getElementById("slt-pvbg-on");
        const radios = [...document.querySelectorAll('input[name="slt-pvbg"]')];
        let pref = { on: true, bg: "black" };
        try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o && ["black", "white", "transparent"].includes(o.bg)) pref = { on: !!o.on, bg: o.bg }; } catch (e) {}
        const paint = () => { on.checked = pref.on; radios.forEach((r) => { r.checked = r.value === pref.bg; r.disabled = !pref.on; }); st.dataset.bg = pref.on ? pref.bg : "default"; };
        const save = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch (e) {} };
        window.addEventListener("slt-reset-defaults", () => { pref = { on: true, bg: "black" }; paint(); save(); });
        on.addEventListener("change", () => { pref.on = on.checked; paint(); save(); });
        radios.forEach((r) => r.addEventListener("change", () => { if (r.checked) { pref.bg = r.value; paint(); save(); } }));
        paint();
      })();

      (function init() {
        solidHexIn.dispatchEvent(new Event("input"));
        syncMaterialControl(true);
        setColorMode(currentMode());
        renderIconPicker();
        renderGradientPresets();
        renderDefaultPresets();
        renderAdvancedList();
        renderStopRows();
        renderLotusStopRows();
        render();
        sltInit();
        sltMotionStart();
      })();
    
;
(() => {
  'use strict';
const LIMITS = Object.freeze({ upload: 5 * 1024 * 1024, expanded: 10 * 1024 * 1024,
  file: 64 * 1024, files: 500, entries: 1000, ratio: 200 });
class InputError extends Error { constructor(message, status = 400) { super(message); this.status = status; } }
class BatchInputError extends InputError {
  constructor(errors, totalFiles) {
    super(`${errors.length} file${errors.length === 1 ? ' needs' : 's need'} attention. Fix the errors below and check the ZIP again.`);
    this.errors = errors;
    this.totalFiles = totalFiles;
  }
}
const fail = message => { throw new InputError(message); };
const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', { fatal: true });
const ROLES = ['None', 'VIP', 'Mod', 'Admin'];
const FIELDS = ['TagName', 'TagColor', 'PermissionLevel', 'SayCommandAccess', 'EndCommandAccess', 'ExecuteCommandAccess', 'AssignGameMaster'];
const DEFAULT_FORWARD = {
  None: { level: 0, say: false, end: false, execute: false, gm: false },
  VIP: { level: 1, say: true, end: false, execute: false, gm: false },
  Mod: { level: 5, say: true, end: false, execute: false, gm: false },
  Admin: { level: 5, say: true, end: true, execute: true, gm: false }
};
const DEFAULT_REVERSE = ['None', 'VIP', 'VIP', 'Mod', 'Mod', 'Mod'];
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let j = 0; j < 8; j++) n = (n & 1) ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function crc32(bytes) {
  let n = 0xffffffff;
  for (const b of bytes) n = crcTable[(n ^ b) & 255] ^ (n >>> 8);
  return (n ^ 0xffffffff) >>> 0;
}
async function readLimited(stream, max) {
  if (!stream) return new Uint8Array();
  const reader = stream.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) { await reader.cancel(); throw new InputError('File or request exceeds the size limit.', 413); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return bytes;
}
function text(bytes) {
  try { return dec.decode(bytes); } catch { fail('Tag files and filenames must use UTF-8 text.'); }
}
async function unzip(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (bytes.length > LIMITS.upload) throw new InputError('ZIP must be 5 MB or smaller.', 413);
  if (bytes.length < 22) fail('This is not a valid ZIP.');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = p => view.getUint16(p, true), u32 = p => view.getUint32(p, true);
  let end = -1;
  for (let p = bytes.length - 22; p >= Math.max(0, bytes.length - 65557); p--) {
    if (u32(p) === 0x06054b50 && p + 22 + u16(p + 20) === bytes.length) { end = p; break; }
  }
  if (end < 0) fail('ZIP directory is missing or damaged.');
  if (u16(end + 4) || u16(end + 6) || u16(end + 8) !== u16(end + 10)) fail('Split ZIPs are not supported.');
  const count = u16(end + 10), directorySize = u32(end + 12), directory = u32(end + 16);
  if (count === 65535 || directory === 0xffffffff || directorySize === 0xffffffff) fail('ZIP64 archives are not supported.');
  if (count > LIMITS.entries || directory + directorySize !== end) fail('ZIP has too many entries or an invalid directory.');
  const entries = [], names = new Set(), ranges = [];
  let cursor = directory, total = 0;
  for (let i = 0; i < count; i++) {
    if (cursor + 46 > end || u32(cursor) !== 0x02014b50) fail('ZIP directory entry is damaged.');
    const flags = u16(cursor + 8), method = u16(cursor + 10), crc = u32(cursor + 16);
    const compressed = u32(cursor + 20), expanded = u32(cursor + 24);
    const nameLength = u16(cursor + 28), extra = u16(cursor + 30), comment = u16(cursor + 32);
    const offset = u32(cursor + 42), mode = u32(cursor + 38) >>> 16;
    const next = cursor + 46 + nameLength + extra + comment;
    if (next > end || !nameLength || u16(cursor + 34)) fail('ZIP directory entry is invalid.');
    const name = text(bytes.subarray(cursor + 46, cursor + 46 + nameLength));
    if (name.length > 240 || /[\\\x00-\x1f:]/.test(name) || name.startsWith('/') || name.split('/').some(p => p === '..' || p === '.')) fail('ZIP contains an unsafe path.');
    if ((mode & 0xf000) === 0xa000) fail('ZIP symbolic links are not allowed.');
    if ((flags & ~0x080e) || ![0, 8].includes(method)) fail('Encrypted ZIPs and this compression method are not supported.');
    if (expanded === 0xffffffff || compressed === 0xffffffff || offset === 0xffffffff) fail('ZIP64 entries are not supported.');
    if (offset + 30 > directory || u32(offset) !== 0x04034b50) fail('ZIP local header is damaged.');
    const localName = u16(offset + 26), localExtra = u16(offset + 28);
    const start = offset + 30 + localName + localExtra;
    if (start + compressed > directory || text(bytes.subarray(offset + 30, offset + 30 + localName)) !== name || u16(offset + 6) !== flags || u16(offset + 8) !== method) fail('ZIP headers do not agree.');
    if (!(flags & 8) && (u32(offset + 14) !== crc || u32(offset + 18) !== compressed || u32(offset + 22) !== expanded)) fail('ZIP size or checksum headers do not agree.');
    ranges.push([offset, start + compressed]);
    cursor = next;
    if (name.endsWith('/')) { if (expanded || compressed) fail('ZIP directory entry contains data.'); continue; }
    const basename = name.split('/').at(-1);
    const lowerBasename = basename.toLowerCase();
    const yamlTxtExport = lowerBasename.endsWith('.yaml.txt');
    const extension = yamlTxtExport ? 'yaml.txt' : lowerBasename.slice(lowerBasename.lastIndexOf('.') + 1);
    const friendCodeName = yamlTxtExport ? basename.slice(0, -'.yaml.txt'.length) : basename.slice(0, basename.lastIndexOf('.'));
    if (!['txt', 'yaml', 'yml', 'yaml.txt'].includes(extension) || !friendCodeName || !window.SLT_FRIEND_CODE?.validate(friendCodeName, false).valid) fail(`Only friend-code .txt / .yaml files are accepted: ${name}`);
    const normalized = basename.toLowerCase();
    if (names.has(normalized)) fail(`Duplicate friend code: ${basename}`);
    names.add(normalized);
    total += expanded;
    if (expanded > LIMITS.file || total > LIMITS.expanded || entries.length >= LIMITS.files) throw new InputError('ZIP exceeds 500 tags, 64 KB per tag, or 10 MB expanded.', 413);
    if (expanded > Math.max(compressed, 1) * LIMITS.ratio) fail('ZIP expansion ratio is too high.');
    if (method === 0 && compressed !== expanded) fail('Stored ZIP entry size is invalid.');
    entries.push({ name: basename, start, compressed, expanded, crc, method });
  }
  if (cursor !== end || !entries.length) fail('ZIP contains no supported tags or has an invalid directory.');
  ranges.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < ranges.length; i++) if (ranges[i][0] < ranges[i - 1][1]) fail('ZIP entries overlap.');
  const files = [];
  for (const entry of entries) {
    const compressed = bytes.subarray(entry.start, entry.start + entry.compressed);
    let content;
    try {
      content = entry.method === 0 ? compressed : await readLimited(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw')), entry.expanded);
    } catch (error) {
      if (error instanceof InputError) throw error;
      fail(`Cannot decompress ${entry.name}.`);
    }
    if (content.length !== entry.expanded || crc32(content) !== entry.crc) fail(`ZIP checksum or size mismatch: ${entry.name}`);
    files.push({ name: entry.name, text: text(content) });
  }
  return files;
}
function object(value) { return value && typeof value === 'object' && !Array.isArray(value); }
function validateSettings(settings, source, target) {
  if (!['ehr', 'tone', 'lotus'].includes(source) || !['ehr', 'tone', 'lotus'].includes(target) || source === target) fail('Select different supported source and destination mods.');
  if (!object(settings)) fail('Permission settings are missing.');
  if (target === 'tone' && source === 'ehr') {
    for (const role of ROLES) {
      const row = settings.forward?.[role];
      if (!object(row) || !Number.isInteger(row.level) || row.level < 0 || row.level > 5 || ['say', 'end', 'execute', 'gm'].some(k => typeof row[k] !== 'boolean')) fail(`Invalid settings for ${role}.`);
    }
  } else if (target === 'ehr' && source === 'tone') {
    if (!Array.isArray(settings.reverse) || settings.reverse.length !== 6 || settings.reverse.some(role => !ROLES.includes(role))) fail('Choose an EHR role for each permission level.');
    if (settings.overrides !== undefined && (!object(settings.overrides) || Object.keys(settings.overrides).length > LIMITS.files || Object.values(settings.overrides).some(role => !ROLES.includes(role)))) fail('Invalid individual role selections.');
  }
}
function parseEhr(file) {
  let data;
  try { data = JSON.parse(file.text.replace(/^\uFEFF/, '')); } catch { fail(`${file.name}: expected EHR JSON.`); }
  if (!object(data) || ['Vip', 'Moderator', 'Admin'].some(key => typeof data[key] !== 'boolean') || typeof data.Tag !== 'string') fail(`${file.name}: missing EHR role flags or Tag.`);
  if (/[\r\n\x00]/.test(data.Tag)) fail(`${file.name}: Tag must be a single line; use TMP markup for line breaks.`);
  const known = ['Vip', 'Moderator', 'Admin', 'Tag'];
  return { name: file.name, tag: data.Tag, role: data.Admin ? 'Admin' : data.Moderator ? 'Mod' : data.Vip ? 'VIP' : 'None',
    warnings: Object.keys(data).some(k => !known.includes(k)) ? ['Additional EHR fields are not exported.'] : [] };
}
function parseTone(file) {
  const fields = Object.create(null), warnings = [];
  for (const line of file.text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#') || line.trimStart().startsWith('//')) continue;
    const colon = line.indexOf(':');
    if (colon < 0) fail(`${file.name}: expected TOHE:E Key: Value format.`);
    const key = line.slice(0, colon).trim();
    if (Object.hasOwn(fields, key)) fail(`${file.name}: duplicate ${key}.`);
    fields[key] = line.slice(colon + 1).replace(/^ /, '');
  }
  const missing = ['TagName', 'TagColor'].filter(k => !Object.hasOwn(fields, k));
  if (missing.length) fail(`${file.name}: missing TOHE:E fields: ${missing.join(', ')}.`);
  const level = (fields.PermissionLevel ?? '').trim() || '0';
  if (!/^[0-5]$/.test(level)) fail(`${file.name}: permission level must be 0–5.`);
  const access = {};
  for (const key of FIELDS.slice(3)) {
    const value = (fields[key] ?? '').trim().toLowerCase() || 'no';
    if (!['y', 'yes', 'n', 'no'].includes(value)) fail(`${file.name}: ${key} must be y/yes or n/no.`);
    access[key] = value === 'y' || value === 'yes';
  }
  if (/[\r\n\x00]/.test(fields.TagName)) fail(`${file.name}: invalid tag text.`);
  let tag = fields.TagName;
  const color = fields.TagColor.trim();
  if (color) {
    if (!/^#?[0-9a-f]{6}([0-9a-f]{2})?$/i.test(color)) fail(`${file.name}: TagColor must be a hex color or blank.`);
    tag = `<color=#${color.replace(/^#/, '')}>${tag}</color>`;
  }
  if (Object.keys(fields).some(k => !FIELDS.includes(k))) warnings.push('Additional TOHE:E fields are not exported.');
  warnings.push('EHR uses role flags; individual command access and Game Master settings have no direct equivalent.');
  return { name: file.name, tag, level: Number(level), access, warnings };
}
function lotusUnquote(value) { const v=(value||'').trim(); if(v.startsWith('"')&&v.endsWith('"')) {try{return JSON.parse(v)}catch{return v.slice(1,-1)}} return v.replace(/^'|'$/g,''); }
function parseLotus(file) {
  const sections=Object.create(null);let section='';
  for(const line of file.text.replace(/^\uFEFF/,'').split(/\r?\n/)) {
    if(!line.trim()||line.trimStart().startsWith('#')) continue;
    const head=line.match(/^([A-Za-z]+):\s*$/);
    if(head) {section=head[1];sections[section]=Object.create(null);continue;}
    const field=line.match(/^\s+([A-Za-z]+):\s*(.*?)\s*$/);
    if(field&&section) sections[section][field[1]]=lotusUnquote(field[2]);
  }
  const upper=sections.UpperText;
  if(!upper||typeof upper.Text!=='string') fail(`${file.name}: missing Lotus UpperText.Text.`);
  const colors=(upper.Gradient||'').split(',').map(x=>x.trim()).filter(Boolean);
  if(colors.some(x=>!/^#?[0-9a-f]{6}$/i.test(x))) fail(`${file.name}: invalid Lotus upper gradient.`);
  return {name:file.name,tag:lotusTagMarkup(upper.Text,colors),role:'None',level:0,warnings:[]};
}
function lotusTagMarkup(label,colors) {
  const chars=Array.from(label||'');
  if(!colors.length)return label||'';
  const rgb=h=>{const v=h.replace(/^#/,'');return [0,2,4].map(i=>parseInt(v.slice(i,i+2),16));};
  const stops=colors.map(rgb);
  return chars.map((ch,i)=>{const p=chars.length>1?i/(chars.length-1):0;const scaled=p*(stops.length-1),a=Math.floor(scaled),b=Math.min(stops.length-1,a+1),t=scaled-a;
    const hex=stops[a].map((v,j)=>Math.round(v+(stops[b][j]-v)*t).toString(16).padStart(2,'0')).join('').toUpperCase();
    return `<color=#${hex}>${ch}</color>`;
  }).join('');
}
function lotusFromTag(markup){
  const found=[...markup.matchAll(/<color\s*=\s*["']?(#[0-9a-f]{6})["']?\s*>(.*?)<\/color>/gis)];
  const colors=found.map(m=>m[1].toUpperCase());
  const name=markup.replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
  const chosen=colors.length>1?[colors[0],colors[colors.length-1]]:colors.length?[colors[0],colors[0]]:['#FFFFFF','#FFFFFF'];
  return `UpperText:\n  Text: ${JSON.stringify(name)}\n  Gradient: ${JSON.stringify(chosen.join(', '))}\n  Size: 2\n\nName:\n  Gradient: "#FFFFFF, #FFFFFF"\n  Size: 2\n\nPrefix:\n  Spaced: false\n  Text: ""\n  Color: "#FFFFFF"\n  Size: null\n\nSuffix:\n  Spaced: false\n  Text: ""\n  Color: "#FFFFFF"\n  Size: null\n\nLowerText:\n  Text: ""\n  Gradient: "#FFFFFF, #FFFFFF"\n  Size: 2\n`;
}
async function inspectArchive(bytes, source) {
  if (!['ehr', 'tone', 'lotus'].includes(source)) fail('Select a supported source mod.');
  const files = await unzip(bytes);
  const records = [], errors = [];
  for (const file of files) {
    try { records.push(source === 'ehr' ? parseEhr(file) : source === 'tone' ? parseTone(file) : parseLotus(file)); }
    catch (error) {
      if (!(error instanceof InputError)) throw error;
      const prefix = file.name + ': ';
      errors.push({ file: file.name, message: error.message.startsWith(prefix) ? error.message.slice(prefix.length) : error.message });
    }
  }
  if (errors.length) throw new BatchInputError(errors, files.length);
  return records;
}
function convertRecords(records, source, target, settings) {
  validateSettings(settings, source, target);
  if (settings.overrides && Object.keys(settings.overrides).some(name => !records.some(r => r.name === name))) fail('Role overrides reference a file outside this ZIP.');
  const files = records.map(record => {
    if (target === 'lotus') return { name: record.name.replace(/\.(txt|yaml|yml)$/i,'') + '.yaml', text: lotusFromTag(record.tag) };
    if (target === 'tone') {
      const rule = source === 'lotus' ? {level:0,say:false,end:false,execute:false,gm:false} : settings.forward[record.role];
      const values = [record.tag, '', rule.level, rule.say ? 'y' : 'n', rule.end ? 'y' : 'n', rule.execute ? 'y' : 'n', rule.gm ? 'y' : 'n'];
      return { name: record.name.replace(/\.(yaml|yml)$/i,'.txt'), text: FIELDS.map((key, i) => `${key}:${values[i] === '' ? '' : ' ' + values[i]}`).join('\r\n') + '\r\n' };
    }
    const role = source === 'lotus' ? 'None' : (settings.overrides?.[record.name] ?? settings.reverse[record.level]);
    return { name: record.name.replace(/\.(yaml|yml)$/i,'.txt'), text: JSON.stringify({ Vip: role !== 'None', Moderator: ['Mod', 'Admin'].includes(role), Admin: role === 'Admin', Tag: record.tag }, null, 2) + '\r\n' };
  });
  return zip(files);
}
function zip(files) {
  const chunks = [], central = [];
  let offset = 0, centralSize = 0;
  for (const file of files) {
    const name = enc.encode(file.name), data = enc.encode(file.text), crc = crc32(data);
    const local = new Uint8Array(30 + name.length), lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x800, true);
    lv.setUint16(12, 33, true); lv.setUint32(14, crc, true); lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true); lv.setUint16(26, name.length, true); local.set(name, 30);
    const cd = new Uint8Array(46 + name.length), cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x800, true);
    cv.setUint16(14, 33, true); cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true); cv.setUint16(28, name.length, true); cv.setUint32(42, offset, true); cd.set(name, 46);
    chunks.push(local, data); central.push(cd); offset += local.length + data.length; centralSize += cd.length;
  }
  const end = new Uint8Array(22), ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true); ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);
  const result = new Uint8Array(offset + centralSize + 22);
  let cursor = 0;
  for (const chunk of [...chunks, ...central, end]) { result.set(chunk, cursor); cursor += chunk.length; }
  return result;
}

  const $ = id => document.getElementById('bulk-' + id);
  const roles = ['None', 'VIP', 'Mod', 'Admin'];
  const labels = { None: 'No role', VIP: 'VIP', Mod: 'Moderator', Admin: 'Admin' };
  const defaults = { None: [0, false, false, false, false], VIP: [1, true, false, false, false], Mod: [5, true, false, false, false], Admin: [5, true, true, true, false] };
  const reverseDefaults = ['None', 'VIP', 'VIP', 'Mod', 'Mod', 'Mod'];
  let records = [], overrides = {}, busy = false, downloadUrl = null;
  const ERROR_PAGE_SIZE = 10;
  let fileErrors = [], errorPage = 0;
  const setStatus = (message, kind = '') => { $('status').textContent = message; $('status').dataset.kind = kind; };
  function clearErrors() {
    fileErrors = []; errorPage = 0;
    $('errors').hidden = true; $('error-list').replaceChildren();
    $('errors-summary').textContent = ''; $('error-page').textContent = ''; $('error-nav').hidden = true;
  }
  function renderErrors() {
    const pages = Math.ceil(fileErrors.length / ERROR_PAGE_SIZE);
    errorPage = Math.max(0, Math.min(errorPage, pages - 1));
    const first = errorPage * ERROR_PAGE_SIZE;
    $('error-list').replaceChildren(); $('error-list').start = first + 1;
    for (const error of fileErrors.slice(first, first + ERROR_PAGE_SIZE)) {
      const item = document.createElement('li'), name = document.createElement('strong');
      name.textContent = error.file;
      item.append(name, document.createTextNode(': ' + error.message));
      $('error-list').append(item);
    }
    $('errors-summary').textContent = `Showing errors ${first + 1}–${Math.min(first + ERROR_PAGE_SIZE, fileErrors.length)} of ${fileErrors.length}.`;
    $('error-page').textContent = `Page ${errorPage + 1} of ${pages}`;
    $('errors-prev').disabled = errorPage === 0;
    $('errors-next').disabled = errorPage === pages - 1;
    $('error-nav').hidden = pages <= 1;
    $('errors').hidden = false;
  }
  function showError(error, fallback) {
    clearErrors();
    setStatus(error.message || fallback, 'error');
    if (error instanceof BatchInputError) { fileErrors = error.errors; renderErrors(); }
  }
  $('errors-prev').addEventListener('click', () => { if (errorPage > 0) { errorPage--; renderErrors(); } });
  $('errors-next').addEventListener('click', () => { if ((errorPage + 1) * ERROR_PAGE_SIZE < fileErrors.length) { errorPage++; renderErrors(); } });
  function roleSelect(value, onChange, label) {
    const select = document.createElement('select');
    select.setAttribute('aria-label', label);
    for (const role of roles) { const option = document.createElement('option'); option.value = role; option.textContent = labels[role]; select.append(option); }
    select.value = value;
    select.addEventListener('change', () => onChange(select.value));
    return select;
  }
  function cell(row, text) { const td = row.insertCell(); if (text !== undefined) td.textContent = text; return td; }
  for (const role of roles) {
    const row = $('forward-rows').insertRow();
    cell(row, labels[role]);
    const level = document.createElement('input');
    level.type = 'number'; level.min = 0; level.max = 5; level.step = 1; level.required = true; level.value = defaults[role][0]; level.id = 'bulk-level-' + role;
    level.setAttribute('aria-label', labels[role] + ' permission level'); cell(row).append(level);
    ['say', 'end', 'execute', 'gm'].forEach((key, i) => {
      const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.checked = defaults[role][i + 1]; checkbox.id = 'bulk-' + key + '-' + role;
      checkbox.setAttribute('aria-label', labels[role] + ' ' + key + ' access'); cell(row).append(checkbox);
    });
  }
  for (let level = 0; level < 6; level++) {
    const row = $('reverse-rows').insertRow(); cell(row, 'Permission ' + level);
    const select = roleSelect(reverseDefaults[level], () => { if (records.length) renderPreview(); }, 'EHR role for permission ' + level);
    select.id = 'bulk-reverse-' + level; cell(row).append(select);
  }
  function settings() {
    const forward = {};
    for (const role of roles) forward[role] = { level: Number($('level-' + role).value), ...Object.fromEntries(['say', 'end', 'execute', 'gm'].map(key => [key, $(key + '-' + role).checked])) };
    return { forward, reverse: Array.from({ length: 6 }, (_, i) => $('reverse-' + i).value), overrides };
  }
  function targetRole(record) { return overrides[record.name] ?? $('reverse-' + record.level).value; }
  function destinationChanged() {
    const from=$('source').value, to=$('target').value;
    $('lotus-note').hidden=from!=='lotus'&&to!=='lotus';
    $('permission-guide').hidden=to!=='tone' || from==='lotus';
    $('forward').hidden = to !== 'tone' || from==='lotus';
    $('reverse').hidden = to !== 'ehr' || from==='lotus';
    $('forward').querySelectorAll('input').forEach(input => { input.disabled = to !== 'tone' || from==='lotus'; });
    $('reverse').querySelectorAll('select').forEach(select => { select.disabled = to !== 'ehr' || from==='lotus'; });
  }
  function clearPreview() {
    clearErrors();
    records = []; overrides = {}; $('preview').hidden = true; $('preview-rows').replaceChildren(); $('convert').disabled = true;
    if (downloadUrl) { URL.revokeObjectURL(downloadUrl); downloadUrl = null; }
    $('download').hidden = true;
  }
  function chooseDirection(changed) {
    const other = changed === 'source' ? 'target' : 'source';
    if ($(changed).value === $(other).value) $(other).value = $(changed).value === 'ehr' ? 'tone' : 'ehr';
    clearPreview(); destinationChanged(); setStatus('');
  }
  $('source').addEventListener('change', () => chooseDirection('source'));
  $('target').addEventListener('change', () => chooseDirection('target'));
  $('file').addEventListener('change', () => { clearPreview(); setStatus(''); });
  $('toggle').addEventListener('click', () => {
    const open = $('panel').hidden;
    $('panel').hidden = !open; $('toggle').setAttribute('aria-expanded', String(open));
    if (open) $('title').focus();
  });
  $('close').addEventListener('click', () => { $('panel').hidden = true; $('toggle').setAttribute('aria-expanded', 'false'); $('toggle').focus(); });
  function setBusy(value) {
    busy = value; $('form').setAttribute('aria-busy', String(value));
    $('fields').disabled = value;
    $('inspect').disabled = value;
    $('convert').disabled = value || !records.length;
  }
  async function readSelectedZip() {
    const file = $('file').files[0];
    if (!file || !file.name.toLowerCase().endsWith('.zip')) throw new Error('Choose a .zip file first.');
    if (file.size > LIMITS.upload) throw new Error('Choose a ZIP no larger than 5 MB.');
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return file.arrayBuffer();
  }
  function renderPreview() {
    const config = settings();
    $('preview-rows').replaceChildren(); $('summary').replaceChildren();
    const counts = Object.fromEntries(roles.map(role => [role, 0]));
    records.forEach(record => {const role=($('target').value==='lotus'||$('source').value==='lotus')?'None':$('target').value==='tone'?record.role:targetRole(record);counts[role]++;});
    for (const [label, count] of [['Tags', records.length], ...roles.map(role => [labels[role], counts[role]])]) {
      const pill = document.createElement('span'); pill.className = 'bulk-pill'; pill.textContent = `${label}: ${count}`; $('summary').append(pill);
    }
    const reverse = $('target').value === 'ehr' && $('source').value !== 'lotus';
    $('role-heading').textContent = reverse ? 'EHR role' : 'Source role';
    for (const record of records) {
      const row = $('preview-rows').insertRow(); cell(row, record.name);
      const roleCell = cell(row);
      if (reverse) roleCell.append(roleSelect(targetRole(record), value => { overrides[record.name] = value; renderPreview(); }, 'EHR role for ' + record.name));
      else roleCell.textContent = $('target').value==='lotus'||$('source').value==='lotus'?'Cosmetic':labels[record.role];
      cell(row, $('target').value==='lotus'||$('source').value==='lotus' ? '—' : reverse ? String(record.level) : String(config.forward[record.role].level));
      const details = document.createElement('details'), summary = document.createElement('summary'), pre = document.createElement('pre');
      summary.textContent = 'View tag markup'; pre.textContent = record.tag; details.append(summary, pre); cell(row).append(details);
    }
    const warnings = [...new Set(records.flatMap(record => record.warnings))];
    $('warnings').hidden = !warnings.length; $('warnings').textContent = warnings.join(' ');
    $('preview').hidden = false; $('convert').disabled = busy;
  }
  $('forward').addEventListener('input', () => { if (records.length) renderPreview(); });
  $('form').addEventListener('submit', async event => {
    event.preventDefault(); if (busy) return;
    clearPreview(); setBusy(true); setStatus('Checking your ZIP and reading tags…');
    try {
      const source = $('source').value, target = $('target').value;
      validateSettings(settings(), source, target);
      records = await inspectArchive(await readSelectedZip(), source); renderPreview(); setStatus(`${records.length} tags checked. Review the permissions, then convert.`, 'success');
    } catch (error) { showError(error, 'Could not read this ZIP.'); }
    finally { setBusy(false); }
  });
  $('convert').addEventListener('click', async () => {
    if (busy || !records.length || !$('form').reportValidity()) return;
    clearErrors(); setBusy(true); setStatus('Converting your tags…'); $('download').hidden = true;
    try {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const archive = convertRecords(records, $('source').value, $('target').value, settings());
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      downloadUrl = URL.createObjectURL(new Blob([archive], { type: 'application/zip' }));
      $('download').href = downloadUrl; $('download').download = $('target').value === 'tone' ? 'TOHE-Tags.zip' : $('target').value === 'lotus' ? 'Lotus-Tags.zip' : 'EHR-Tags.zip'; $('download').hidden = false; $('download').click();
      setStatus(`Converted ${records.length} tags. Your ZIP is ready; use the download link if it did not start automatically.`, 'success');
    } catch (error) { showError(error, 'Could not convert these tags.'); }
    finally { setBusy(false); }
  });
  window.addEventListener('pagehide', () => { if (downloadUrl) URL.revokeObjectURL(downloadUrl); });
  destinationChanged();
})();

    
;
(()=>{
'use strict';
(() => {
'use strict';
const input=document.getElementById('ntg-fc'), message=document.getElementById('ntg-fc-validation');
const pattern=/^[a-z]+#[0-9]{4}$/;
const OPTIONAL_HELP='Optional. Lowercase letters, #, and exactly four digits. Example: steve#1234';
const VALID_HELP='Optional. Correct Friend Code, Please Proceed!';
function isRequiredContext(){return document.body.classList.contains('slt-tour-active')&&document.getElementById('wizard-progress')?.textContent==='Step 2 of 6';}
window.SLT_FRIEND_CODE=Object.freeze({pattern,validate(value,required=false){
if(value==='')return {valid:!required,empty:true,message:required?'Friend Code is required here. Example: steve#1234':''};
return pattern.test(value)?{valid:true,empty:false,message:''}:{valid:false,empty:false,message:'Friend Code must contain lowercase letters only before # and exactly four digits after it. Example: steve#1234'};
}});
function refresh(){const required=isRequiredContext();const r=window.SLT_FRIEND_CODE.validate(input.value,required);input.setCustomValidity('');input.setAttribute('aria-invalid',String(!r.valid));message.textContent=!r.valid?r.message:(r.empty?OPTIONAL_HELP:VALID_HELP);message.dataset.kind=!r.valid?'error':(r.empty?'optional':'success');return r;}
let friendPopup=null,friendPopupCleanup=null,friendPopupTimer=null,friendScrollDone=null;
function dismissFriendPopup(){if(friendPopupTimer)clearTimeout(friendPopupTimer);friendPopupTimer=null;if(friendScrollDone){document.removeEventListener('scrollend',friendScrollDone);friendScrollDone=null;}if(friendPopupCleanup){friendPopupCleanup();friendPopupCleanup=null;}if(friendPopup){friendPopup.remove();friendPopup=null;}}
function positionFriendPopup(){if(!friendPopup||!input.isConnected)return;const r=input.getBoundingClientRect(),w=friendPopup.offsetWidth,h=friendPopup.offsetHeight;const gap=10,pad=12;let left=Math.max(pad,Math.min(window.innerWidth-w-pad,r.left));let top=r.bottom+gap;if(top+h>window.innerHeight-pad&&r.top-h-gap>=pad)top=r.top-h-gap;top=Math.max(pad,Math.min(window.innerHeight-h-pad,top));friendPopup.style.left=`${left}px`;friendPopup.style.top=`${top}px`;}
window.SLT_DISMISS_FRIEND_CODE_ERROR=dismissFriendPopup;
window.SLT_SHOW_FRIEND_CODE_ERROR=function({scroll=false}={}){dismissFriendPopup();const check=window.SLT_FRIEND_CODE.validate(input.value,isRequiredContext());if(check.valid)return false;const show=()=>{if(!input.isConnected)return;const box=document.createElement('div');friendPopup=box;box.className='slt-friend-code-error-popup';box.setAttribute('role','alert');box.innerHTML='<span class="slt-friend-code-error-icon" aria-hidden="true">!</span><span class="slt-friend-code-error-text"></span><button class="slt-friend-code-error-close" type="button" aria-label="Close Friend Code error">×</button>';box.querySelector('.slt-friend-code-error-text').textContent=check.message;Object.assign(box.style,{position:'fixed',zIndex:'100020',display:'flex',alignItems:'flex-start',gap:'16px',width:'min(560px, calc(100vw - 28px))',maxWidth:'calc(100vw - 28px)',padding:'18px 48px 18px 18px',background:'#393939',border:'2px solid #858585',borderRadius:'9px',color:'#fff',font:'500 18px/1.42 system-ui,sans-serif',boxShadow:'0 8px 28px rgba(0,0,0,.48)',cursor:'pointer',boxSizing:'border-box'});const icon=box.querySelector('.slt-friend-code-error-icon');Object.assign(icon.style,{flex:'0 0 54px',width:'54px',height:'54px',display:'grid',placeItems:'center',borderRadius:'7px',background:'#f47700',color:'#fff',fontSize:'42px',fontWeight:'800',lineHeight:'1'});box.querySelector('.slt-friend-code-error-text').style.cssText='min-width:0;overflow-wrap:anywhere;font-size:clamp(16px,3.8vw,22px)';const close=box.querySelector('.slt-friend-code-error-close');Object.assign(close.style,{position:'absolute',top:'4px',right:'4px',width:'40px',height:'40px',padding:'0',display:'grid',placeItems:'center',border:'0',borderRadius:'6px',background:'transparent',color:'#fff',font:'400 30px/1 system-ui,sans-serif',cursor:'pointer',touchAction:'manipulation'});close.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();dismissFriendPopup();});box.addEventListener('click',dismissFriendPopup);document.body.append(box);positionFriendPopup();const reposition=()=>positionFriendPopup();window.addEventListener('scroll',reposition,true);window.addEventListener('resize',reposition,{passive:true});window.visualViewport?.addEventListener('resize',reposition,{passive:true});window.visualViewport?.addEventListener('scroll',reposition,{passive:true});friendPopupCleanup=()=>{window.removeEventListener('scroll',reposition,true);window.removeEventListener('resize',reposition);window.visualViewport?.removeEventListener('resize',reposition);window.visualViewport?.removeEventListener('scroll',reposition);};};
if(scroll){const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let settled=false;const done=()=>{if(settled)return;settled=true;document.removeEventListener('scrollend',done);friendScrollDone=null;if(friendPopupTimer)clearTimeout(friendPopupTimer);friendPopupTimer=null;show();};friendScrollDone=done;document.addEventListener('scrollend',done,{once:true});input.scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});friendPopupTimer=setTimeout(done,reduced?0:1000);}else show();return true;};
input.addEventListener('input',()=>{refresh();if(window.SLT_FRIEND_CODE.validate(input.value,false).valid)dismissFriendPopup();});input.addEventListener('change',refresh);window.SLT_VALIDATE_FRIEND_CODE=refresh;refresh();
})();
const overlay=document.getElementById('tag-wizard');
const shell=overlay.querySelector('.wizard-shell');
const title=document.getElementById('wizard-title'),desc=document.getElementById('wizard-description'),progress=document.getElementById('wizard-progress');
const back=document.getElementById('wizard-back'),next=document.getElementById('wizard-next'),closeBtn=document.getElementById('wizard-close'),collapseBtn=document.getElementById('wizard-collapse');
const steps=[
 {title:'Step 1 · Select your mod',text:'Choose or confirm the mod you actually use. The rest of this guide adapts to that mod and its available settings.',target:()=>document.querySelector('#slt-cat-setup .slt-seg'),allow:e=>!!e.closest('#slt-cat-setup .slt-seg') ,validate:()=>!!document.querySelector('input[name="ntg-mod"]:checked')},
 {title:'Step 2 · Friend Code',text:'Your Friend Code identifies your Among Us account. Enter the exact code in the highlighted field. The help section and both screenshots are highlighted too; scroll the page to view the instructions.',target:()=>document.getElementById('ntg-fc')?.closest('.slt-field'),secondary:()=>document.getElementById('slt-friend-code-help'),allow:e=>!!e.closest('#ntg-fc'),validate:()=>window.SLT_FRIEND_CODE.validate(document.getElementById('ntg-fc').value,true).valid},
 {title:'Step 3 · Name / Icons',text:'Customize the name and icons shown in your tag. Your existing text is preserved unless you edit it or choose Reset Name / Icons. Open the Icons section below to browse and insert symbols.',target:()=>currentMod()==='lotus'?document.getElementById('slt-cat-lotus-title'):document.getElementById('ntg-name')?.closest('.slt-field'),secondary:()=>currentMod()==='lotus'?null:document.querySelector('#slt-cat-format .icon-picker-panel:not(.advanced-picker-panel)'),allow:e=>currentMod()==='lotus'?!!e.closest('#slt-cat-lotus-title textarea, #slt-cat-lotus-title input'):!!e.closest('#ntg-name, #ntg-name-reset, #slt-cat-format .icon-picker-panel:not(.advanced-picker-panel)'),validate:()=>true},
 {title:'Step 4 · Gradient selection',text:'Choose a gradient using the actual preset controls. You can browse through the gradient collection in both directions, from left to right and right to left. There are lots of gradients, so keep browsing until you find one you like.',target:()=>document.getElementById(currentMod()==='lotus'?'slt-cat-lotus-grad':'slt-cat-gradients'),allow:e=>!!e.closest(currentMod()==='lotus'?'#slt-cat-lotus-grad':'#slt-cat-gradients'),validate:()=>true,optional:()=>currentMod()!=='lotus'?!document.getElementById('slt-cat-gradients').hidden:!document.getElementById('slt-cat-lotus-grad').hidden},
 {title:'Step 5 · Preview',text:"See how your tag looks with the selected mod, name, Friend Code, gradient, and settings. If you don't like how your tag looks, click Back and choose another gradient. You can customize your tag further after finishing the tutorial.",target:()=>document.getElementById('slt-preview-section'),allow:()=>false,validate:()=>true},
 {title:'Step 6 · Output',text:'Your generated output is ready. Click Done to finish this guide. Download is intentionally disabled during the tutorial; after clicking Done, use the normal Download button. '+outputHelp(),target:()=>document.getElementById('slt-cat-output'),allow:e=>false,validate:()=>true}
];
let index=0,previousFocus=null,currentTarget=null,currentSecondary=null,finishTimer=null,finishOverlay=null,modConfirmed=false;
const inertSnapshot=new Map();
function restoreIsolation(){for(const [el,wasInert] of inertSnapshot){if(wasInert)el.setAttribute('inert','');else el.removeAttribute('inert')}inertSnapshot.clear()}
function applyIsolation(){restoreIsolation();const roots=[currentTarget,currentSecondary].filter(Boolean);if(!roots.length)return;const walk=(node)=>{if(!(node instanceof HTMLElement)||node===overlay||node===shell)return;if(roots.includes(node))return;const keepsPath=roots.some(root=>node.contains(root));if(!keepsPath){if(!inertSnapshot.has(node))inertSnapshot.set(node,node.hasAttribute('inert'));node.setAttribute('inert','');return}for(const child of node.children)walk(child)};for(const child of document.body.children)walk(child)}
function currentMod(){return document.querySelector('input[name="ntg-mod"]:checked')?.value||'ehr'}
function outputHelp(){switch(currentMod()){case'ehr':return 'EHR: a normal player sends the generated file to the host. The host places it in EHR_DATA > UserData.';case'toho':return 'TOHO: the host places the tag in TOHO-DATA > VIP_TAGS or MOD_TAGS, as appropriate.';case'tone':return 'TONE / TOHE:E: download the generated .txt file. This project does not specify a TONE installation folder, so use the destination documented by your mod version; do not assume the EHR folder.';case'lotus':return 'Project Lotus exports YAML. Use Download Lotus YAML or Copy full configuration, then follow the Project Lotus workflow. No EHR folder path applies.';default:return 'Follow the usage instructions shown in Output.'}}
function targetFor(){let t=steps[index].target();if(index===3&&currentMod()==='lotus')t=document.getElementById('slt-cat-lotus-grad');return t}
function secondaryFor(){return typeof steps[index].secondary==='function'?steps[index].secondary():null}
function scrollTarget(t){t?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center',inline:'nearest'})}
function revealTarget(t){const started=performance.now();const reveal=()=>{if(!document.body.classList.contains('slt-tour-active')||currentTarget!==t)return;if(t.getClientRects().length&&getComputedStyle(t).display!=='none'){t.classList.add('slt-tour-target');scrollTarget(t);return}if(performance.now()-started<1600)requestAnimationFrame(reveal);else{t.classList.add('slt-tour-target');scrollTarget(t)}};reveal()}
function update(){window.SLT_DISMISS_FRIEND_CODE_ERROR?.();shell.classList.remove('is-collapsed');collapseBtn?.setAttribute('aria-expanded','true');collapseBtn?.setAttribute('aria-label','Minimize tutorial');if(collapseBtn)collapseBtn.textContent='Minimize';const st=steps[index];title.textContent=st.title;desc.textContent=(index===2&&currentMod()==='lotus')?'Project Lotus uses separate Upper Text, Name, and Lower Text fields. Edit the lines you want here; it does not use the shared Name / Icons controls.':st.text;progress.textContent=`Step ${index+1} of ${steps.length}`;window.SLT_VALIDATE_FRIEND_CODE?.();back.hidden=index===0;next.textContent=index===steps.length-1?'Done':'Continue';document.getElementById('wizard-mod-confirm').hidden=index!==0;
 if(currentTarget)currentTarget.classList.remove('slt-tour-target');if(currentSecondary)currentSecondary.classList.remove('slt-tour-target-secondary');currentTarget=targetFor();currentSecondary=secondaryFor();if(currentSecondary)currentSecondary.classList.add('slt-tour-target-secondary');applyIsolation();if(currentTarget)revealTarget(currentTarget)
}
function start(){window.SLT_DISMISS_FRIEND_CODE_ERROR?.();previousFocus=document.activeElement;shell.classList.remove('is-collapsed');collapseBtn?.setAttribute('aria-expanded','true');index=0;modConfirmed=false;document.getElementById('wizard-mod-confirm-check').checked=false;overlay.classList.add('slt-tour-ui');overlay.hidden=false;document.body.classList.add('wizard-active','slt-tour-active');update();next.focus({preventScroll:true})}
function stop(){window.SLT_DISMISS_FRIEND_CODE_ERROR?.();if(currentTarget)currentTarget.classList.remove('slt-tour-target');if(currentSecondary)currentSecondary.classList.remove('slt-tour-target-secondary');currentTarget=null;currentSecondary=null;restoreIsolation();overlay.hidden=true;overlay.classList.remove('slt-tour-ui');document.body.classList.remove('wizard-active','slt-tour-active');window.SLT_VALIDATE_FRIEND_CODE?.();previousFocus?.focus?.({preventScroll:true});}
function finish(){stop();showFinish()}
function showFinish(){if(finishOverlay)finishOverlay.remove();const box=document.createElement('div');finishOverlay=box;box.className='slt-tour-finish';box.setAttribute('role','dialog');box.setAttribute('aria-modal','false');box.innerHTML='<div><strong>You can customize your tag even more!</strong><p>Explore the website and read the available instructions.</p><p>If you\'re feeling lazy, just click Download. Everything is already set up by default!</p><small>You can dismiss this message by clicking anywhere after 3 seconds.</small></div>';Object.assign(box.style,{position:'fixed',inset:'0',zIndex:'100010',display:'grid',placeItems:'center',padding:'20px',background:'rgba(0,0,0,.72)'});const inner=box.firstElementChild;Object.assign(inner.style,{maxWidth:'520px',padding:'24px',background:'#111214',border:'1px solid rgba(213, 217, 223,.45)',borderRadius:'10px',color:'#fff',lineHeight:'1.6',boxShadow:'0 12px 48px #000'});document.body.append(box);let canDismiss=false;finishTimer=setTimeout(()=>{canDismiss=true},3000);const dismiss=()=>{if(!canDismiss)return;clearTimeout(finishTimer);box.remove();finishOverlay=null;document.removeEventListener('pointerdown',dismiss,true);};document.addEventListener('pointerdown',dismiss,true);box.addEventListener('keydown',e=>{if(e.key==='Escape'&&canDismiss)dismiss()});}
function allowedTarget(e){const target=e?.target;if(!(target instanceof Element))return false;if(target.closest('.wizard-shell'))return true;const fn=steps[index].allow;return !!(fn&&fn(target))}
document.addEventListener('keydown',e=>{if(document.body.classList.contains('slt-tour-active')&&e.key==='Escape'&&!e.target.closest('.wizard-shell'))stop();},true);
collapseBtn?.addEventListener('click',()=>{const collapsed=shell.classList.toggle('is-collapsed');collapseBtn.setAttribute('aria-expanded',String(!collapsed));collapseBtn.setAttribute('aria-label',collapsed?'Expand tutorial':'Minimize tutorial');collapseBtn.textContent=collapsed?'Expand':'Minimize';});
back.addEventListener('click',()=>{index=Math.max(0,index-1);update()});
next.addEventListener('click',()=>{if(index===0){if(!document.getElementById('wizard-mod-confirm-check').checked||!document.querySelector('input[name="ntg-mod"]:checked'))return;}if(index===1){const fc=document.getElementById('ntg-fc'),check=window.SLT_FRIEND_CODE.validate(fc.value,true);if(!check.valid){window.SLT_VALIDATE_FRIEND_CODE();window.SLT_SHOW_FRIEND_CODE_ERROR();return;}window.SLT_DISMISS_FRIEND_CODE_ERROR?.();}if(index===steps.length-1){finish();return}index++;update()});
closeBtn.addEventListener('click',stop);document.getElementById('tag-help-open').addEventListener('click',start);
document.querySelector('#slt-cat-setup .slt-seg')?.addEventListener('click',e=>{if(document.body.classList.contains('slt-tour-active')&&index===0&&e.target.closest('label'))modConfirmed=true});
document.getElementById('wizard-mod-confirm-check').addEventListener('change',e=>{modConfirmed=e.target.checked});
document.addEventListener('keydown',e=>{if(!document.body.classList.contains('slt-tour-active')||e.key!=='Tab')return;const nodes=[...shell.querySelectorAll('button,input,select,textarea,[tabindex]:not([tabindex="-1"])'),...(currentTarget?[...currentTarget.querySelectorAll('button,input,select,textarea,[tabindex]:not([tabindex="-1"])')]:[])].filter((n,i,a)=>a.indexOf(n)===i&&!n.disabled&&!n.closest('[hidden]')&&n.getClientRects().length&&(n.closest('.wizard-shell')||allowedTarget({target:n})));if(!nodes.length){e.preventDefault();return}const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&(document.activeElement===first||!nodes.includes(document.activeElement))){e.preventDefault();last.focus({preventScroll:true})}else if(!e.shiftKey&&(document.activeElement===last||!nodes.includes(document.activeElement))){e.preventDefault();first.focus({preventScroll:true})}},true);
const lotusPalettes=[['Rose Dawn',['#4B1638','#B84A78','#F4A6B7']],['Ocean Glass',['#063B5C','#168AAD','#76C7C0']],['Aurora',['#172554','#6D28D9','#22D3EE']],['Ember',['#541B1B','#C2410C','#FBBF24']],['Forest',['#123524','#287A55','#B7D98B']],['Amethyst',['#31105E','#805AD5','#E9D5FF']],['Candy',['#7C2D75','#E879B9','#FBCFE8']],['Midnight',['#111827','#374151','#9CA3AF']],['Solar',['#7C2D12','#EA580C','#FDE68A']],['Ice',['#164E63','#67E8F9','#E0F2FE']]];
const lotusGrid=document.getElementById('ntg-lotus-gradient-presets'),lotusSearch=document.getElementById('ntg-lotus-gradient-search');
function renderLotusPresets(){if(!lotusGrid)return;const q=(lotusSearch?.value||'').trim().toLowerCase();lotusGrid.replaceChildren();lotusPalettes.filter(x=>x[0].toLowerCase().includes(q)||x[1].some(c=>c.toLowerCase().includes(q))).forEach(([name,colors])=>{const b=document.createElement('button');b.type='button';b.className='preset-btn';b.textContent=name;b.title=name;b.style.background=`linear-gradient(90deg,${colors.join(',')})`;b.style.color='#fff';b.style.textShadow='0 1px 3px #000';b.addEventListener('click',()=>{const rows=[...document.querySelectorAll('#ntg-lotus-stops .gen-stop')];rows.forEach((row,i)=>{const c=row.querySelector('input[type="color"]'),h=row.querySelector('input[type="text"]');const value=colors[i]||colors[colors.length-1];if(c){c.value=value;c.dispatchEvent(new Event('input',{bubbles:true}));c.dispatchEvent(new Event('change',{bubbles:true}))}if(h){h.value=value;h.dispatchEvent(new Event('input',{bubbles:true}));h.dispatchEvent(new Event('change',{bubbles:true}))}})});lotusGrid.append(b)})}
lotusSearch?.addEventListener('input',renderLotusPresets);renderLotusPresets();
})();
