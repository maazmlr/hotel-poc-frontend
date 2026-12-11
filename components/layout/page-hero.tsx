import { Container } from "@/components/layout/section";

export function PageHero({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="border-b">
      <Container className="py-12 md:py-16">
        <h1 className="text-4xl md:text-6xl">{title}</h1>
        {description && (
          <p className="mt-4 max-w-2xl text-lg leading-7 text-muted-foreground">
            {description}
          </p>
        )}
      </Container>
    </div>
  );
}
