import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';

import { CreateUserDto } from '../src/users/dto/create-user.dto';
import { User } from '../src/users/user.entity';
import { UsersService } from '../src/users/users.service';

describe('UsersService', () => {
  let service: UsersService;
  let repo: Repository<User>;

  const repoMock = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  } as unknown as jest.Mocked<Repository<User>>;

  beforeEach(async () => {
    jest.spyOn(bcrypt, 'hash').mockResolvedValue('hashedpw' as never);

    const module = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: repoMock },
      ],
    }).compile();

    service = module.get(UsersService);
    repo = module.get(getRepositoryToken(User));

    jest.clearAllMocks();
  });

  it('creates a new user', async () => {
    (repo.findOne as any).mockResolvedValue(null);
    (repo.create as any).mockImplementation((u) => u);
    (repo.save as any).mockImplementation(async (u) => ({ id: '1', ...u }));

    const dto: CreateUserDto = { username: 'alice', password: 'passw0rd' };
    const user = await service.create(dto);
    expect(repo.findOne).toHaveBeenCalledWith({ where: { username: dto.username } });
    expect(user).toMatchObject({ id: '1', username: 'alice', password: 'hashedpw' });
  });

  it('throws on duplicate username', async () => {
    (repo.findOne as any).mockResolvedValue({ id: 'x', username: 'alice' });
    await expect(service.create({ username: 'alice', password: 'x1' }))
      .rejects.toBeInstanceOf(ConflictException);
  });

  it('findById returns user or throws', async () => {
    (repo.findOne as any).mockResolvedValue(null);
    await expect(service.findById('nope')).rejects.toBeInstanceOf(NotFoundException);

    (repo.findOne as any).mockResolvedValue({ id: 'ok' });
    await expect(service.findById('ok')).resolves.toMatchObject({ id: 'ok' });
  });
});
