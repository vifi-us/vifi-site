import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";

// The free trial answers up to three approved numbers and cannot transfer to a
// person, so no page may suggest that forwarding calls is all it takes to go
// live. Setup copy says: test first, then activate a plan, then forward calls.

const pages = readdirSync("dist", { recursive: true })
  .map((file) => String(file).replaceAll("\\", "/"))
  .filter((file) => file.endsWith(".html"));

function plain(html) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&#39;|&#x27;|&apos;|&rsquo;|’/g, "'")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/\s+/g, " ");
}

/** Visible text and structured data, plus attributes such as the meta description. */
function pageText(file) {
  const html = readFileSync(`dist/${file}`, "utf8")
    .replace(/<style\b[\s\S]*?<\/style>/g, " ")
    .replace(/<script\b(?![^>]*application\/ld\+json)[\s\S]*?<\/script>/g, " ");
  const attributes = [...html.matchAll(/\b(?:content|alt|aria-label)="([^"]*)"/g)].map((match) => match[1]);
  return `${plain(html)} ${plain(attributes.join(" "))}`;
}

const oldClaims = [
  /\b(?:live|ready|set up|running|answering calls)(?: \w+)? in (?:just |under |about )?(?:a few |two |five |\d+ )?minutes/i,
  /\b(?:two|five|\d+)[- ]minute set-?up/i,
  /you're (?:live|set)\b/i,
  /set-?up is (?:just )?call forwarding/i,
  /forwarding takes (?:about )?(?:\w+) minutes/i,
  /whole process takes/i,
  /set-?up took me/i,
  /just forward (?:your )?calls/i,
  /once it's forwarded/i,
];

test("the old wording is recognized", () => {
  for (const claim of [
    "Forward your calls to ViFi and you're live.",
    "Forward your calls and you're set.",
    "The whole process takes about two minutes.",
    "Most businesses are up and running in under five minutes.",
    "your agent can be answering calls in minutes",
    "Two-minute setup.",
    "Ready in Minutes",
    "Most owners are live in minutes.",
    "Set up ViFi in minutes and start getting briefed",
    "Set up in minutes.",
    "Forwarding takes two minutes.",
    "Setup is call forwarding from your existing number",
    "You keep your number and just forward calls. Setup took me a few minutes.",
    "call your own number once it's forwarded",
  ]) {
    assert.ok(oldClaims.some((pattern) => pattern.test(claim)), claim);
  }
});

test("no page says that forwarding calls is all it takes to go live", () => {
  assert.ok(pages.length > 20, "the built site is present");
  for (const file of pages) {
    const text = pageText(file);
    for (const pattern of oldClaims) {
      const found = text.match(pattern);
      assert.ok(!found, `${file} says "${found?.[0]}"`);
    }
  }
});

test("setup copy says to test, then activate a plan, then forward calls", () => {
  const order = /\btest(?:s|ing)?\b.{0,400}?\bactivat(?:e|es|ing) (?:a|your|their) (?:paid )?plan\b.{0,160}?\bforward/i;
  for (const file of [
    "index.html",
    "pricing/index.html",
    "how-it-works/index.html",
    "about/index.html",
    "features/index.html",
    "alternatives/index.html",
    "faq/index.html",
    "blog/welcome/index.html",
    "partners/index.html",
    "partners/playbook/index.html",
    "partners/resources/index.html",
    "solutions/hvac/index.html",
    "solutions/plumbing/index.html",
    "solutions/electricians/index.html",
  ]) {
    assert.ok(order.test(pageText(file)), file);
  }
});

test("setup pages state the trial limits and the text-message verification", () => {
  for (const file of [
    "index.html",
    "pricing/index.html",
    "how-it-works/index.html",
    "faq/index.html",
    "blog/welcome/index.html",
    "partners/playbook/index.html",
  ]) {
    const text = pageText(file);
    assert.match(text, /up to three (?:approved|phone numbers)/i, file);
    assert.match(text, /transfer/i, file);
    assert.match(text, /verify (?:your|a) mobile number by text/i, file);
  }
});
