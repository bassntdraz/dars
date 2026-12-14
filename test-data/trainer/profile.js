// Non-sensitive trainer registration data. Values match the live flow used by the
// existing passing registration test. Changing them does not change any expected result.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILES = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'files');

export const trainerProfile = {
  fullName: 'Test Trainer',
  country: 'جمهورية مصر العربية',
  region: 'القاهرة',
  city: 'مدينة نصر',
};

export const trainerFiles = {
  photo: path.join(FILES, 'profile-photo.png'),
  cv: path.join(FILES, 'cv.pdf'),
  certificate: path.join(FILES, 'certificate.pdf'),
  video: path.join(FILES, 'training-video.mp4'),
  // Real Word 97-2003 and JPEG files (not renamed). Used by TR-REG-005 and TR-REG-007.
  cvDoc: path.join(FILES, 'cv.doc'),
  cvJpg: path.join(FILES, 'cv.jpg'),
  certificateDoc: path.join(FILES, 'certificate.doc'),
};
