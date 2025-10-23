import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const requestOtpSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  password: z.string().min(6),
});

export const verifyOtpSchema = z.object({
  email: z.string().email(),
  code: z.string().min(4).max(8),
  password: z.string().min(6),
  name: z.string().min(2),
});

export const profileUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  username: z.string().min(3).max(32).optional(),
  dob: z.string().optional(),
  contact: z.string().optional(),
  address: z.string().optional(),
  pincode: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  gender: z.string().optional(),
});
