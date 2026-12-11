import {
  BathIcon,
  BellRingIcon,
  LanguagesIcon,
  MonitorIcon,
  RefrigeratorIcon,
  SnowflakeIcon,
  TvIcon,
  WifiIcon,
  type LucideIcon,
} from "lucide-react";

import { facilities, type FacilityIcon } from "@/content/site";

const groups: { title: string; icons: FacilityIcon[] }[] = [
  { title: "In every room", icons: ["wifi", "snowflake", "bath", "desk", "tv"] },
  { title: "Deluxe and Family extras", icons: ["fridge"] },
  { title: "Service", icons: ["concierge", "languages"] },
];

const icons: Record<FacilityIcon, LucideIcon> = {
  concierge: BellRingIcon,
  wifi: WifiIcon,
  snowflake: SnowflakeIcon,
  bath: BathIcon,
  desk: MonitorIcon,
  tv: TvIcon,
  fridge: RefrigeratorIcon,
  languages: LanguagesIcon,
};

export function FeatureGrid() {
  return (
    <div className="space-y-10">
      {groups.map((group) => (
        <section key={group.title} aria-labelledby={`facilities-${group.icons[0]}`}>
          <h2 id={`facilities-${group.icons[0]}`} className="text-2xl">
            {group.title}
          </h2>
          <ul className="mt-4 divide-y border-y">
            {facilities
              .filter((item) => group.icons.includes(item.icon))
              .map((item) => {
                const Icon = icons[item.icon];
                return (
                  <li key={item.title} className="flex gap-4 py-4">
                    <Icon className="mt-0.5 size-5 shrink-0 text-foreground" aria-hidden />
                    <div>
                      <p className="font-semibold">{item.title}</p>
                      <p className="mt-0.5 text-sm leading-6 text-muted-foreground">{item.description}</p>
                    </div>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
