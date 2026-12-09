# UI components

Base primitives for the institutional dark design system: opaque layered surfaces, hairline
borders, a champagne-gold accent and tabular numerals. They consume the tokens in
`src/styles/tokens.css`, contain no business logic and do not access Dexie.

Semantic colors (`positive`, `negative`, `warning`) are reserved for financial deltas and status.
Use the `num` utility on every amount, percentage and balance so columns align.

| Component       | Variants / notes                                                           |
| --------------- | -------------------------------------------------------------------------- |
| `Button`        | `primary`, `secondary`, `ghost`, `danger`; `sm`, `md`, `lg`; loading state |
| `Card`          | `.card` surface; `strong` renders the raised `.card--raised` layer         |
| `Input`         | label, hint and error, with accessible descriptions                        |
| `Textarea`      | same field API as `Input`                                                  |
| `Select`        | native select with the same field API                                      |
| `Modal`         | native `<dialog>`; bottom sheet below `sm`, centered dialog from `sm` up   |
| `ConfirmDialog` | modal with confirm/cancel actions and `default`/`danger` tone              |
| `Skeleton`      | decorative loading placeholder                                             |
| `EmptyState`    | title, optional description, icon and action                               |

```tsx
import { Button, Card, Input } from '@/components/ui';

<Card strength="strong">
  <Input label="Amount" inputMode="decimal" />
  <Button isLoading>Save</Button>
</Card>;
```

The app toast/notification region is deferred to T07 (app shell), where it can be mounted once.
