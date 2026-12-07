import type { InteractiveLesson } from '@/types/curriculum';
import { SECURITY_IDENTITY_LESSONS } from './identity-auth';
import { SECURITY_AUTHZ_LESSONS } from './authorization';
import { SECURITY_ZEROTRUST_LESSONS } from './zero-trust';
import { SECURITY_CRYPTO_LESSONS } from './crypto-secrets';
import { SECURITY_PERIMETER_AI_LESSONS } from './perimeter-ai-sec';

export const SECURITY_LESSONS: InteractiveLesson[] = [
  ...SECURITY_IDENTITY_LESSONS,
  ...SECURITY_AUTHZ_LESSONS,
  ...SECURITY_ZEROTRUST_LESSONS,
  ...SECURITY_CRYPTO_LESSONS,
  ...SECURITY_PERIMETER_AI_LESSONS,
];
