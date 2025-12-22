import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';
import { UserRole } from '../user/user.types';
import { UserService } from '../user/user.service';

interface JwtPayload {
  sub: string;
  email: string;
  iat: number;
  exp: number;
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly userService: UserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Extract required roles from metadata
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) return true;

    //  Get user info from request
    const request = context.switchToHttp().getRequest();
    const user = request.user as JwtPayload;

    if (!user?.sub) {
      throw new ForbiddenException(
        'Invalid token payload: missing user id, Login Again!!',
      );
    }

    // Fetch fresh role from DB
    const userRole = (await this.userService.getUserRole(user.sub)).trim();

    if (!userRole) {
      throw new ForbiddenException('User role not found');
    }

    // Check if user's role matches one of the required roles
    const isAllowed = requiredRoles.includes(userRole as UserRole);

    if (!isAllowed) {
      throw new ForbiddenException(
        'You do not have permission to access this resource',
      );
    }

    return true;
  }
}
