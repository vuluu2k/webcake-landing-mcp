/**
 * Marketing / dynamic element descriptors: timers, live counters, social-proof
 * toasts, spin-wheel, and surveys. `alertMessage` is an internal toast helper,
 * not a placeable element — kept for catalog/schema parity with a do-not-use note.
 */
import type { ElementDescriptor } from "../../../core/descriptor.js";
import { randomId, seedPosition, setStyle, setBox } from "../../../core/element.js";

/** live-comment's default input icon (editor factory.js). */
export const LIVE_COMMENT_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 256 256"><path d="M116,128a12,12,0,1,1,12,12A12,12,0,0,1,116,128ZM84,140a12,12,0,1,0-12-12A12,12,0,0,0,84,140Zm88,0a12,12,0,1,0-12-12A12,12,0,0,0,172,140Zm60-76V192a16,16,0,0,1-16,16H83l-32.6,28.16A16,16,0,0,1,24,224V64A16,16,0,0,1,40,48H216A16,16,0,0,1,232,64Z"></path></svg>`;

export const MARKETING: ElementDescriptor[] = [
  {
    type: "countdown", category: "marketing", container: false, defaultName: "Count Down",
    summary: "Countdown timer (minute duration, fixed end time, or daily window). specials.type MUST be one of 'minute'|'duration'|'daily' — any other value causes a runtime TypeError (timer dead).",
    useWhen: "Urgency: limited offer, flash sale. Renders a fixed FOUR-slot flex row (day·hour·minute·second); each visible segment is sized 1/4 of the width regardless of how many show, so HIDING a segment (showDay/showSecond:false) leaves an empty gap on the right (the row is left-aligned, no built-in re-centering). Keep all four (showDay+showSecond:true) so the row fills evenly, and CENTER the whole box on the canvas: left = round((canvas - width)/2).",
    keySpecials: {
      type: "REQUIRED enum 'minute'|'duration'|'daily' — countdown mode. Any other value causes a runtime TypeError (timer dead). 'minute' counts down from a fixed duration (persists start in a cookie, does not reset per reload; repeat only affects minute mode); 'duration' counts to a fixed end datetime; 'daily' resets in a daily window.",
      duration: "minutes to count down (when type='minute').",
      startTime: "ISO datetime string — start of the countdown window (used with type='duration' or 'daily').",
      endTime: "ISO datetime string — end/deadline datetime (used with type='duration').",
      dailyStart: "string 'HH:MM' — daily window open time (used with type='daily').",
      dailyEnd: "string 'HH:MM' — daily window close time (used with type='daily').",
      repeat: "boolean — restart the countdown when it reaches zero (only affects 'minute' mode).",
      customize: "string 'customize'|'nothing' (NOT a boolean) — 'customize' enables custom message display when countdown finishes.",
      customMessage: "string — message to display when countdown reaches zero (used when customize='customize').",
      showDay: "boolean — show the days segment. NO default: unset/false hides the day slot (display:none). Set true to show it.",
      showHour: "boolean — show the hours segment. NO default: unset/false hides it. Set true to show it (minutes are always shown).",
      showSecond: "boolean — show the seconds segment. NO default: unset/false hides it.",
      showText: "boolean — show unit labels (days/hours/minutes/seconds).",
      animateMode: "'none'|'timer' — 'timer' enables flip-card digit animation.",
      language: "unit-label locale — MUST be one of: vietnam | english | filipino | khmer | lao | indonesian | thai | malay | custom. NOT a code like 'vi'/'en' (that crashes the renderer). For any other language use 'custom' + customTranslation.",
      customTranslation: "object {day,hour,minute,second} of label strings — used (and required) when language='custom'. e.g. {day:'Ngày',hour:'Giờ',minute:'Phút',second:'Giây'}.",
      "config.layout": "(per-breakpoint config) '1' — stacked vertical layout.",
    },
    example: {
      id: "sale_timer", type: "countdown",
      responsive: {
        desktop: { styles: { top: 80, left: 320, width: 320, height: 64, color: "rgba(255,255,255,1)", background: "rgba(194,65,12,1)", fontSize: 18, fontWeight: "bold", borderRadius: "8px" } },
        mobile: { styles: { top: 60, left: 50, width: 320, height: 64, color: "rgba(255,255,255,1)", background: "rgba(194,65,12,1)", fontSize: 18, fontWeight: "bold", borderRadius: "8px" } },
      },
      specials: { type: "minute", duration: "30", language: "vietnam", showDay: true, showHour: true, showSecond: true, showText: true, repeat: false, customize: "nothing" },
    },
    seed: (el) => {
      seedPosition(el);
      setBox(el, 232, 52); // editor factory.js:325
      setStyle(el, "color", "rgba(255, 255, 255, 1)");
      setStyle(el, "background", "rgba(0, 0, 0, 1)");
      setStyle(el, "fontSize", 14);
      el.specials = { type: "minute", duration: "60", language: "english", showDay: true, showHour: true, showSecond: true, showText: true, repeat: false, customize: "nothing", customMessage: "", dailyStart: "", dailyEnd: "" };
    },
  },
  {
    type: "timegroup", category: "marketing", container: false, defaultName: "Time Group",
    summary: "Live current date/time display rendered as text. Supports relative labels (today/yesterday/tomorrow) or fixed datetime, with multiple format presets. specials.text is the REQUIRED static fallback (renders literally for the first second; empty = blank flash).",
    useWhen: "Show today's date, a relative date label, or a formatted timestamp on the page.",
    keySpecials: {
      text: "REQUIRED string — static fallback text rendered for the first second while the JS timer initialises. Empty string = blank flash on load.",
      currentTime: "'yesterday' | 'today' | 'nextday' | 'custom' — which date to display. customDateJump offsets from today when typeTimeGroup==1 && currentTime=='custom'.",
      formatType: "number 1–11 — selects a date/time format preset. AVOID formatType=1 — it hard-codes the America/Los_Angeles timezone.",
      language: "string — word-set for month/day names. Supported: vietnam|english|indonesian|filipino|khmer|thai|malay. Wrong key silently falls back to browser locale.",
      typeTimeGroup: "1 | 2 — 1=relative label (e.g. 'Today'), 2=fixed formatted datetime string. customTime is used ONLY when typeTimeGroup==2.",
      customTime: "string — ISO datetime string to display; used ONLY when typeTimeGroup==2.",
      customDateJump: "number — day offset from today when typeTimeGroup==1 && currentTime=='custom' (positive=future, negative=past).",
    },
    seed: (el) => {
      seedPosition(el);
      setBox(el, 240, 25);
    },
  },
  {
    type: "auto-number", category: "marketing", container: false, defaultName: "Auto Number",
    summary: "Auto-incrementing number that counts up from startNumber to endNumber. jumpNumber is REQUIRED — missing/0 means the counter never moves. timeDelay (legacy) is SECONDS; use timeDelayMs (ms) instead.",
    useWhen: "Social-proof counters (views, orders, customers). Counts up on page load.",
    keySpecials: {
      startNumber: "number — value to start counting from.",
      endNumber: "number — value to count up to.",
      jumpNumber: "REQUIRED number — increment per animation step. Missing or 0 → counter never moves.",
      timeDelayMs: "number (ms) — interval between steps (preferred key).",
      timeDelay: "number (SECONDS, legacy) — interval between steps. Use timeDelayMs instead.",
      autoNumberMode: "'sync' | undefined — 'sync' mirrors the value of another auto-number element instead of counting independently.",
      syncTarget: "string — element id to sync with when autoNumberMode='sync'.",
    },
    seed: (el) => {
      seedPosition(el);
      setBox(el, 60, 80);
    },
  },
  {
    type: "random-number", category: "marketing", container: false, defaultName: "Random Number",
    summary: "Per-visitor persisted incrementing counter (NOT a true random picker). Each page load reads a localStorage value keyed by element id, increments by random(0..jumpNumber) from startNumber, capped at endNumber. The build prints startNumber (|| 0) as the initial text; a missing endNumber/jumpNumber breaks the counter at runtime (NaN). Set all three.",
    useWhen: "Randomized social proof (e.g. 'X people viewed this'). All three numbers — startNumber, endNumber, jumpNumber — MUST be set or the counter breaks at runtime (NaN).",
    keySpecials: {
      startNumber: "REQUIRED number — initial value (first-visit floor).",
      endNumber: "REQUIRED number — maximum value (cap).",
      jumpNumber: "REQUIRED number — each load adds random(0..jumpNumber) to the stored value. Missing → NaN at runtime.",
    },
    seed: (el) => {
      seedPosition(el);
      setBox(el, 60, 80);
      // the editor factory's values: without all three the counter prints NaN
      Object.assign(el.specials, { startNumber: "0", endNumber: "0", jumpNumber: "0" });
    },
  },
  {
    type: "notify", category: "marketing", container: false, defaultName: "Notify",
    summary: "'Someone just bought…' toast notification strip. dataType 1 (Google Sheets, DEFAULT) | 2 (dataset) — there is NO dataType 0/static enum. Static data is authored by writing the dataSheet array yourself and leaving source empty. A toast appears only when its image LOADS — broken image URL = invisible notification. No data = no toasts.",
    useWhen: "Social-proof popups showing recent purchases/signups.",
    keySpecials: {
      dataType: "1 (Google Sheets, DEFAULT) | 2 (dataset). NO 0/static value.",
      source: "string — Google Sheets spreadsheet ID (when dataType=1).",
      sheetID: "string — sheet TAB NAME (default 'Sheet1', when dataType=1).",
      dataSheet: "array [{title, content, time, image}] — at publish the builder embeds rows here from the Sheets source; author this array directly for static data (leave source empty).",
      datasetId: "string — webcake dataset ID (when dataType=2).",
      dataSetData: "array — pre-fetched dataset rows.",
      delayStart: "number (ms, floor 1000) — initial delay before the FIRST notification appears.",
      delay: "number (ms, floor 4000) — gap between successive notifications.",
      duration: "number (ms, floor 3000) — how long each notification remains visible.",
      random: "boolean — shuffle display order.",
      soundMode: "'none'|'default'|'link' (NOT a boolean) — 'link' plays notifySoundLink; 'default' plays the built-in sound.",
      notifySoundLink: "string — URL to a custom notification sound file (when soundMode='link').",
      "config.notiPos": "(per-breakpoint config) 'default'|'t-l'|'t-c'|'t-r'|'b-l'|'b-c'|'b-r' — pins the toast fixed to a viewport corner. notiLeft/notiTop/notiRight/notiBottom (default 20) set the corner offset. Canvas top/left are real page offsets only with notiPos='default' (position:absolute); with notiPos UNSET the toast is position:fixed and top/left become VIEWPORT offsets — always set notiPos explicitly.",
      "config.title_font": "(per-breakpoint config) number — title font size (default 13).",
      "config.content_font": "(per-breakpoint config) number — content font size (default 12).",
      "config.time_font": "(per-breakpoint config) number — time font size (default 11).",
    },
    seed: (el) => {
      seedPosition(el);
      // editor factory.js:284: a fixed top-left toast. WITHOUT notiPos the element is position:fixed with
      // canvas top/left as viewport offsets, so the seed always pins a corner explicitly.
      setBox(el, 270, 56);
      setStyle(el, "borderColor", "rgba(209, 209, 209, 1)");
      setStyle(el, "borderWidth", "1");
      setStyle(el, "borderStyle", "solid");
      setStyle(el, "borderRadius", "50px");
      setStyle(el, "background", "rgba(255, 255, 255, 1)");
      for (const bp of ["desktop", "mobile"] as const) Object.assign(el.responsive[bp].config, { notiPos: "t-l", notiLeft: 20, notiTop: 20 });
      Object.assign(el.specials, { random: true, duration: 3000, delay: 15000, autoHeight: false });
    },
  },
  {
    type: "spin-wheel", category: "marketing", container: false, defaultName: "Spin Wheel",
    summary: "Lucky-spin wheel with configurable prize segments and coupon codes. Can open a result popup after spinning and supports dataset-driven coupon lists. popup MUST be the literal string 'default' for the built-in result popup; message is REQUIRED with it (missing → TypeError on win). Segment percents MUST sum to 100 or the winner selection throws.",
    useWhen: "Gamified lead capture / promos. Users spin to win a coupon or prize. Always supply background (wheel face image) + backgroundBtn (spin button image) + code with percents summing to 100 + message.",
    keySpecials: {
      background: "string (URL) — wheel face image (the spinning wheel graphic). Required for visible wheel.",
      backgroundBtn: "string (URL) — spin button image overlaid at the center. Required for functional button.",
      spin: "string number — number of turns per USER, persisted in localStorage (e.g. '10'). NOT a config object.",
      rotate: "NOT read from specials by the renderer — the wheel rotation is styles.rotate (per-breakpoint STYLE, default 0); the seed keeps specials.rotate only for editor parity.",
      rotateBackground: "number (degrees) — rotation offset of the background image (default 0).",
      code: "string (NOT an array) — the segments. ONE LINE PER SEGMENT, each line 'couponCode|Prize Name|percent', lines joined by \\n. Percents MUST sum to 100 or winner selection throws TypeError on click. e.g. 'SALE10|Giảm 10%|40\\nSALE50|Giảm 50%|10\\nMISS|Chúc may mắn|50'.",
      message: "REQUIRED string — result-popup message template shown after a spin (NOT segment labels). REQUIRED when popup='default'; missing → TypeError on win. Supports placeholders {{coupon_text}}, {{coupon_code}}, {{spin_turn_left}}, {{coupon_codes}}.",
      dataType: "0 (static codes, DEFAULT) | 2 (dataset-driven codes via codeDataset column).",
      datasetId: "string — webcake dataset ID for coupon codes (when dataType=2).",
      codeDataset: "COMPUTED by the renderer when dataType=2 + datasetId: it fetches the dataset and writes '_coupon_code|_coupon_text|_percent%' lines itself (event-data.js). Do NOT author it; the dataset needs those three columns.",
      popup: "string — 'default' for the built-in result popup (REQUIRED with message); or an element id of a custom popup to open.",
      popupTurnOver: "string — 'default' or element id of popup to open when the user has no turns left.",
      showCoupon: "'yes'|'no' — toggles segment-label visibility on the wheel face.",
      assignCoupon: "'singular' (default, latest code) | any other value (comma-joined list) — auto-fills + disables a form input with field_name 'coupon'.",
      fontSize: "(per-breakpoint STYLE, not special) — font size of segment labels.",
      widthText: "(per-breakpoint STYLE, not special) — text wrap width in segment labels.",
      textAlign: "(per-breakpoint STYLE, not special) 'left'|'center'|'right' — alignment of segment label text.",
      "config.btnSize": "(per-breakpoint config) number — spin button size in px (default 80).",
    },
    seed: (el) => {
      seedPosition(el);
      setBox(el, 400, 400);
      setStyle(el, "color", "rgba(255, 255, 255, 1)");
      el.specials.background = "https://cdn.webcake.co/editor/main/pickers/spin-wheel-default.png";
      el.specials.backgroundBtn = "https://cdn.webcake.co/editor/main/pickers/spin-wheel-btn-default.png";
      el.specials.spin = "10";
      el.specials.rotate = "0";
      el.specials.popup = "default";
      el.specials.popupTurnOver = "default";
      el.specials.showCoupon = "yes";
      // `code` is a newline-delimited string, ONE segment per line `couponCode|Prize Name|percent`.
      // Percents MUST sum to 100.
      el.specials.code = [
        "PRIZE1|Giải 1|20",
        "PRIZE2|Giải 2|20",
        "PRIZE3|Giải 3|20",
        "MISS|Chúc may mắn|40",
      ].join("\n");
      // `message` is the result-popup template (REQUIRED when popup='default').
      el.specials.message = "Chúc mừng! Bạn nhận được {{coupon_text}} (mã: {{coupon_code}}).";
    },
  },
  {
    type: "survey", category: "marketing", container: false, defaultName: "Survey",
    summary: "Survey / image-choice question; each option submits a field. option.title is REQUIRED unless type=='image' — missing title causes a TypeError DURING PAGE BUILD (not at runtime). type enum (set it explicitly; UNSET renders image + title like 'text-image'): 'text' (titles only, no images) | 'image' (images only, no titles) | 'text-image' (both). Empty option.image under text-image renders a stock placeholder — use type:'text' unless real images are supplied.",
    useWhen: "Quizzes, preference capture, image pickers. required works only inside a form. option.value is what connectedForm joins with ', '.",
    keySpecials: {
      type: "'text' | UNSET renders BOTH the image and the title (behaves as 'text-image' with a placeholder image) — always set it explicitly. 'text' (titles only) | 'image'(images only, no titles required) | 'text-image'(both). option.title REQUIRED unless type=='image'.",
      multiOption: "boolean — allow selecting multiple options at once.",
      limitOption: "number — max selectable options when multiOption=true (oldest is ejected past the limit).",
      defaultOption: "array of option id strings to pre-select on load.",
      required: "boolean — require at least one selection before the form submits (only works inside a form).",
      scrollAuto: "'yes' | (other) — horizontal auto-scroll strip mode.",
      field_name: "string — form field key these selections map to in the parent form's variation data.",
      connectedForm: "string — id of another form field element to receive the survey values (cross-form wiring; that field needs isConnectSurvey=true + connectedSurvey=this id). option.value is joined with ', '.",
      showInputQuantity: "boolean — render a +/- quantity stepper inside each option. Chosen quantity applies to every variation of the selected option. min/max default 1/10.",
      sprod_id: "string — product id when the survey acts as a WCart attribute selector.",
      sprod_attr: "string — product attribute name this survey selects (e.g. 'Color').",
      sprod_vals: "array of attribute value strings, one per option (indexed by option DOM order).",
      imageHeight: "number (px) — option image height.",
      imageWidth: "number (px) — option image width.",
      alignment: "'center' | 'left' | 'right' — option alignment within the wrapper.",
      selectedColor: "CSS color — text color of selected option (read from specials by CSS).",
      selectedScale: "number (percent) — scale transform of selected option.",
      selectedBackground: "CSS color — background of selected option cards.",
      selectedBorder: "CSS color — border of selected option cards.",
      hoveredColor: "CSS color — text color on hover.",
      hoveredBackground: "CSS color — background on hover.",
      hoveredScale: "number (percent) — scale transform on hover.",
      hoveredBorder: "CSS color — border color on hover.",
      customInputSize: "boolean — enable custom input size.",
      inputWidth: "number (px) — custom option width (when customInputSize=true).",
      inputHeight: "number (px) — custom option height (when customInputSize=true).",
      options: "array of option objects {id, field_name, title (REQUIRED unless type=='image'), image, value, min_quantity, max_quantity, toggleEvent, events_option:[], variations:[], attrOnly/prodId/attrName/attrVal/attrs, quantityOnly/quantityProd/quantityValue, params_value}. Missing title when type!='image' causes a TypeError during page build. See docs/element-specials-reference.md for the full option schema.",
    },
    seed: (el) => {
      seedPosition(el);
      setBox(el, 300, undefined);
      setStyle(el, "margin", 10);
      setStyle(el, "padding", 10);
      setStyle(el, "borderColor", "rgb(217, 217, 217)");
      setStyle(el, "borderStyle", "solid");
      setStyle(el, "borderWidth", 1);
      setStyle(el, "textAlign", "center");
      el.specials = {
        type: "text",
        imageHeight: 100,
        imageWidth: 100,
        multiOption: false,
        alignment: "center",
        hoveredBorder: "rgba(28,0,194,1)",
        selectedBackground: "rgba(124,255,58,1)",
        selectedBorder: "rgba(124,255,58,1)",
        options: [
          { id: randomId(), image: "", title: "Option 1", value: "value1", field_name: `sv_${el.id}_1` },
          { id: randomId(), image: "", title: "Option 2", value: "value2", field_name: `sv_${el.id}_2` },
        ],
      };
    },
  },
  {
    type: "live-comment", category: "marketing", container: false, defaultName: "Live comment",
    summary: "Livestream-style comment feed: comments scroll up inside the box (fading at the top) above a fake comment input. The SSR renders the wrapper + input (render/build index.js renderLiveComment); render_v4 live-comment.js fetches the comments and animates them. Comments come from a dataset (dataSourceType 'data_grid' + datasetId, the default) or from what visitors submit through a form on THIS page (dataSourceType 'data_form' + formId: GET /form_data/live_comment, and a new submit is appended live). Clicking the input opens popupId (put the comment form in that popup).",
    useWhen: "Social proof on a livestream / sale page: a moving wall of buyer comments. Wire data_form + a form (name + comment fields) inside a popup + popupId so visitors can post.",
    keySpecials: {
      dataSourceType: "'data_grid' (default — a dataset: datasetId) | 'data_form' (submissions of a form on this page: formId). Nothing to show without one → empty feed.",
      datasetId: "dataset id (data_grid).",
      formId: "id of a form on this page (data_form); its submits are appended live.",
      nameField: "column / field_name shown as the commenter's name.",
      textCommentField: "column / field_name shown as the comment text.",
      avatarField: "column / field_name holding an avatar URL (showAvatar:true, chat-bubble style only).",
      popupId: "id of a popup opened when the comment input is clicked.",
      commentType: "0 = colour bar (default), 1 = chat bubble (avatar + name + text).",
      showAvatar: "boolean (chat bubble only).",
      avatarSize: "px, default 28.",
      commentLayout: "'horizontal' | 'vertical' — avatar beside / above the content (chat bubble).",
      commentContentLayout: "'horizontal' | 'vertical' — name beside / above the text (chat bubble).",
      inputPlaceholder: "REQUIRED string — the input's placeholder (printed raw: missing renders 'undefined').",
      inputIconSvg: "REQUIRED string — the input's icon <svg> (printed raw).",
      commentItemBackground: "(config, per breakpoint) REQUIRED [colour] or [colour, 'hidden'] — comment pill background. The CSS build reads [1] unguarded: missing crashes the whole page.",
      commentInputBackground: "(config, per breakpoint) REQUIRED [colour] or [colour, 'hidden'] — input background. Missing crashes the whole page.",
      commentItemHeight: "(config, per breakpoint) comment min-height px; also commentItemGap, commentItemTextPadding, commentItemFontSize, commentItemBorderRadius.",
      inputHeight: "(config, per breakpoint) input height px; also inputBorderRadius, inputFontSize, inputTextPadding, inputIconSize, inputIconPadding, inputPlaceholderColor, inputIconColor.",
      color: "(styles key) comment text colour.",
    },
    seed: (el) => {
      // editor factory.js:687 — every key here is read unguarded (a missing one crashes or prints "undefined")
      seedPosition(el);
      setBox(el, 388, 200);
      for (const bp of ["desktop", "mobile"] as const)
        Object.assign(el.responsive[bp].config, {
          inputIconSize: 16, inputHeight: 35, inputBorderRadius: 9999, inputFontSize: 13, inputTextPadding: 8, inputIconPadding: 8,
          commentInputBackground: ["rgba(0, 0, 0, 0.2)"],
          commentItemHeight: 32, commentItemGap: 6, commentItemBorderRadius: 6, commentItemFontSize: 12, commentItemTextPadding: 6,
          commentItemBackground: ["rgba(242, 48, 48, 0.35)"],
        });
      Object.assign(el.specials, {
        inputIconSvg: LIVE_COMMENT_ICON, inputPlaceholder: "Comment...",
        commentType: 0, showAvatar: false, avatarSize: 28, commentLayout: "horizontal", commentContentLayout: "horizontal",
      });
    },
  },
  {
    type: "alertMessage", category: "marketing", container: false, defaultName: "alertMessage",
    summary: "INTERNAL UTILITY FUNCTION — not a placeable page element. alertMessage(type, content, duration) is a JS helper called by other renderers (form, upload, verify-code, input-datetime, etc.) to show a transient toast. It has no vm.specials and cannot be placed on a page. Do NOT generate an element node of this type.",
    useWhen: "Never — this is not a user-facing element. Do not place this type in a page or popup.",
    keySpecials: {},
    seed: (el) => {
      seedPosition(el);
      setBox(el, 200, 100);
    },
  },
];
