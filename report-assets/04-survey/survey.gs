/**
 * Restaurant Orders – Usability survey (report section 04)
 * Google Apps Script. Paste into a new project at https://script.google.com
 *
 * 1. Run  createSurveyForm()   – creates the Google Form + a linked response Sheet,
 *                                 and prints the links in the Execution log.
 * 2. Share the "Form link" (published URL) with respondents.
 * 3. Run  summarizeResponses() – any time; writes summary tables + charts into the
 *                                 response Sheet (tabs: "Summary", "Pain points",
 *                                 "Comments") and prints a text summary to the log.
 *
 * The survey is anonymous: no email addresses are collected.
 */

const SURVEY_TITLE = 'Restaurant ordering apps – quick survey';

// Pain-point statements (agreement scale). Keep these in this order: the
// summary uses the same list to build the "Pain points" chart.
const PAIN_POINTS = [
  'Orders sometimes get lost or forgotten between the table and the kitchen.',
  'It is hard to know how long a table has been waiting for its food.',
  'Typing table numbers or dish names by hand leads to mistakes.',
  'It is hard to tell which stage an order is at (accepted, cooking, ready).',
  'Fixing a wrong item on an order is confusing or slow.',
  'Ordering apps I have used are hard to use on a phone.',
  'When I get stuck in an ordering app, there is no help inside the app.',
];

const FEATURES = [
  'Tap-to-add menu grouped by category',
  'Visual table map showing free and busy tables',
  'Live kitchen board showing what to cook next',
  'Automatic alerts for orders that are running late',
  'Clear progress bar for each order',
  'Help and tips inside the app',
  'Manager can add or remove staff accounts',
  'Works well on a phone',
];

