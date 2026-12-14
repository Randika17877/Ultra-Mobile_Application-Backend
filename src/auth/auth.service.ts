
import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import {
  getAuth,
  DecodedIdToken,
} from 'firebase-admin/auth';

@Injectable()
export class AuthService {
  async verifyToken(token: string): Promise<DecodedIdToken> {
    try {
      return await getAuth().verifyIdToken(token);
    } catch {
      throw new UnauthorizedException(
        'Invalid or expired Firebase token',
      );
    }
  }
}
