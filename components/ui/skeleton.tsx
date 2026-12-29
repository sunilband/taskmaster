import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("loading-sheen rounded-md bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
