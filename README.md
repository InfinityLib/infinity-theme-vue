# @infinitylib/infinity-theme-vue

Vue wrappers for the `it-*` classes of
[`@infinitylib/infinity-theme`](https://github.com/InfinityLib/infinity-theme):
props and `v-model` mapped to classes and attributes, and nothing else.
The wrappers contain no styles; the theme package provides them.

## Install

```sh
bun add @infinitylib/infinity-theme-vue @infinitylib/infinity-theme
```

The theme package is not a dependency of this one: the wrapper only emits
class names, and the application imports the stylesheet wherever it
configures its cascade (see the theme package README for the layer
contract and the brand layer).

## Usage

```ts
import { ItButton, ItField, ItInput } from '@infinitylib/infinity-theme-vue'
```

```vue
<ItField label="Email" html-for="email" hint="We never share it.">
  <ItInput id="email" v-model="email" type="email" />
</ItField>

<ItButton variant="primary" :disabled="!valid">Generate</ItButton>
```

## Components

| Component | Control | Notable props |
| --- | --- | --- |
| `ItButton` | button | `variant`, `size`, `block`, `loading`, `type` |
| `ItBadge` | badge | `variant`, `size`, `outline`, `soft`, `removable`, `disabled`, `removeLabel`; emits `remove` |
| `ItAlert` | alert | `variant`, `live` |
| `ItProgress` | progress | `value`, `max`, `variant`, `label` |
| `ItMeter` | meter | `value`, `min`, `max`, `low`, `high`, `optimum`, `label` |
| `ItKbd` | keyboard key | `size`; content through the default slot |
| `ItSteps` | ordered list of steps | `steps`, `current`, `vertical`, `labelPlacement` |
| `ItInput` | input | `type`, `size`, `variant`, `invalid`, `describedby`, `readonly`, `required`, `min`, `max`, `step`, `minlength`, `maxlength`, `pattern` |
| `ItFileInput` | file input | `label`, `accept`, `multiple`, `size`, `variant`, `invalid`, `describedby`, `File[]` `v-model`; emits `change` with `File[]` |
| `ItFileDropzone` | drag-and-drop area around a file input | `label`, `title`, `hint`, `id`, `name`, `accept`, `multiple`, `invalid`, `disabled`, `describedby`, `File[]` `v-model`; emits `change` with `File[]` |
| `ItTextarea` | textarea | `rows`, `maxlength`, `counter`, `size`, `variant`, `invalid`, `describedby` |
| `ItSelect` | select | `size`, `variant`, `invalid`, options through the slot |
| `ItOption` | option | `value`, optional `text`; default slot |
| `ItCombobox` | text input with filtered listbox | `options`, `label`, `placeholder`, `emptyText`, `size`, `variant`, `invalid`, `describedby`, `id`, `name`, string `v-model`; `option` and `empty` slots |
| `ItMultiSelect` | multi-select box with removable tags | `options`, `label`, `placeholder`, `emptyText`, `size`, `variant`, `tagVariant`, `invalid`, `describedby`, `name`, `min`, `max`, string array `v-model`; `option` and `empty` slots |
| `ItPinInput` | row of single-character PIN or OTP inputs | `label`, `length`, `id`, `name`, `invalid`, `disabled`, `size`, `variant`, `describedby`, `autocomplete`, `inputmode`, string `v-model` |
| `ItCheckbox` | checkbox in a label | `id`, `name`, `label`, `required`, `invalid`, `describedby`, `disabled`, boolean `v-model` |
| `ItSwitch` | checkbox styled as a switch in a label | `id`, `name`, `label`, `required`, `invalid`, `describedby`, `size`, `disabled`, boolean `v-model` |
| `ItRadio` | radio in a label | `name`, `value`, `label`, `required`, `invalid`, `describedby`, `disabled`, string `v-model` |
| `ItChoiceGroup` | radio group of choice labels | `label`, `name`, `columns`, `rows`, `clearable`, `required`, `invalid`, `describedby`, `disabled`, string `v-model` |
| `ItChoice` | radio in a choice label | `value`, `label`, `name`, `clearable`, `required`, `invalid`, `describedby`, `disabled`; inherits group name, model, clearable and state props |
| `ItRating` | radiogroup of stars | `label`, `max`, `name`, `disabled`, number `v-model` |
| `ItRange` | range | `id`, `name`, `min`, `max`, `step`, `disabled`, `describedby`, optional number `v-model` |
| `ItDisclosure` | details and summary | `summary`, `icon`, `iconPlacement`, boolean `v-model`; `summary` slot |
| `ItSkeleton` | decorative loading placeholder | `width`, `height`, `circle`, `animated`, `block` |
| `ItSpinner` | decorative or status loading spinner | `label`, `size`, `variant`, `shape` |
| `ItDots` | decorative or status pulsing dots | `label`, `count`, `size`, `variant`, `shape`, `direction`, `fade` |
| `ItAvatar` | image or initials avatar | `src`, `alt`, `name`, `size`, `shape`; fallback slot |
| `ItField` | label, controls, hint and error slots | `label`, `htmlFor`, `error`, `hint`, `required`, `optional`; scoped default slot and `hint` slot |

Invalid state adds the `it-*-invalid` class and `aria-invalid` on the
control. `ItField` gives the error paragraph a `role="alert"` and an id, and
the hint paragraph its own id; both are exposed to the default slot through
`describedby` and `invalid` so the control can bind them without hard-coding
ids. The default slot also exposes `controlId` and `required`.

`ItButton` keeps focus when `loading` is true: it sets `aria-busy` and
`aria-disabled` instead of the native `disabled` attribute, so the button stays
in the tab order and clicks are cancelled. The `disabled` prop still disables
the native button.

`ItInput` forwards native constraint attributes: `readonly`, `required`, `min`,
`max`, `step`, `minlength`, `maxlength` and `pattern` are omitted when unset
and passed through when provided. They follow native validation rules, so
`pattern` and `minlength` validate on blur or form submission instead of
masking typing: lowercase letters can be entered and the field turns invalid
until the value matches. Native `:user-invalid` uses the same danger border
token. A readonly input uses the page background token to read as non-editable
while keeping its text selectable.

`ItTextarea` forwards `maxlength`. With `counter`, it wraps the textarea in an
`it-textarea-field` div and shows an `it-textarea-counter` below it: the current
length alone, or `<length> / <maxlength>` when `maxlength` is set, turning to
the danger colour with `it-textarea-counter-limit` at the limit. The counter is
a polite live region linked to the textarea through `aria-describedby`,
alongside the `describedby` prop or a forwarded `aria-describedby` attribute.

`ItField` can show a Required or Optional marker beside the label with the
`required` and `optional` boolean props; when both are true the Required marker
wins. The marker is visual metadata and is hidden from assistive technology;
the hint slot sits beside the label for short metadata such as an optional
note, and the scoped default slot receives `controlId`, `describedby`,
`invalid` and `required`.

`ItFileDropzone` wraps a visually hidden native file input in a dropzone that
accepts click, keyboard focus and drag-and-drop. It forwards `accept`,
`multiple`, `disabled`, `invalid`, `name` and `describedby`, shows a title, an
optional hint and the selected file names or count, applies the dragover state
while dragging files over it and is bound to a `File[]` `v-model`. Selecting,
dropping or clearing files emits `update:modelValue` then `change`, both with
the same `File[]`; the summary reads from the model. The hint gets an id and
joins `aria-describedby`; the selected-files summary is a status region.

`ItFileInput` keeps the native file input: its browse text and selected file
name follow the browser and its language. The theme styles the field box and
draws a divider from the native picker area using the input border. Like the
dropzone it takes a `File[]` `v-model` and emits `update:modelValue` then
`change` on selection. The native picker cannot be prefilled programmatically,
so an initial model only takes effect in component state, not in the browser
picker.

`ItCheckbox`, `ItRadio` and `ItSwitch` accept a default slot in place of their
`label` prop. `ItOption` renders the default slot inside the native option when
provided, falling back to `text`. `ItDisclosure` accepts a `summary` slot inside
its label span, falling back to the `summary` prop.

`ItProgress` wraps the native `<progress>` element. When `value` is omitted the
element renders without a value attribute and shows an indeterminate bar;
`label` provides its accessible name.

`ItMeter` wraps the native `<meter>` element with `value`, `min` (default 0),
`max` (default 100), `low`, `high`, `optimum` and a required `label` mapped to
`aria-label`. The theme styles the track, radius and optimum, suboptimum and
even-less-good colours through the meter contract.

`ItCombobox` wraps a text input with `role="combobox"` and a filtered listbox.
The string `v-model` is the input value; typing filters `options` by substring,
ArrowDown and ArrowUp move the active option, Enter selects it, Escape closes
the list and restores the value from before the edit, and the active option is
exposed through `aria-activedescendant`. Reopening with a free-text value keeps
the filter on that text; reopening an exact option shows all options with that
option active. `aria-expanded` and `aria-activedescendant` follow the visible
list, so an empty list without `emptyText` reports collapsed. The `option` slot
receives `{ option, index, selected, active }` and the `empty` slot replaces
empty text. `label`, `placeholder`, `emptyText`, `invalid`, `size`, `variant`,
`describedby`, `id` and `name` follow the input family contract.

`ItMultiSelect` renders a multi-select box with removable tags and a toggle
button, bound to a string array `v-model`. Its trigger is a `role="combobox"`
button controlling a `role="listbox"` with `aria-multiselectable="true"`;
clicking an option or pressing Enter or Space toggles it while the list stays
open, and each tag has a remove button. Arrow keys, Home and End skip
`aria-disabled` options; typing printable characters runs a case-insensitive
prefix type-ahead over enabled options, repeating a character cycles matches,
and Backspace on the trigger removes the last selected value while above `min`.
Removing a tag moves focus to the next remove button or back to the trigger
when no removable tag remains. The `option` slot receives
`{ option, index, selected, disabled, active }` alongside the checkbox mark,
and the `empty` slot replaces empty text. The trigger takes its
accessible name from `label`, then `placeholder`, then a generic fallback, and
points `aria-describedby` at a visually hidden selection summary.
`min` (default 0) and optional `max` bound the number of selected values: at
`max`, unselected options are `aria-disabled` and cannot be added; at `min`,
selected options and their remove buttons are disabled and cannot be removed.
Values are truncated to integers and clamped to at least 0; non-finite `max`
means no maximum. `aria-expanded` follows the visible list. `options`, `label`,
`placeholder`, `emptyText`, `invalid`, `size`, `variant`, `describedby` and `id`
work like the combobox; when `name` is set, one hidden input per selected value
is rendered for form submission and carries `disabled` while the component is
disabled. `tagVariant` colours the selected tags with `accent` (default),
`neutral`, `success`, `warning`, `danger` or `info` through the semantic status
tokens.

`ItPinInput` renders a `role="group"` row of single-character inputs bound to
a string `v-model`. `length` defaults to 6 and is clamped to at least 1. Typing
fills the cells from the current position and moves focus forward, paste
distributes characters across cells, Backspace and Delete clear cells, and
Arrow keys, Home and End move focus. The model is a compact string without
gaps: typing or pasting into a cell beyond the current value appends from the
first free position so the cells and the model stay in sync. The first cell
carries `autocomplete` (`one-time-code` by default) while the others use `off`,
and each cell has an accessible name such as `Character 1 of 6`. When `name` is
set, one hidden input submits the full value and is disabled with the
component.

`ItKbd` wraps a native `<kbd>` element with the `it-kbd` keycap class and a
`size` of `sm`, `md` or `lg` (medium by default). Content comes from the
default slot, and normal attributes fall through to the `<kbd>`.

`ItChoiceGroup` renders a `role="radiogroup"` container with `label`, a shared
`name`, a `columns` count (1 by default, any positive integer, clamped to at
least 1), an optional `rows` count for explicit grid rows, an optional group
`disabled` flag, `clearable` (false by default) and the group states
`required`, `invalid` and `describedby`. Its string `v-model` and `name` are
provided to the `ItChoice` children.

With `clearable` false, the group selects the first enabled choice when no
value is set or the value matches no choice, and clicking the selected choice
keeps it selected. With `clearable` true, or when any child sets `clearable`,
no choice is preselected and clicking a clearable selected choice again clears
the selection, emitting `update:modelValue` with `undefined`.

An `ItChoice` can also be used standalone with its own `name`, `v-model` and
`clearable`; inside a group either the group or the child `clearable` makes it
clearable, and the child inherits the group `required` and `invalid` state. It
wraps a hidden native radio in a choice label and accepts a `label` prop or
default slot content.

`ItRange` wraps a native range input. The number `v-model` is optional: without
one the thumb sits at `min` and the progress stays at 0%, while input events
still emit numbers through `update:modelValue`. `min` defaults to 0, `max` to
100 and `step` to 1; `name`, `disabled` and `describedby` follow the native
input contract. The progress fill is driven by `--it-range-progress`.

`ItRating` renders a `role="radiogroup"` of star radios with a required
`label`, `max` (default 5, clamped to at least 1) and `disabled`. The number
`v-model` holds the selected star; stars up to the selected value use the
accent colour, and each radio carries an accessible name such as
`4 out of 5`.

`ItSwitch` is a native checkbox with `role="switch"`, bound to a boolean
`v-model`. It renders a track for its visual state while the native input stays
in the DOM for keyboard and form behaviour; `size` accepts `sm`, `md` or `lg`
and only the non-default sizes add a size class. `name`, `required`, `invalid`
and `describedby` are forwarded to the native input, as on `ItCheckbox` and
`ItRadio`.

`ItAlert` defaults to the `info` variant. With `live`, the alert carries
`role="status"` so a message announced after mount is read out.

`ItSteps` renders one item per entry of `steps` and marks the item at the
zero-based `current` index with `aria-current="step"`. Set `vertical` for a
vertical list. `labelPlacement` (`end` by default, `start`, `top` or `bottom`)
places the step label after, before, above or below its numbered marker.

`ItDisclosure` wraps a native `<details>` element with a `<summary>` and a
boolean `v-model` for its open state. The summary text comes from the `summary`
prop or the `summary` slot and the content from the default slot; keyboard
handling and the expanded state come from the native element. `icon` selects the indicator, `chevron` by
default or `plus` for a plus that becomes a cross when open. `iconPlacement`
accepts `start` (default) or `end` to move the icon before or after the summary
text.

`ItSkeleton` renders a decorative placeholder on a `<span>`, which stays valid
inside phrasing content such as headings, paragraphs and buttons where a
`<div>` would break the content model. CSS display controls block layout
through `block`. `width` and `height` accept CSS lengths or numbers treated as
pixels; `circle` uses the full radius, and `animated` set to false removes the
shimmer. The root carries `aria-hidden="true"`, so announce the loading state
on the surrounding region.

`ItSpinner` renders a rotating ring on a `<span>`. Pass `label` to expose
`role="status"` with visually hidden text carrying the name; without a label
the spinner is `aria-hidden="true"` so a nearby loading message carries the
announcement.
`size` accepts `sm`, `md` or `lg`, and `variant` accepts `accent`, `neutral`,
`success`, `warning`, `danger` or `current` to follow the surrounding text
colour. `shape` accepts `circle` (default, full radius) or `square`, which
stays upright and moves the accent around its edges while following
`--it-radius`.

`ItDots` renders a row of dots that grow and shrink one after another on a
`<span>`. `count` defaults to 3 and is clamped to at least 1. `direction`
accepts `ltr` (default), where the pulse travels from the first dot to the
last, or `rtl` for the reverse. `fade` adds an opacity fade on the dot colour
in sync with the size pulse; it is off by default so the dots keep full colour
while growing and shrinking. `label` renders visually hidden status text,
`size`, `variant` and `shape` follow the same contract as `ItSpinner`: an empty
or omitted label keeps the dots `aria-hidden="true"`, `circle` uses the full
radius, and `square` follows `--it-radius`.

`ItAvatar` renders an `<img>` when `src` is set and a `<span>` fallback
otherwise. `alt` overrides `name` as the image alternative text and as the
fallback accessible label; initials use the first and last word of `name`.
`size` accepts `sm`, `md` or `lg`, and `shape` accepts `circle` or `square`.
The default slot replaces the initials fallback, and a fallback without a
name or alt stays hidden from assistive technology.

## Testing

`bun run test` runs the Vitest specs, including `src/architecture.spec.ts`,
which pins wrapper and spec pairing, `src/index.ts` exports, atomic wrappers
(no styles, only Vue or local imports, no `any`), the absence of focused or
skipped tests, the package entry points and README component coverage.

Mutation testing runs StrykerJS over the wrapper scripts:

```sh
bun run test:mutation
```

The Stryker config ignores Vue compiler macro calls (`defineProps`,
`withDefaults`, `defineEmits`, `defineModel`, `defineSlots`, `defineOptions`,
`defineExpose`) so script setup still compiles inside the sandbox, disables
Vitest related-test selection because mutated `.vue` files are not statically
related to their spec, and reports mutation scores without breaking the run by
default (`thresholds.break` is `null`). Use `bun run test:architecture` for the
architecture spec alone.

## Releasing

Follows the theme package discipline: `npm pack --dry-run` before any
publish, every path the `exports` map points at must appear in the
tarball (`dist/index.js`, `dist/index.d.ts`), and a consumer's clean
install goes through CI before anything merges on it.

## License

MIT. See [LICENSE](./LICENSE).
