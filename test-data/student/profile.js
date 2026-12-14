// Non-sensitive student (graduate) registration data, matching the live flow used by the
// existing passing student registration test.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILES = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'files');

export const graduateEducation = {
  college: 'كلية الهندسة',
  major: 'الهندسة الكهربائية',
  graduationYear: '2025',
};

export const graduateProfile = {
  fullName: 'Test Student',
  country: 'جمهورية مصر العربية',
  region: 'القاهرة',
  city: 'مدينة نصر',
  photo: path.join(FILES, 'profile-photo.png'),
};
