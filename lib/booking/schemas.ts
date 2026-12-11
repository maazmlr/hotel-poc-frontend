import { z } from "zod";

export const guestSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, "Please enter your full name")
    .max(150, "Full name must be 150 characters or fewer"),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address")
    .max(254, "Email address is too long")
    .pipe(z.email("Please enter a valid email address")),
  phone: z.string().trim().max(30, "Phone must be 30 characters or fewer"),
  special_requests: z
    .string()
    .trim()
    .max(1000, "Special requests must be 1000 characters or fewer"),
});

export type GuestFormValues = z.infer<typeof guestSchema>;

export const emptyGuest: GuestFormValues = {
  full_name: "",
  email: "",
  phone: "",
  special_requests: "",
};
