import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { FamiliesService } from './families.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthPrincipal } from '../auth/jwt.strategy';

type AuthenticatedRequest = Request & { user: AuthPrincipal };
@Controller('families')
@UseGuards(JwtAuthGuard)
export class FamiliesController {
  constructor(private readonly service: FamiliesService) {}
  @Get() list(@Req() req: AuthenticatedRequest) {
    return this.service.list(req.user.tenantId);
  }
  @Post() create(@Req() req: AuthenticatedRequest, @Body() body: { name: string }) {
    return this.service.create(req.user.tenantId, body.name, req.user.sub);
  }
}
