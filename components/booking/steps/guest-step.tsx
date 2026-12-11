"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { bookHref, type BookingState } from "@/lib/booking/params";
import { guestSchema, type GuestFormValues } from "@/lib/booking/schemas";
import { useBookingStore } from "@/lib/booking/store";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  );
}

export function GuestStep({
  state,
}: {
  state: Pick<BookingState, "stay" | "roomType" | "ratePlan">;
}) {
  const router = useRouter();
  const setGuest = useBookingStore((s) => s.setGuest);
  const {
    register,
    handleSubmit,
    subscribe,
    formState: { errors },
  } = useForm<GuestFormValues>({
    resolver: zodResolver(guestSchema),
    defaultValues: useBookingStore.getState().guest,
    mode: "onTouched",
  });

  // Mirror every change into the persisted store (sessionStorage only).
  useEffect(() => {
    return subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        setGuest({
          full_name: values.full_name ?? "",
          email: values.email ?? "",
          phone: values.phone ?? "",
          special_requests: values.special_requests ?? "",
        });
      },
    });
  }, [subscribe, setGuest]);

  const onSubmit = handleSubmit((values) => {
    setGuest(values);
    router.push(bookHref(state, "review"));
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Your details are kept in this browser tab only and are sent to the
        hotel when you confirm your booking.
      </p>

      <div className="space-y-2">
        <Label htmlFor="full_name">Full name</Label>
        <Input
          id="full_name"
          autoComplete="name"
          className="h-11"
          aria-invalid={errors.full_name ? true : undefined}
          aria-describedby={errors.full_name ? "full_name-error" : undefined}
          {...register("full_name")}
        />
        <FieldError id="full_name-error" message={errors.full_name?.message} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            className="h-11"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email")}
          />
          <FieldError id="email-error" message={errors.email?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">
            Phone <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            className="h-11"
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            {...register("phone")}
          />
          <FieldError id="phone-error" message={errors.phone?.message} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="special_requests">
          Special requests <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="special_requests"
          rows={4}
          aria-invalid={errors.special_requests ? true : undefined}
          aria-describedby={errors.special_requests ? "special_requests-error" : undefined}
          {...register("special_requests")}
        />
        <p className="text-xs text-muted-foreground">Special requests are subject to availability.</p>
        <FieldError id="special_requests-error" message={errors.special_requests?.message} />
      </div>

      <Button type="submit" className="h-11 w-full px-6 text-base sm:w-auto">
        Continue to review
      </Button>
    </form>
  );
}
