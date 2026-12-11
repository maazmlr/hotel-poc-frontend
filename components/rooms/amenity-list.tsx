import { CheckIcon } from "lucide-react";

/** Django returns amenities as one comma-separated string. */
export function parseAmenities(amenities: string): string[] {
  return amenities
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function AmenityList({ amenities }: { amenities: string }) {
  const items = parseAmenities(amenities);
  if (items.length === 0) return null;
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-2">
          <CheckIcon className="size-4 shrink-0 text-success" aria-hidden />
          {item}
        </li>
      ))}
    </ul>
  );
}
