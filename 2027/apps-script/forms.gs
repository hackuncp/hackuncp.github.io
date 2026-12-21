/*
  HackUNCP forms: saves the website's mailing list sign-ups and applications into the
  Google Sheet this script belongs to.
  - "Join mailing list" sign-ups go in a tab called "Waitlist", one row per email.
  - Applications go in a tab called "Applications", one row per application, with a
    column for each question, named after the question's `name` in hackuncp.config.ts.
  - A file an applicant uploads (their resume) is saved as a PDF in a Google Drive folder
    called "HackUNCP 2027 resumes", and the application's row gets a link to it.
  - Each new waitlist sign-up sends a short email to NOTIFY_EMAIL (repeat sign-ups don't).
  - Each applicant gets a confirmation email once their application is saved.

  It runs in Google Apps Script, not on the website. Setup steps are in the README
  ("Connect the forms"). After changing this file, paste it into the Apps Script
  editor again and deploy a new version of the same deployment, so the URL stays the same.
*/

const WAITLIST_TAB = "Waitlist";
const APPLICATIONS_TAB = "Applications";
const UPLOADS_FOLDER = "HackUNCP 2027 resumes";
// Who hears about each new waitlist sign-up. Set it to "" to turn the emails off.
const NOTIFY_EMAIL = "hackuncp@gmail.com";
// Named in the confirmation email applicants get. Replies to it go to this script's Gmail account.
const EVENT = "HackUNCP 2027";
const EVENT_DATES = "March 20–21, 2027";
const SITE = "https://hackuncp.github.io/";
const MAX_COLUMNS = 60;
const MAX_ANSWER = 5000;
// The website's form has the same limit (MAX_UPLOAD_MB in components/desk/Apply.tsx).
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function doPost(e) {
  // People never see the "website" field, so anything in it came from a bot.
  if (e.parameter.website) return reply({ ok: true });
  if (e.parameter.form === "waitlist") return saveSignup(e.parameter);
  if (e.parameter.form === "application") return saveApplication(e.parameters);
  return reply({ ok: false, error: "Unknown form" });
}

function saveSignup(fields) {
  const email = cleanEmail(fields.email);
  if (!email) return reply({ ok: false, error: "Invalid email" });

  const total = withLock(() => {
    const sheet = tab(WAITLIST_TAB, ["Signed up", "Email"]);
    const saved = sheet.getRange(2, 2, Math.max(sheet.getLastRow() - 1, 1)).getValues().flat();
    if (saved.includes(email)) return 0;
    sheet.appendRow([new Date(), email]);
    return sheet.getLastRow() - 1;
  });

  if (total) notifySignup(email, total);
  return reply({ ok: true });
}

/** Emails NOTIFY_EMAIL about a new sign-up. If sending fails, the sign-up is still saved. */
function notifySignup(email, total) {
  if (!NOTIFY_EMAIL) return;
  try {
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: "New HackUNCP waitlist sign-up (" + total + " total)",
      body:
        email + " just joined the HackUNCP 2027 waitlist.\n\n" +
        "The waitlist has " + total + (total === 1 ? " person" : " people") + " on it now.\n" +
        "See everyone in the Waitlist tab: " + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
    });
  } catch (e) {
    console.error("Couldn't send the sign-up email: " + e);
  }
}

/*
  The website sends `columns`, its question names in order, so the first application
  sets up a column for each question. Questions added later get new columns on the right,
  and columns organizers add by hand (a "Decision" column, say) are left alone.
  Every application gets its own row, so someone who applies twice shows up twice.
*/
function saveApplication(fields) {
  const email = cleanEmail(first(fields.email));
  if (!email) return reply({ ok: false, error: "Invalid email" });

  const names = first(fields.columns)
    .split(",")
    .filter((name) => /^[a-z][a-z0-9_]{0,39}$/.test(name))
    .slice(0, MAX_COLUMNS);

  // An uploaded file arrives as "<question>_file". It's saved to Drive before the row is written,
  // named after the applicant's email, and the question's cell gets the link to it.
  const links = {};
  for (const name of names) {
    const upload = first(fields[name + "_file"]);
    if (!upload) continue;
    const pdf = asPdf(upload);
    if (!pdf) return reply({ ok: false, error: "Invalid file" });
    links[name] = uploadsFolder().createFile(pdf.setName(email + " " + fileName(first(fields[name])))).getUrl();
  }

  withLock(() => {
    const sheet = tab(APPLICATIONS_TAB, ["Submitted"]);
    const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
    const missing = names.filter((name) => !header.includes(name));
    if (missing.length) {
      sheet.getRange(1, header.length + 1, 1, missing.length).setValues([missing]);
      header.push(...missing);
    }

    const row = header.map((h) => (h === "Submitted" ? new Date() : ""));
    for (const name of names) {
      // Questions with several choices (dietary restrictions) arrive once per choice.
      const answer = name === "email" ? email : links[name] || (fields[name] || []).join(", ");
      row[header.indexOf(name)] = asText(answer.slice(0, MAX_ANSWER));
    }
    sheet.appendRow(row);
  });

  confirmApplication(email, first(fields.first_name));
  return reply({ ok: true });
}

