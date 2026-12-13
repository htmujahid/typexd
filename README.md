# typexd

A realistic typewriter in your browser. Every key swings a type bar through the
ribbon, the bell rings near the margin, and nothing can be deleted.

![The typewriter with a short letter on its paper. One word is crossed out, one is bold, and one sentence is red.](docs/screenshot.png)

## Run it

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000 and start typing.

## Try it

1. Type `so a mistkae`.
2. Press Backspace 7 times. It only steps back.
3. Type `xxxxxxx` to cross the word out, then carry on.

Ctrl+C copies the page without the crossed-out letters. Nothing is saved, so copy
what you want to keep.

## Controls

| To do this              | Use                                          |
| ----------------------- | -------------------------------------------- |
| Start a new line        | Enter, or the return lever                   |
| Make bold               | Step back and type the same letters again    |
| Type in red             | The red ribbon key                           |
| Type past the margin    | Hold Alt, or click Margin release            |
| Move the margins        | Drag the stops under the scale               |
| Set or clear a tab stop | Tab set and Tab clear                        |
| Change the line spacing | The 1, 2, 3 lever                            |
| Slide the carriage      | Drag the paper, or the left and right arrows |
| Roll the paper          | The knobs, or the up and down arrows         |
| Take the paper out      | The paper release. This clears the writing   |
| Put a new sheet in      | Roll a knob up, or press the down arrow      |
| Free jammed type bars   | Click them, or press Alt                     |

Built with [Solid](https://solidjs.com) and [ui-sdk](https://ui-sdk.dev).
