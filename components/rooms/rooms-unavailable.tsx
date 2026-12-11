import { AlertCircleIcon } from "lucide-react";
import Link from "next/link";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { contact } from "@/content/site";

export function RoomsUnavailable() {
  return (
    <Alert className="max-w-2xl">
      <AlertCircleIcon />
      <AlertTitle>Rooms are temporarily unavailable</AlertTitle>
      <AlertDescription>
        We could not load our room information right now. Please try again in a
        moment, or call us on{" "}
        <a href={contact.phoneHref} className="font-medium underline">
          {contact.phone}
        </a>
        . You can also{" "}
        <Link href="/contact" className="font-medium underline">
          view our contact details
        </Link>
        .
      </AlertDescription>
    </Alert>
  );
}
