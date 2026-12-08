import {
  createValidationHelpers,
  yup,
  type ValidationTranslator,
} from '@/lib/yup-validate';

export interface PasswordChangeFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface MfaSetupCodeFormData {
  code: string;
}

export function createPasswordChangeSchema(
  t?: ValidationTranslator
): yup.ObjectSchema<PasswordChangeFormData> {
  const translate: ValidationTranslator = t ?? ((key) => key);
  const h = createValidationHelpers(translate);

  return yup.object({
    currentPassword: h.requiredString('validation.required'),
    newPassword: h.strongPasswordField('validation.required'),
    confirmPassword: h.confirmPasswordField('newPassword'),
  });
}

export function createMfaSetupCodeSchema(
  t?: ValidationTranslator
): yup.ObjectSchema<MfaSetupCodeFormData> {
  const translate: ValidationTranslator = t ?? ((key) => key);
  const h = createValidationHelpers(translate);

  return yup.object({
    code: h.otpCodeField().matches(/^\d{6}$/, translate('auth.mfaCodeLength')),
  });
}

export const passwordChangeSchema = createPasswordChangeSchema();
export const mfaSetupCodeSchema = createMfaSetupCodeSchema();

export interface MfaSetupPayload {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

export interface DeviceItem {
  id: string;
  name: string;
  type: 'desktop' | 'mobile' | 'tablet' | string;
  trusted: boolean;
  lastActive: string;
}

export interface PasskeyItem {
  id: string;
  name: string;
  createdAt: string;
  lastUsedAt?: string | null;
}

export interface SecurityEventItem {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  ip?: string;
  location?: string;
  device?: string;
}

export interface PaginatedSecurityEvents {
  data: SecurityEventItem[];
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}

export type SecurityTab = 'password' | 'mfa' | 'passkeys' | 'sessions' | 'devices' | 'events';
