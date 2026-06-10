import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const equipmentSchema = z.object({
  name: z.string().min(1, "Name is required"),
  inventoryCode: z.string().min(1, "Inventory code is required"),
  category: z.string().min(1, "Category is required"),
  description: z.string().optional(),
  technicalSpecifications: z.string().optional(),
  usageInstructions: z.string().optional(),
  status: z.enum(["AVAILABLE", "BOOKED", "MAINTENANCE", "INACTIVE"]),
  laboratoryId: z.string().min(1, "Laboratory is required"),
  imageUrl: z.string().url().optional().or(z.literal("")),
  manualUrl: z.string().url().optional().or(z.literal("")),
});

export const laboratorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  location: z.string().min(1, "Location is required"),
  description: z.string().optional(),
});

export const bookingSchema = z.object({
  equipmentId: z.string().min(1, "Equipment is required"),
  startDateTime: z.string().min(1, "Start date/time is required"),
  endDateTime: z.string().min(1, "End date/time is required"),
  purpose: z.string().min(1, "Purpose is required").max(500, "Purpose must be less than 500 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type EquipmentInput = z.infer<typeof equipmentSchema>;
export type LaboratoryInput = z.infer<typeof laboratorySchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
