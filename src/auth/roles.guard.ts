import {
  Injectable,
  CanActivate,
  ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';
import { User } from '../users/user.entity';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles =
      this.reflector.get<Array<'customer' | 'employee' | 'admin'>>(
        ROLES_KEY,
        context.getHandler(),
      ) || [];

    if (requiredRoles.length === 0) {
      return true; // ruta no tiene roles, se permite
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as User | undefined;

    if (!user) return false;

    return requiredRoles.includes(user.role);
  }
}
