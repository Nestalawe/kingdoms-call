# The owner's how-to: a computer ready once, then `/making-a-change` every time

For the owner, on a Windows computer, in the Claude desktop app's **Code** tab. Claude runs every command; you read,
answer and decide. The rules Claude follows are in [CLAUDE.md](../../CLAUDE.md); this page only shows you the way in.

## Once: get the computer ready

1. Install the Claude desktop app and sign in.
2. Open the **Code** tab in your user folder (any folder outside OneDrive), and paste:

   > Get this computer ready for Kingdoms Call: work through the checklist under "Once" in
   > https://github.com/Nestalawe/kingdoms-call/blob/main/docs/ways-of-working/the-owners-how-to-getting-a-computer-ready-once-then-making-a-change-every-time.md
   > with me, one item at a time, and check each one.

3. Claude works down the checklist below with you. Some installers ask you to click **Yes** or **Next**; the defaults
   are right.

Later, in the clone, type `/getting-a-computer-ready-for-kingdoms-call` to check everything again: after a big Windows
update, or when Claude says the Node version is wrong (the version is pinned, and moves now and then).

### The checklist

| # | What | How to get it | The check: what you should see |
|---|---|---|---|
| 1 | **Git for Windows** (the Code tab needs it too) | The installer from <https://git-scm.com/downloads/win>, default options | `git --version` prints a version |
| 2 | **Your name and e-mail on your commits** | `git config --global user.name` and `user.email`. The repository is public, so use GitHub's private no-reply address (GitHub, Settings, Emails, "Keep my email addresses private") | `git config --global user.email` prints the no-reply address |
| 3 | **GitHub's command-line tool**, signed in | `winget install --id GitHub.cli`, then `gh auth login` (GitHub.com, HTTPS, sign in with the browser) and `gh auth setup-git` | `gh auth status` says you are signed in to your account |
| 4 | **Node, exactly the version in [`.nvmrc`](../../.nvmrc)** | The Windows installer (`.msi`, x64) from `https://nodejs.org/dist/v<that version>/`. No other way: the tools refuse any other version | `node --version` prints `v` and the version in `.nvmrc` |
| 5 | **The clone**, outside OneDrive (it syncs the many small files of the tools and breaks their install) | `gh repo clone Nestalawe/kingdoms-call` in your user folder | The folder `kingdoms-call` holds `CLAUDE.md` |
| 5a | **Virus scanning kept off the clone and the temp folder** (the tests write many small files there; with scanning on, `npm test` on Windows ran out of time on tests) | You do this: Windows Security, Virus & threat protection, "Virus & threat protection settings": **Manage settings**, Exclusions: **Add or remove exclusions**, **Yes**. Then **Add an exclusion**, **Folder**: the clone, and again for `%TEMP%` (type it in the address bar). The cost: files written there aren't scanned as they arrive | Both folders are listed under Exclusions |
| 6 | **The tools** | In the clone, the "Once" commands of [CLAUDE.md's Commands](../../CLAUDE.md#commands) | Both finish without an error |
| 7 | **The checks** | In the clone: `npm test`, `npx playwright test`, `npm run check` | All green |
| 8 | **The automatic checks** (hooks) | Open the clone in the Code tab and ask Claude to make a small change to a doc and undo it | Its after-edit check runs, and the turn ends with no hook error |
| 9 | **`gh stack`**, GitHub's extension of its command-line tool for stacked pull requests (to merge a stack) | `gh extension install github/gh-stack` | `gh extension list` lists `github/gh-stack` |

Docker and the database's command-line tool aren't needed: a database change waits for the other maintainer
([below](#what-waits-for-the-other-maintainer-before-you-merge)).

**If a check fails on your computer** (most likely in 7 or 8, the first time on Windows), don't change a test or a
setting to make it pass. Claude writes down what failed and how, and you pass it to the other maintainer.

## Every time: open the clone, type `/making-a-change`

1. In the desktop app, open the **Code** tab on the `kingdoms-call` folder.
2. Type **`/making-a-change`** on its own: Claude asks what you want, with the backlog's next item first. Or type it
   followed by what you want, in your own words.
3. Claude names the kind of work and writes a plan. Then it stops for you
   ([the six kinds and their stops](../architecture/making-a-change-the-six-kinds-and-the-plans-format.md#the-stops)).

## One example a kind

| You type | Claude does | It stops for you | You do |
|---|---|---|---|
| `/making-a-change` Batch: the spell *X* costs one less mana; the units *Y* and *Z* get one more defence | Finds every place each rule is written (engine, portal, both rulebooks), and plans one commit an item | At the plan, then at the pull request | Answer its questions, say "go"; later read the pull request and merge |
| `/making-a-change` A player says their beaten fleet still fought on land (paste the player's report into the chat) | Retells it with made-up names (the report stays in the session, never in a file), checks the rulings: a defect, or deliberate? | At the plan | Confirm it's a defect, say "go" |
| `/making-a-change` the waiting questions | Shows each [waiting question](../questions-for-the-maintainers.md) with its options, their impact and a recommendation | At each question | Answer: your answer becomes a [ruling](../rulings/README.md#adding-a-ruling), and building it a row of the backlog |
| `/making-a-change` what's next? | Takes the first row of [the backlog](../backlog/README.md#the-top-in-order) not yet started, and scopes it | At the plan | Say "go", or pick another row |
| `/making-a-change` explore: heroes who retire after ten turns | Builds it on a branch never merged, measures it in seeded games, writes up the options | At the plan, then at the write-up | Pick an option: it is then built as a change |

## At each stop

1. **The plan.** Read it, answer its numbered questions (each has options, their impact and a recommendation), and
   say "go". Nothing is built before.
2. **The pull request, open as a draft.** Read its top half and its "For playtesters" section. If it says "Staging:
   needed", follow its numbered list on [staging](../staging.md#trying-a-pull-request). If its first lines (after a
   Stacked-on line, if there is one) say the other maintainer must look, wait for them
   ([below](#what-waits-for-the-other-maintainer-before-you-merge)). Then mark it ready and merge it: **Merge** on
   GitHub, or a stack from its top with `gh stack` ([who merges](who-does-what-the-roles-the-review-by-kind-and-the-owners-keys.md#who-merges)).
3. **After the merge.** Ask Claude to check the deploy: the `deploy` job, then the live version
   ([the standing reminders](README.md#the-standing-reminders)). If the merge brings a database change, approve it
   promptly. Then pass the playtester notes on to the players.

## What waits for the other maintainer before you merge

Some pull requests are talked through with the other maintainer first: they are listed in
[dangerous paths](../../CLAUDE.md#dangerous-paths-talk-it-through-with-a-maintainer), and what each maintainer reads in
[the review, by kind](who-does-what-the-roles-the-review-by-kind-and-the-owners-keys.md#the-review-by-kind-of-pull-request).
The pull request's first lines say so, after a Stacked-on line if there is one. If Claude finds a security weakness
([what counts as one, and what is a game-play defect instead](private-data-what-is-private-and-how-each-kind-is-handled.md#how-each-kind-is-handled),
item 7), it tells you in the session only: record it as a private security advisory on the repository (its **Security** tab),
seen by you and the collaborators you add to that advisory, never in an issue or a pull request ([private data](private-data-what-is-private-and-how-each-kind-is-handled.md#how-each-kind-is-handled), item 7).
