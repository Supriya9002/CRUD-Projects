import { Test } from '@nestjs/testing';

import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import { LoginDto } from '../src/auth/dto/login.dto';
import { CreateUserDto } from '../src/users/dto/create-user.dto';
import { UsersService } from '../src/users/users.service';

describe('AuthController', () => {
  let controller: AuthController;
  let users: jest.Mocked<UsersService>;
  let auth: jest.Mocked<AuthService>;

  beforeEach(async () => {
    users = { create: jest.fn() } as any;
    auth = { login: jest.fn() } as any;

    const module = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: UsersService, useValue: users },
        { provide: AuthService, useValue: auth },
      ],
    }).compile();

    controller = module.get(AuthController);
  });

  it('signup creates user', async () => {
    const dto: CreateUserDto = { username: 'alice', password: 'passw0rd' };
    users.create.mockResolvedValue({ id: 'u1', ...dto } as any);
    const user = await controller.signup(dto);
    expect(users.create).toHaveBeenCalledWith(dto);
    expect(user).toMatchObject({ username: 'alice' });
  });

  it('login returns token', async () => {
    const dto: LoginDto = { username: 'alice', password: 'passw0rd' };
    auth.login.mockResolvedValue({ access_token: 'token' });
    const res = await controller.login(dto);
    expect(res).toEqual({ access_token: 'token' });
  });
});
