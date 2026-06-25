type HeaderIconButtonProps = {
  ariaLabel: string
  active?: boolean
  disabled?: boolean
  title?: string
  onClick: () => void
  children: React.ReactNode
}

export function HeaderIconButton({
  ariaLabel,
  active = false,
  disabled = false,
  title,
  onClick,
  children,
}: HeaderIconButtonProps) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-8 w-8 items-center justify-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? 'border-white/30 bg-white/15 text-white'
          : 'text-white/80 hover:bg-white/15 hover:text-white'
      }`}
    >
      {children}
    </button>
  )
}
