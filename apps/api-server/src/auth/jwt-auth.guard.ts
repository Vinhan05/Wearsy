import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { AuthService } from '../services/auth.service';

export interface AuthenticatedRequest extends Request {
  user: {
    sub: string;
    email?: string;
    role?: string;
  };
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const match = authorization?.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
      throw new UnauthorizedException('Yêu cầu đăng nhập.');
    }

    const token = match[1];

    let payload: {
      sub: string;
      email?: string;
      role?: string;
      purpose?: string;
      exp?: number;
    };
    try {
      payload = await this.jwtService.verifyAsync<{
        sub: string;
        email?: string;
        role?: string;
        purpose?: string;
        exp?: number;
      }>(token);
    } catch {
      throw new UnauthorizedException('Phiên đăng nhập không hợp lệ.');
    }

    if (
      !payload ||
      typeof payload.sub !== 'string' ||
      payload.sub.length === 0 ||
      typeof payload.exp !== 'number' ||
      payload.purpose !== undefined
    ) {
      throw new UnauthorizedException('Phiên đăng nhập không hợp lệ.');
    }

    if (await this.authService.isTokenRevoked(token)) {
      throw new UnauthorizedException('Phiên đăng nhập không hợp lệ.');
    }

    request.user = payload;
    return true;
  }
}
