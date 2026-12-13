# typexd

A realistic typewriter for free writing in the browser. Every key swings a type
bar through the ribbon, the bell rings near the margin, and nothing can be
deleted.

![The typewriter with a short letter on its paper. One word is crossed out, one is bold, and one sentence is red.](docs/screenshot.png)

## Run it

You need pnpm and Node 22.18, 24.11, 26 or newer.

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000 and start typing.

## Try it

These steps type the letter in the picture:

1. Type `Dear reader,` and press Enter twice.
2. Press Tab to indent. Type `This page is a typewriter. There is no delete,`
   and press Enter.
3. Type `so a mistkae`. Press Backspace 7 times, which only steps back, and type
   `xxxxxxx` over the mistake. Type ` mistake stays on the page.` and press Enter
   twice.
4. Type `Type a word twice and it is bold`. Press Backspace 4 times and type
   `bold` again. Then type `. `
5. Click the red ribbon key, on the right of the bar above the keyboard. Type
   `This is the red ribbon.`, click the black one, and press Enter twice.
6. Type `Yours, typexd`.

Ctrl+C copies the page as plain text, without the crossed-out letters. Nothing is
saved, so copy what you want to keep before you close the page.

## Controls

| To do this                | Use                                                      |
| ------------------------- | -------------------------------------------------------- |
| Start a new line          | Enter, or the return lever                               |
| Step back                 | Backspace                                                |
| Cross out                 | Step back and type `x` over it                           |
| Make bold                 | Step back and type the same letters again                |
| Underline                 | Step back and type `_` under it                          |
| Type past the margin      | Hold Alt, or click Margin release                        |
| Move the margins          | Drag the stops under the scale                           |
| Set or clear a tab stop   | Tab set and Tab clear, at the current column             |
| Change the line spacing   | Click or drag the 1, 2, 3 lever on the left              |
| Slide the carriage        | Drag the paper, or the left and right arrow keys         |
| Roll the paper            | The platen knobs, or the up and down arrow keys          |
| Take the paper out        | The paper release, on the right. This clears the writing |
| Put a new sheet in        | Roll the paper up with a knob or the down arrow          |
| Free two jammed type bars | Click them, or press Alt                                 |
| Look at it from the side  | Drag the machine                                         |

## Develop

Built with Solid 2, ui-sdk, and plain HTML and CSS. Vite+ runs, builds, lints and
formats it.

```bash
pnpm build    # static site in dist
pnpm serve    # serves the build
pnpm check    # formatting, lint and types
pnpm lint     # lint and types
pnpm fmt      # formats the code
```

- `src/App.tsx` is the page.
- `src/machines` draws the typewriter and its parts.
- `src/typing` holds the text on the paper and the keyboard handling.
- `src/sound` makes the sounds.