/**
 * Emails the applicant that their application arrived. If sending fails, the application is still saved.
 * Anyone can type any address into the form, so the email is fixed text: only a plain first name is added.
 */
function confirmApplication(email, firstName) {
  const name = /^[\p{L}][\p{L} '\-]{0,39}$/u.test(firstName.trim()) ? firstName.trim() : "";
  try {
    MailApp.sendEmail({
      to: email,
      name: "HackUNCP",
      subject: "We received your " + EVENT + " application",
      body:
        "Hi" + (name ? " " + name : "") + ",\n\n" +
        "Thank you for applying to " + EVENT + ", UNC Pembroke's 24-hour hackathon on " + EVENT_DATES + ".\n\n" +
        "We have received your application. Our team will review it and email you about next steps. " +
        "There is nothing else you need to do for now.\n\n" +
        "If you have any questions, reply to this email.\n\n" +
        "The HackUNCP team\n" + SITE,
    });
  } catch (e) {
    console.error("Couldn't send the confirmation email: " + e);
  }
}

/** The email in lowercase, or null if it isn't one. A cell starting with = + or - would run as a formula, so those are refused too. */
function cleanEmail(value) {
  const email = String(value || "").trim().toLowerCase();
  return email.length <= 254 && /^[^\s@=+\-][^\s@]*@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

/** Keeps an answer as plain text: one starting with = + - or @ would otherwise run as a formula (a phone number like +1 910… included). */
function asText(answer) {
  return /^[=+\-@]/.test(answer) ? "'" + answer : answer;
}

function first(values) {
  return String((values || [])[0] || "");
}

/** The upload as a PDF, or null if it's too big or isn't one (every PDF starts with "%PDF"). */
function asPdf(base64) {
  if (base64.length > MAX_UPLOAD_BYTES * 1.4) return null;
  let bytes;
  try {
    bytes = Utilities.base64Decode(base64);
  } catch (e) {
    return null;
  }
  if (bytes.length > MAX_UPLOAD_BYTES) return null;
  if (String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) !== "%PDF") return null;
  return Utilities.newBlob(bytes, "application/pdf");
}

/** The applicant's own file name, cut down to letters, numbers and a few safe marks, ending in .pdf. */
function fileName(name) {
  const safe = name.replace(/\.pdf$/i, "").replace(/[^\p{L}\p{N} ._()-]/gu, "_").trim().slice(0, 80);
  return (safe || "resume") + ".pdf";
}

/** The Drive folder uploads are saved in, created the first time one arrives. Its id is remembered, so renaming or moving the folder is fine. */
function uploadsFolder() {
  const store = PropertiesService.getScriptProperties();
  const id = store.getProperty("uploadsFolder");
  if (id) {
    try {
      const folder = DriveApp.getFolderById(id);
      if (!folder.isTrashed()) return folder;
    } catch (e) {
      // The folder was deleted, so a new one is made below.
    }
  }
  const folder = DriveApp.createFolder(UPLOADS_FOLDER);
  store.setProperty("uploadsFolder", folder.getId());
  return folder;
}

/** One save at a time, so two at once can't both pass the duplicate check or write the same row. */
function withLock(save) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    return save();
  } finally {
    lock.releaseLock();
  }
}

/** A tab of the sheet, created with its header row the first time something is saved to it. */
function tab(name, header) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(name);
  if (!sheet) {
    sheet = book.insertSheet(name);
    sheet.appendRow(header);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
