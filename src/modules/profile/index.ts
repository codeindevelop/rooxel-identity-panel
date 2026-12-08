export { ProfileView } from './views/ProfileView';
export { useProfile } from './hooks/use-profile';
export { useUpdateProfile, useResendVerificationEmail } from './hooks/use-update-profile';
export { useAvatarActions } from './hooks/use-avatar';
export { profileApi } from './api/profile.api';
export { generateProfileMetadata } from './seo/metadata';
export type { ProfileFormData, UpdateProfilePayload, ProfileTab } from './types/profile.types';