// ─────────────────────────────────────────────────────────────────────────
// 1. Create the form
// ─────────────────────────────────────────────────────────────────────────
function createSurveyForm() {
  const form = FormApp.create(SURVEY_TITLE);
  form
    .setDescription(
      'We are students redesigning a restaurant ordering app as part of a usability course. ' +
      'This survey takes about 3 minutes. It is anonymous: we do not collect your name or email, ' +
      'and answers are only used in our project report.'
    )
    .setCollectEmail(false)
    .setProgressBar(true)
    .setShowLinkToRespondAgain(false)
    .setConfirmationMessage('Thank you! Your answers will help us make ordering easier for restaurant staff.');

  form.addCheckboxItem()
    .setTitle('Consent')
    .setChoiceValues(['I agree that my anonymous answers may be used in a student project report.'])
    .setRequired(true);

  // ── Section A: About you ──
  form.addPageBreakItem().setTitle('About you');

  form.addMultipleChoiceItem()
    .setTitle('Which best describes you?')
    .setChoiceValues([
      'Waiter / server',
      'Restaurant or café manager / owner',
      'Kitchen staff / chef',
      'Cashier / counter staff',
      'Student or customer (not working in a restaurant)',
    ])
    .showOtherOption(true)
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('How long have you worked in food service?')
    .setChoiceValues(['Never', 'Less than 6 months', '6–12 months', '1–3 years', 'More than 3 years'])
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('Which device would you most like to use for taking or tracking orders?')
    .setChoiceValues(['Phone', 'Tablet', 'Desktop / laptop', 'Paper tickets'])
    .setRequired(true);

  // ── Section B: Pain points ──
  form.addPageBreakItem()
    .setTitle('Your experience with ordering')
    .setHelpText('How much do you agree with each statement? If you have never worked in a restaurant, answer from what you have seen as a customer.');

  PAIN_POINTS.forEach((statement) => {
    form.addScaleItem()
      .setTitle(statement)
      .setBounds(1, 5)
      .setLabels('Strongly disagree', 'Strongly agree')
      .setRequired(true);
  });

  // ── Section C: Priorities ──
  form.addPageBreakItem().setTitle('What would help');

  form.addCheckboxItem()
    .setTitle('Which features would help you the most? (choose up to 3)')
    .setChoiceValues(FEATURES)
    .setValidation(FormApp.createCheckboxValidation()
      .setHelpText('Please choose up to 3.')
      .requireSelectAtMost(3)
      .build())
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('How often do you need someone to show you how to use a new ordering system?')
    .setChoiceValues(['Never', 'Rarely', 'Sometimes', 'Often', 'Always'])
    .setRequired(true);

  form.addScaleItem()
    .setTitle('Overall, how would you rate the ordering system you use now (or used most recently)?')
    .setBounds(1, 5)
    .setLabels('Very poor', 'Excellent')
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('What is the most frustrating part of taking or tracking orders?')
    .setRequired(false);

  form.addParagraphTextItem()
    .setTitle('Anything else you would like an ordering app to do?')
    .setRequired(false);

  // Linked response spreadsheet
  const ss = SpreadsheetApp.create(SURVEY_TITLE + ' (Responses)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  PropertiesService.getScriptProperties().setProperties({ FORM_ID: form.getId(), SHEET_ID: ss.getId() });

  Logger.log('Form link (share this):  ' + form.shortenFormUrl(form.getPublishedUrl()));
  Logger.log('Edit the form:           ' + form.getEditUrl());
  Logger.log('Responses spreadsheet:   ' + ss.getUrl());
}

// ─────────────────────────────────────────────────────────────────────────
// 2. Summarise responses into tables + charts
// ─────────────────────────────────────────────────────────────────────────
function summarizeResponses() {
  const props = PropertiesService.getScriptProperties();
  const formId = props.getProperty('FORM_ID');
  const sheetId = props.getProperty('SHEET_ID');
  if (!formId || !sheetId) throw new Error('Run createSurveyForm() first.');

  const form = FormApp.openById(formId);
  const ss = SpreadsheetApp.openById(sheetId);
  const responses = form.getResponses();
  const n = responses.length;
  if (n === 0) { Logger.log('No responses yet.'); return; }

  // Collect answers per question
  const items = form.getItems().filter((it) => [
    FormApp.ItemType.MULTIPLE_CHOICE, FormApp.ItemType.CHECKBOX,
    FormApp.ItemType.SCALE, FormApp.ItemType.PARAGRAPH_TEXT,
  ].indexOf(it.getType()) !== -1 && it.getTitle() !== 'Consent');

  const answers = {}; // itemId -> array of answers
  items.forEach((it) => { answers[it.getId()] = []; });
  responses.forEach((r) => {
    r.getItemResponses().forEach((ir) => {
      const id = ir.getItem().getId();
      if (answers[id]) answers[id].push(ir.getResponse());
    });
  });

  const summary = resetSheet_(ss, 'Summary');
  const pain = resetSheet_(ss, 'Pain points');
  const comments = resetSheet_(ss, 'Comments');
  const text = [];

  summary.getRange(1, 1).setValue('Survey summary – ' + n + ' responses (' + new Date().toDateString() + ')').setFontWeight('bold').setFontSize(13);
  text.push('Responses: ' + n);
  let row = 3;

  items.forEach((it) => {
    const type = it.getType();
    const title = it.getTitle();
    const list = answers[it.getId()];

    if (type === FormApp.ItemType.PARAGRAPH_TEXT) {
      const filled = list.filter((a) => a && String(a).trim());
      const startCol = comments.getLastColumn() + (comments.getLastColumn() ? 2 : 1);
      comments.getRange(1, startCol).setValue(title).setFontWeight('bold');
      filled.forEach((a, i) => comments.getRange(i + 2, startCol).setValue(a));
      comments.setColumnWidth(startCol, 420);
      text.push('\n' + title + ' (' + filled.length + ' answers)');
      filled.slice(0, 5).forEach((a) => text.push('  – ' + a));
      return;
    }

    // Count choices / scale values
    let labels;
    let counts;
    if (type === FormApp.ItemType.SCALE) {
      const s = it.asScaleItem();
      labels = [];
      for (let v = s.getLowerBound(); v <= s.getUpperBound(); v++) labels.push(String(v));
      counts = labels.map((l) => list.filter((a) => String(a) === l).length);
    } else {
      labels = (type === FormApp.ItemType.CHECKBOX ? it.asCheckboxItem() : it.asMultipleChoiceItem())
        .getChoices().map((c) => c.getValue());
      const flat = [].concat.apply([], list.map((a) => (Array.isArray(a) ? a : [a])));
      counts = labels.map((l) => flat.filter((a) => a === l).length);
      const other = flat.filter((a) => labels.indexOf(a) === -1).length;
      if (other) { labels = labels.concat('Other'); counts = counts.concat(other); }
    }

    summary.getRange(row, 1).setValue(title).setFontWeight('bold');
    summary.getRange(row + 1, 1, 1, 3).setValues([['Answer', 'Count', '% of respondents']]).setFontWeight('bold').setBackground('#fff1e8');
    const data = labels.map((l, i) => [l, counts[i], counts[i] / n]);
    summary.getRange(row + 2, 1, data.length, 3).setValues(data);
    summary.getRange(row + 2, 3, data.length, 1).setNumberFormat('0%');

    let extra = '';
    if (type === FormApp.ItemType.SCALE) {
      const nums = list.map(Number).filter((x) => !isNaN(x));
      const mean = nums.reduce((a, b) => a + b, 0) / (nums.length || 1);
      extra = 'Average: ' + mean.toFixed(2) + ' / 5';
      summary.getRange(row, 4).setValue(extra).setFontStyle('italic');
    }

    const chart = summary.newChart()
      .setChartType(type === FormApp.ItemType.MULTIPLE_CHOICE ? Charts.ChartType.PIE : Charts.ChartType.BAR)
      .addRange(summary.getRange(row + 1, 1, data.length + 1, 2))
      .setNumHeaders(1)
      .setPosition(row, 6, 0, 0)
      .setOption('title', title)
      .setOption('legend', { position: type === FormApp.ItemType.MULTIPLE_CHOICE ? 'right' : 'none' })
      .setOption('colors', ['#c2410c', '#fb923c', '#fdba74', '#78716c', '#d6d3d1', '#1c1917'])
      .setOption('width', 560).setOption('height', 300)
      .build();
    summary.insertChart(chart);

    text.push('\n' + title + (extra ? '  [' + extra + ']' : ''));
    data.forEach((d) => text.push('  ' + d[0] + ': ' + d[1] + ' (' + Math.round(d[2] * 100) + '%)'));
    row += Math.max(data.length + 4, 17);
  });
  summary.setColumnWidth(1, 330);

  // Pain-point overview: % who agree (4 or 5) and average for each statement
  const pRows = [['Statement', 'Average (1–5)', '% agree (4–5)', 'Responses']];
  items.filter((it) => PAIN_POINTS.indexOf(it.getTitle()) !== -1).forEach((it) => {
    const nums = answers[it.getId()].map(Number).filter((x) => !isNaN(x));
    const mean = nums.reduce((a, b) => a + b, 0) / (nums.length || 1);
    const agree = nums.filter((x) => x >= 4).length / (nums.length || 1);
    pRows.push([it.getTitle(), Math.round(mean * 100) / 100, agree, nums.length]);
  });
  pain.getRange(1, 1, pRows.length, 4).setValues(pRows);
  pain.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#fff1e8');
  pain.getRange(2, 3, pRows.length - 1, 1).setNumberFormat('0%');
  pain.setColumnWidth(1, 520);
  pain.insertChart(pain.newChart()
    .setChartType(Charts.ChartType.BAR)
    .addRange(pain.getRange(1, 1, pRows.length, 1))
    .addRange(pain.getRange(1, 3, pRows.length, 1))
    .setNumHeaders(1)
    .setPosition(pRows.length + 3, 1, 0, 0)
    .setOption('title', 'Share of respondents who agree with each pain point')
    .setOption('legend', { position: 'none' })
    .setOption('hAxis', { format: 'percent', minValue: 0, maxValue: 1 })
    .setOption('colors', ['#c2410c'])
    .setOption('width', 900).setOption('height', 380)
    .build());

  text.push('\nPain points (% agree):');
  pRows.slice(1).forEach((p) => text.push('  ' + Math.round(p[2] * 100) + '%  avg ' + p[1] + '  ' + p[0]));

  Logger.log(text.join('\n'));
  Logger.log('\nOpen the spreadsheet to see tables and charts: ' + ss.getUrl());
}

function resetSheet_(ss, name) {
  let sh = ss.getSheetByName(name);
  if (sh) {
    sh.getCharts().forEach((c) => sh.removeChart(c));
    sh.clear();
  } else {
    sh = ss.insertSheet(name);
  }
  return sh;
}
