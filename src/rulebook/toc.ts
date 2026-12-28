import { theElementWithTheId } from '../ui/shared/the-pages-element-with-the-id.ts';

/** The contents list folds behind its button on a phone; the index of key terms folds on any screen too narrow for
 *  three columns (rulebook.css has the same widths). */
foldBehindItsButton('toc', 'tocToggle', '(max-width:860px)');
foldBehindItsButton('index', 'indexToggle', '(max-width:1180px)');
markTheChapterBeingRead();

function foldBehindItsButton(listId: string, buttonId: string, whenFolded: string): void {
  const list = theElementWithTheId(listId, HTMLElement),
    btn = document.getElementById(buttonId);
  if (btn) {
    btn.addEventListener('click', function () {
      const open = list.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  // Where it folds, collapse the list after tapping a link.
  list.addEventListener('click', function (e) {
    if (theTagOfWhatWasClicked(e) === 'A' && window.matchMedia(whenFolded).matches) {
      list.classList.remove('open');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }
  });
}

/** The contents list highlights the chapter at the top of the screen as the reader scrolls. */
function markTheChapterBeingRead(): void {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('#toc a')];
  const chapters = [...document.querySelectorAll('main > section')];
  const mark = (): void => {
    // at the very end of the page the last chapter is the one read, though a short one never reaches the top
    const atTheEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
    const here = atTheEnd
      ? chapters.at(-1)
      : (chapters.findLast((c) => c.getBoundingClientRect().top <= 120) ?? chapters[0]);
    for (const a of links) {
      const isHere = here !== undefined && a.hash === `#${here.id}`;
      a.classList.toggle('here', isHere);
      if (isHere) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
  };
  window.addEventListener('scroll', mark, { passive: true });
  mark();
}

/** The tag of the element a click landed on (`e.target.tagName`): a click is always on an element; any other target has
 *  no tag, and none throws the TypeError reading its tag threw. */
function theTagOfWhatWasClicked(e: Event): unknown {
  const target = e.target;
  if (target === null) throw new TypeError("a click's target is null");
  return target instanceof Element ? target.tagName : undefined;
}
