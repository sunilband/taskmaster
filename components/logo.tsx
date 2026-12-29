/** `accent` is for images, which have no stylesheet. */
export function LogoMark({ accent = "var(--color-ember)", ...props }: React.ComponentProps<"svg"> & { accent?: string }) {
  return (
    <svg viewBox="7 7 18 15.6" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M17.6482 10.1305L15.8785 7.02583L7.02979 22.5499H10.5278Z" />
      <path fill={accent} d="M19.8798 14.0457L18.11 17.1983L19.394 19.4511H16.8453L15.1056 22.5499H24.7272Z" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-heading text-2xl leading-none">
      <LogoMark className="h-5 w-auto" />
      Task Master
    </span>
  );
}
