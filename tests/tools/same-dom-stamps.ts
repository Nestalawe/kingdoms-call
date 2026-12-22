// What tests/tools/same-dom.ts reads as the same on two sites: the texts a build or the clock writes, whatever
// changed. Its own file so a unit test checks it
// (tests/unit/the-screen-comparison-reads-a-builds-stamps-and-the-clocks-time-as-the-same.test.ts);
// plain Node runs it as it is.
//
// - A build stamp (v2026.10.16-1200, with or without the v), and the footers' build lines that replaced them (P1-06c:
//   "· build 3f2a9c1 · 22 Oct 2026, 10:15", "· build unknown").
// - The GM page's build in its Hall of Fame and telemetry records ("GM 3f2a9c1 lb3", "GM unknown tel2":
//   ui/gm/hall-of-fame.ts) and on its Hall of Fame tab ("built by 3f2a9c1 lb3"): the commit, before a record's version.
const RECORDS_BUILD = /\b(?:[0-9a-f]{7}|unknown)(?= (?:lb|tel)\d)/g;
// - The clock time the GM watcher's paused game retries at (ui/gm/auto-turn.ts: "retrying Sat, Nov 7, 01:42 PM"):
//   the two sites render a moment apart, so a minute can turn between them.
const RETRY_TIME = /(paused after a failed run, retrying ).+/g;
const STAMP = /v?\d{4}\.\d{2}\.\d{2}-\d{4}/g;
// A footer's build line (tools/building-the-site/build.ts) reads as the stamp it replaced: "GM Portal · build 3f2a9c1
// · …" as "GM Portal v<stamp>".
const BUILD_LINE = / · build (?:[0-9a-f]{7}(?: · \d{1,2} [A-Z][a-z]{2} \d{4}, \d{2}:\d{2})?|unknown|dev)/g;

/** A text with what a build or the clock writes in it replaced by the same words on every site. */
export const unstamped = (text: string): string =>
  text
    .replace(BUILD_LINE, ' v<stamp>')
    .replace(STAMP, 'v<stamp>')
    .replace(RECORDS_BUILD, '<build>')
    .replace(RETRY_TIME, '$1<time>');
