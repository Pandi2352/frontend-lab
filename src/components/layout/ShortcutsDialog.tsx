import { Dialog } from '@/components/ui/dialog'

const shortcuts: [string[], string][] = [
  [['Ctrl', 'K'], 'Search pages, guides and topics (⌘ K on Mac)'],
  [['/'], 'Focus the table search'],
  [['Alt', 'T'], 'Jump to notifications'],
  [['Esc'], 'Close a dialog, drawer, menu or notification'],
  [['?'], 'Show this list'],
]

/** "?" anywhere (not while typing) opens the list of keyboard shortcuts. */
export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Keyboard shortcuts" size="sm" fullScreenOnMobile={false}>
      <ul className="divide-y divide-slate-100">
        {shortcuts.map(([keys, label]) => (
          <li key={label} className="flex items-center justify-between gap-4 py-2.5 text-sm">
            <span className="text-slate-700">{label}</span>
            <span className="flex shrink-0 gap-1">
              {keys.map((key) => (
                <kbd key={key} className="min-w-7 rounded-md border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-center font-mono text-xs text-slate-700">
                  {key}
                </kbd>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Dialog>
  )
}
