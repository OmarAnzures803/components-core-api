import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../users/users.service';
import { User } from 'src/users/user.entity';


export interface JwtPayload {
  sub: number;
  email: string;
  role: 'customer' | 'employee' | 'admin';
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'SUPER_SECRETO_CAMBIA_ESTO', // mismo que JwtModule
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      // Si el token es válido pero el usuario ya no existe en BD
      throw new UnauthorizedException('Usuario no encontrado');
    }
    
    return user;
  }
}
