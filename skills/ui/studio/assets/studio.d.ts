export interface Variant { id: string; label: string; note?: string }
export interface Scenario { id: string; label: string; note?: string }

interface OptionBase { label: string; note?: string; key?: string; when?: (values: Record<string, unknown>, state: StudioState) => boolean }
export type StudioOption =
  | (OptionBase & { kind: 'choice'; value: string; options: (string | { value: string; label: string })[] })
  | (OptionBase & { kind: 'toggle'; value: boolean })
  | (OptionBase & { kind: 'range'; value: number; min: number; max: number; step?: number; unit?: string })

export interface StudioConfig {
  title: string
  /** The one question the variants answer. */
  question?: string
  variants: Variant[]
  /** The chosen variant; it is what the page shows outside the studio. */
  picked?: string
  scenarios?: Scenario[]
  options?: Record<string, StudioOption>
  optionsTitle?: string
  /** Theme names the page supports, how to apply one, and the page's current one. Default apply sets html[data-theme]. */
  theme?: { values: string[]; apply?: (theme: string) => void; initial?: () => string }
  /** Other pages under review, for the page menu. */
  pages?: { href: string; label: string }[]
  /** The element zoom applies to. Default #root or #app. */
  root?: () => HTMLElement | null
}

export interface StudioState {
  on: boolean
  variant: string
  scenario: string | undefined
  values: Record<string, any>
  theme: string | null
  device: 'desktop' | 'tablet' | 'phone'
  zoom: number
  /** Bumps on variant switch and replay; use it as a key to re-mount the variant. */
  mount: number
}

export interface Studio {
  get(): StudioState
  subscribe(fn: () => void): () => void
  set(patch: Partial<StudioState>): void
}

export function createStudio(config: StudioConfig): Studio
