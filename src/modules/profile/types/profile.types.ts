import {
  createValidationHelpers,
  yup,
  type ValidationTranslator,
} from '@/lib/yup-validate';

export interface ProfileFormData {
  displayName: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  preferredName?: string;
  bio?: string;
  website?: string;
  location?: string;
  company?: string;
  jobTitle?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  pronouns?: string;
  twitter?: string;
  linkedin?: string;
  github?: string;
  locale?: string;
  timezone?: string;
}

export function createProfileSchema(
  t?: ValidationTranslator
): yup.ObjectSchema<ProfileFormData> {
  const translate: ValidationTranslator = t ?? ((key) => key);
  const h = createValidationHelpers(translate);

  return yup.object({
    displayName: h
      .requiredString('profile.validation.displayNameRequired')
      .max(100, translate('profile.validation.maxLength100')),
    firstName: yup
      .string()
      .trim()
      .max(50, translate('profile.validation.maxLength50'))
      .optional(),
    middleName: yup
      .string()
      .trim()
      .max(50, translate('profile.validation.maxLength50'))
      .optional(),
    lastName: yup
      .string()
      .trim()
      .max(50, translate('profile.validation.maxLength50'))
      .optional(),
    preferredName: yup
      .string()
      .trim()
      .max(60, translate('profile.validation.maxLength50'))
      .optional(),
    bio: yup
      .string()
      .trim()
      .max(500, translate('profile.validation.bioMaxLength'))
      .optional(),
    website: h.optionalUrlField(),
    location: yup
      .string()
      .trim()
      .max(100, translate('profile.validation.maxLength100'))
      .optional(),
    company: yup
      .string()
      .trim()
      .max(100, translate('profile.validation.maxLength100'))
      .optional(),
    jobTitle: yup
      .string()
      .trim()
      .max(100, translate('profile.validation.maxLength100'))
      .optional(),
    phoneNumber: yup
      .string()
      .trim()
      .max(30, translate('profile.validation.maxLength30'))
      .optional(),
    dateOfBirth: yup.string().trim().optional(),
    gender: yup
      .string()
      .trim()
      .max(40, translate('profile.validation.maxLength50'))
      .optional(),
    pronouns: yup
      .string()
      .trim()
      .max(50, translate('profile.validation.maxLength50'))
      .optional(),
    twitter: yup
      .string()
      .trim()
      .max(50, translate('profile.validation.maxLength50'))
      .optional(),
    linkedin: yup
      .string()
      .trim()
      .max(50, translate('profile.validation.maxLength50'))
      .optional(),
    github: yup
      .string()
      .trim()
      .max(50, translate('profile.validation.maxLength50'))
      .optional(),
    locale: yup.string().trim().optional(),
    timezone: yup.string().trim().optional(),
  });
}

export const profileSchema = createProfileSchema();

export interface UpdateProfilePayload {
  displayName?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  preferredName?: string;
  bio?: string;
  website?: string;
  location?: string;
  company?: string;
  jobTitle?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  pronouns?: string;
  twitter?: string;
  linkedin?: string;
  github?: string;
  locale?: string;
  timezone?: string;
}

export interface AvatarUploadResult {
  avatarUrl: string | null;
}

export type ProfileTab = 'personal' | 'contact' | 'social' | 'preferences';
