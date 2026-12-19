import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { readFileSync } from 'node:fs';

export interface AuthPrincipal { sub: string; tenantId: string; roles: string[]; }
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    const keyPath = process.env.JWT_PUBLIC_KEY_PATH;
    if (!keyPath) throw new Error('JWT_PUBLIC_KEY_PATH is required');
    super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), secretOrKey: readFileSync(keyPath, 'utf8'), algorithms: ['RS256'], issuer: process.env.JWT_ISSUER, audience: process.env.JWT_AUDIENCE, ignoreExpiration: false });
  }
  validate(payload: AuthPrincipal): AuthPrincipal {
    if (!payload.sub || !payload.tenantId || !Array.isArray(payload.roles)) throw new UnauthorizedException('Invalid access token claims');
    return payload;
  }
}
