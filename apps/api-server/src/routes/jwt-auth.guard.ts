import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from '../services/auth.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const header = request.headers.authorization || '';
    const token = header.replace(/^Bearer\s+/i, '').trim();

    if (!token) throw new UnauthorizedException('Cần đăng nhập để tiếp tục.');

    request.user = await this.authService.getCurrentUser(token);
    request.authToken = token;
    return true;
  }
}
