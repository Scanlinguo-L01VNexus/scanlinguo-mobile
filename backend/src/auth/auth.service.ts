// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { DataStore, DuplicateKeyError } from '../database/data-store';
import { PublicUser, User } from '../database/entities';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const BCRYPT_ROUNDS = 10;
// Băm sẵn để so sánh khi email không tồn tại -> thời gian phản hồi như nhau, không lộ email nào đã đăng ký
const DUMMY_HASH = bcrypt.hashSync('scanlinguo-dummy-password', BCRYPT_ROUNDS);

export const toPublic = ({ passwordHash: _hash, ...user }: User): PublicUser => user;

@Injectable()
export class AuthService {
  constructor(private readonly store: DataStore, private readonly jwt: JwtService) {}

  private async session(user: User) {
    const accessToken = await this.jwt.signAsync({ sub: user.id });
    return { accessToken, user: toPublic(user) };
  }

  async register(dto: RegisterDto) {
    if (await this.store.findOne('users', { email: dto.email })) throw new ConflictException('Email đã được đăng ký');
    const user: User = {
      id: randomUUID(),
      email: dto.email,
      passwordHash: await bcrypt.hash(dto.password, BCRYPT_ROUNDS),
      ...(dto.name ? { name: dto.name.trim() } : {}),
      createdAt: new Date().toISOString(),
    };
    try {
      await this.store.insert('users', [user]);
    } catch (err) {
      // Hai yêu cầu đăng ký cùng email gần như đồng thời
      if (err instanceof DuplicateKeyError) throw new ConflictException('Email đã được đăng ký');
      throw err;
    }
    return this.session(user);
  }

  async login(dto: LoginDto) {
    const user = await this.store.findOne('users', { email: dto.email });
    const ok = await bcrypt.compare(dto.password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    return this.session(user);
  }

  async findById(id: string): Promise<PublicUser | null> {
    const user = await this.store.findOne('users', { id });
    return user ? toPublic(user) : null;
  }
}
