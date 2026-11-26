export function PackageComponentName({ count, name }: { count: number; name: string }) {
  return (
    <>
      {count > 1 && (
        <>
          <span className="text-muted-foreground tabular-nums">{count} ×</span>{" "}
        </>
      )}
      {name}
    </>
  )
}
