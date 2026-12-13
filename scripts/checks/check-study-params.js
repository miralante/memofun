#!/usr/bin/env node
// scripts/checks/check-study-params.js — every query parameter the home writes into a study link is
// one the study screen reads.
//
// The home (app.js, studyUrl) builds the link to a deck; the study screen (tools/study/app.js) reads
// it with params.get(...). A name written on one side and not read on the other is lost without an
// error: the screen shows its default text. This check compares the two lists.
//
// Node only, no dependencies. Exit code 1 when a written parameter is not read.

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const home = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const study = fs.readFileSync(path.join(ROOT, 'tools', 'study', 'app.js'), 'utf8');

const fn = home.match(/function studyUrl\([\s\S]*?return url;/);
if (!fn) {
  console.log('studyUrl not found in app.js: nothing to compare');
  process.exitCode = 1;
} else {
  const written = new Set([
    ...[...fn[0].matchAll(/['"]&([A-Za-z]+)=/g)].map((m) => m[1]),
    ...[...fn[0].matchAll(/\?deck=/g)].map(() => 'deck')
  ]);
  const read = new Set([...study.matchAll(/params\.get\('([A-Za-z]+)'\)/g)].map((m) => m[1]));
  const lost = [...written].filter((name) => !read.has(name)).sort();

  if (lost.length) {
    console.log('The home writes these parameters into a study link, but tools/study/app.js does not read them:');
    for (const name of lost) console.log('  - ' + name);
    console.log('Read them in tools/study/app.js (params.get), or write the name it reads.');
    process.exitCode = 1;
  } else {
    console.log('OK (' + written.size + ' study-link parameters, all read by the study screen)');
  }
}
