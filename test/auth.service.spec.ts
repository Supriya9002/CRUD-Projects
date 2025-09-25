import { UnauthorizedException } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';

import { AuthService } from '../src/auth/auth.service';
import { LoginDto } from '../src/auth/dto/login.dto';
import { UsersService } from '../src/users/users.service';

describe('AuthService', () => {
  let service: AuthService;
  let users: jest.Mocked<UsersService>;
  let jwt: jest.Mocked<JwtService>;

  beforeEach(async () => {
    users = {
      findByUsername: jest.fn(),
    } as any;
    jwt = {
      signAsync: jest.fn().mockResolvedValue('token'),
    } as any;

    jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

    const module = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true })],
      providers: [
        AuthService,
        { provide: UsersService, useValue: users },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it('logs in with valid credentials', async () => {
    users.findByUsername.mockResolvedValue({ id: 'u1', username: 'alice', password: 'hashed' } as any);

    const dto: LoginDto = { username: 'alice', password: 'passw0rd' };
    const res = await service.login(dto);
    expect(res).toEqual({ access_token: 'token' });
    expect(jwt.signAsync).toHaveBeenCalled();
  });

  it('throws on invalid credentials', async () => {
    users.findByUsername.mockResolvedValue(null);
    await expect(service.login({ username: 'x', password: 'y' }))
      .rejects.toBeInstanceOf(UnauthorizedException);
  });
});
