# Daily email redesign

Approved 2026-12-26: the "Quiet" direction, with syntax highlighting for solutions.

## Why

The daily email is the product most subscribers see. It should look professional, match the Crossword
brand and read well in every mail app, on a phone and on a desktop.

## What changes

- **Layout:** white page, logo and name, one `h1`, a line with the difficulty, one "Solve on LeetCode"
  button, the statement, then a footer that says why the email arrived and how to unsubscribe.
- **Solution email:** the solution comes first under "How to solve ...", then the button, then the problem.
- **Code:** solution code sits on a dark block with its syntax coloured. The colours are inline, because
  mail apps drop stylesheets. A language we do not know is shown plain.
- **Problem text:** paragraphs that are only spacing are removed, "Example 1:" and "Constraints:" become
  headings, and examples sit in a box.
- **Removed:** the link to `dailycodingproblem.dev`, which does not resolve, and "snooze", which no
  service offers.
- **Mail app's own unsubscribe button:** the template marks its unsubscribe link `rel="unsubscribe"`. The
  mail-service copies that address into the `List-Unsubscribe` headers, so the two cannot differ.

Not built: a plain-text part. Resend makes one from the HTML when none is sent.

## Approaches

- **Quiet** (chosen): small logo and one button. Least brand colour, most professional.
- **Crossword masthead:** most recognisable, but louder every day, and long titles do not fit its squares.
- **Plain letter:** simplest, but the link is easy to miss.

For the unsubscribe headers, sending the address from the api-service was the alternative. It needs a
new public-address setting there that must match the one this service already has.

## Constraints

- Styles are inline, sizes in pixels, layout in tables. One media query narrows the side space and
  widens the button on phones; without it the email still reads.
- The image is a PNG at a public address, and the email reads the same when images are blocked.
- Text contrast is at least 4.5:1, code included. The HTML stays below 102 KB, where Gmail cuts it.

## Steps

1. `emails/content.js`: style and highlight the problem and solution HTML.
2. Templates and route: the new layout, using `difficulty`, `questionId` and `topics` from the request.
3. mail-service: unsubscribe headers, and no stored solution in a problem-only email.
4. Render checks: desktop, phone, dark mode, text version, size.
5. README, banners and the website's saved sample.
