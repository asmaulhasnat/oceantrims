import { Body, Controller, Get, HttpCode, Post, Put, Req, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { AuthService, SESSION_DURATION } from './auth.service';
import { AuthRequest, Public, SESSION_COOKIE } from './auth.guard';
import { ChangePasswordDto, ForgotPasswordDto, LoginDto, ResetPasswordDto, UpdateProfileDto } from './auth.dto';

const cookieOptions = () => ({ httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: process.env.NEXT_PUBLIC_BASE_PATH || '/' });

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) { }

  @Public() @Post('login') @HttpCode(200) @Throttle({ default: { limit: 10, ttl: 60000 } })
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) response: Response) {
    const { token, user } = await this.auth.login(body.email, body.password);
    response.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: SESSION_DURATION });
    return user;
  }

  @Get('me')
  me(@Req() request: AuthRequest) { return request.user; }

  @Put('profile') @HttpCode(200)
  async updateProfile(@Req() request: AuthRequest, @Body() body: UpdateProfileDto) {
    return this.auth.updateProfile(request.user.id, body.name, body.email);
  }

  @Post('logout') @HttpCode(200)
  async logout(@Req() request: AuthRequest, @Res({ passthrough: true }) response: Response) {
    await this.auth.logout(request.cookies[SESSION_COOKIE]);
    response.clearCookie(SESSION_COOKIE, cookieOptions());
    return { message: 'Signed out' };
  }

  @Post('password') @HttpCode(200) @Throttle({ default: { limit: 5, ttl: 60000 } })
  async password(@Req() request: AuthRequest, @Body() body: ChangePasswordDto, @Res({ passthrough: true }) response: Response) {
    await this.auth.changePassword(request.user.id, body.currentPassword, body.newPassword);
    response.clearCookie(SESSION_COOKIE, cookieOptions());
    return { message: 'Password updated. Please sign in again.' };
  }

  @Public() @Post('forgot-password') @HttpCode(200) @Throttle({ default: { limit: 5, ttl: 60000 } })
  async forgotPassword(@Body() body: ForgotPasswordDto) {
    const { resetToken } = await this.auth.forgotPassword(body.email);
    const response: { message: string; resetUrl?: string } = {
      message: 'If an active account matches that email, a password reset link is ready.',
    };
    const exposeResetLink = process.env.NODE_ENV !== 'production';
    if (exposeResetLink && resetToken) {
      response.resetUrl = `/reset-password?token=${resetToken}`;
    }
    return response;
  }

  @Public() @Post('reset-password') @HttpCode(200) @Throttle({ default: { limit: 5, ttl: 60000 } })
  async resetPassword(@Body() body: ResetPasswordDto) {
    await this.auth.resetPassword(body.token, body.newPassword);
    return { message: 'Password has been reset. You can now sign in with your new password.' };
  }
}
