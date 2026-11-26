export function StepHeading({ title, hint }: { title: string; hint: string }) {
  return (
    <h3 className="flex flex-col gap-2 text-balance">
      <span className="text-subtitle">{title}</span>
      <span className="sr-only">. </span>
      <span className="text-small text-muted-foreground">{hint}</span>
    </h3>
  )
}
