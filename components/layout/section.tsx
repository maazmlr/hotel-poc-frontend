import { cn } from "@/lib/utils";
import type { ComponentProps, ReactNode } from "react";

export function Container({
  className,
  children,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function Section({
  title,
  description,
  tone = "default",
  className,
  children,
  id,
}: {
  title?: string;
  description?: string;
  tone?: "default" | "muted";
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn("py-16 md:py-24", tone === "muted" && "bg-secondary", className)}
    >
      <Container>
        {title && (
          <header className="mb-8 max-w-2xl md:mb-10">
            <h2 className="text-balance text-3xl md:text-4xl">{title}</h2>
            {description && (
              <p className="mt-4 text-base leading-7 text-muted-foreground">{description}</p>
            )}
          </header>
        )}
        {children}
      </Container>
    </section>
  );
}
