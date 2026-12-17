# Design

Where design work starts. Decision contracts in `docs/decisions/` own every
rule; this file holds values and points at the contract that owns each element.

## Values

Source: 2026-12-17 승인의 기준은 `docs/specs/snow-check-screen-cleanup/prototype.html`의 `:root`와 `.sh-theme-dark`이고, 구현이 `app/globals.css`에 들어가는 순간 그 파일이 소스다. Update this section when that source changes.

| Token | Light | Dark |
| --- | --- | --- |
| `background` | `oklch(0.98 0.002 247)` | `oklch(0.148 0.004 228.8)` |
| `foreground` | `oklch(0.148 0.004 228.8)` | `oklch(0.987 0.002 197.1)` |
| `card` | `oklch(1 0 0)` | `oklch(0.218 0.008 223.9)` |
| `primary` | `oklch(0.488 0.243 264.376)` | `oklch(0.424 0.199 265.638)` |
| `primary-foreground` | `oklch(0.97 0.014 254.604)` | `oklch(0.97 0.014 254.604)` |
| `secondary` | `oklch(0.967 0.001 286.375)` | `oklch(0.274 0.006 286.033)` |
| `secondary-foreground` | `oklch(0.21 0.006 285.885)` | `oklch(0.985 0 0)` |
| `muted` | `oklch(0.94 0.004 247)` | `oklch(0.275 0.011 216.9)` |
| `muted-foreground` | `oklch(0.426 0.003 228.8)` | `oklch(0.794 0.003 228.8)` |
| `destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` |
| `border` | `oklch(0.925 0.005 214.3)` | `oklch(1 0 0 / 18%)` |
| `success` | `#84cc16` | `#84cc16` |
| `success-foreground` | `oklch(0.148 0.004 228.8)` | `oklch(0.148 0.004 228.8)` |
| `success-border` | `#65a30d` | `#65a30d` |

Text roles: page title `text-2xl` semibold, card title and body `text-sm`/`text-base`, secondary lines 13px `muted-foreground`, badges `text-xs` (12px).
Radius and spacing: `--radius` `0.625rem`; Tailwind spacing scale.

## Components

Source: `components/ui/`. Update this section when it changes.

- `Alert`
- `Badge`
- `Button`
- `Card`
- `Skeleton`

## Rejected patterns

- Custom markup for UI that shadcn already provides → [ui-composition](docs/decisions/ui-composition.md)
- Arbitrary per-screen colors instead of semantic tokens → [ui-composition](docs/decisions/ui-composition.md)
- `destructive` for hints or unmet conditions → [ui-composition](docs/decisions/ui-composition.md)
- `primary` or lime as text or icon color → [ui-composition](docs/decisions/ui-composition.md)
- Alpha in text colors (`text-foreground/72` and similar) → [ui-composition](docs/decisions/ui-composition.md)
- Status shown by color alone → [ui-composition](docs/decisions/ui-composition.md)

## Map

- Page shell, content width, header position → [ui-composition](docs/decisions/ui-composition.md)
- Loading, empty, error states → [ui-composition](docs/decisions/ui-composition.md)
- Status badges (verdict, condition met/unmet, hints) → [ui-composition](docs/decisions/ui-composition.md)
- Color roles (`primary`, `success`, `destructive`) → [ui-composition](docs/decisions/ui-composition.md)
- Secondary text color → [ui-composition](docs/decisions/ui-composition.md)
- Page and card background separation → [ui-composition](docs/decisions/ui-composition.md)
- Narrow-screen stacking → [ui-composition](docs/decisions/ui-composition.md)
