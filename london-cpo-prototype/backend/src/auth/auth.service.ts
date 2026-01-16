import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      return null;
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return null;
    }

    const { password_hash, ...result } = user;
    return result;
  }

  async register(registerDto: {
    email: string;
    password: string;
    full_name: string;
    date_of_birth: string;
    phone?: string;
  }): Promise<User> {
    // Check if user exists
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new UnauthorizedException('Email already registered');
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const password_hash = await bcrypt.hash(registerDto.password, salt);

    // Create user
    const user = await this.usersService.create({
      email: registerDto.email,
      password_hash,
      full_name: registerDto.full_name,
      date_of_birth: new Date(registerDto.date_of_birth),
      phone: registerDto.phone,
      role: 'CANDIDATE',
      subscription_tier: 'FREE',
    });

    return user;
  }

  async login(user: any) {
    const payload = { 
      email: user.email, 
      sub: user.id,
      role: user.role 
    };

    // Update last login
    await this.usersService.updateLastLogin(user.id);

    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
      expires_in: 3600,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        subscription_tier: user.subscription_tier,
      },
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken);
      const newPayload = { email: payload.email, sub: payload.sub, role: payload.role };
      return {
        access_token: this.jwtService.sign(newPayload),
        expires_in: 3600,
      };
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
