import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string().email('auth.invalidEmail'),
  password: z.string().min(1, 'auth.passwordRequired'),
  rememberMe: z.boolean().optional(),
});

export type SignInFormData = z.infer<typeof signInSchema>;

export const signUpSchema = z.object({
  email: z.string().email('auth.invalidEmail'),
  username: z.string().min(3, 'auth.usernameMinLength').max(30, 'auth.usernameMaxLength').regex(/^[a-zA-Z0-9_]+$/, 'auth.usernameFormat'),
  password: z.string().min(8, 'auth.passwordMinLength').max(128, 'auth.passwordMaxLength'),
  confirmPassword: z.string(),
  displayName: z.string().min(1, 'auth.displayNameRequired').max(100, 'auth.displayNameMaxLength'),
  termsAccepted: z.boolean().refine((val) => val === true, 'auth.termsRequired'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'auth.passwordMismatch',
  path: ['confirmPassword'],
});

export type SignUpFormData = z.infer<typeof signUpSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email('auth.invalidEmail'),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  password: z.string().min(8, 'auth.passwordMinLength').max(128, 'auth.passwordMaxLength'),
  confirmPassword: z.string(),
  token: z.string().min(1, 'auth.tokenRequired'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'auth.passwordMismatch',
  path: ['confirmPassword'],
});

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export const mfaSetupSchema = z.object({
  code: z.string().length(6, 'auth.mfaCodeLength'),
});

export type MFASetupFormData = z.infer<typeof mfaSetupSchema>;

export const verifyEmailSchema = z.object({
  token: z.string().min(1, 'auth.tokenRequired'),
});

export type VerifyEmailFormData = z.infer<typeof verifyEmailSchema>;