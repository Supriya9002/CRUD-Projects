import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../src/users/user.entity';
import { CreateItemDto } from '../src/items/dto/create-item.dto';
import { UpdateItemDto } from '../src/items/dto/update-item.dto';
import { Item } from '../src/items/item.entity';
import { ItemsService } from '../src/items/items.service';

describe('ItemsService', () => {
  let service: ItemsService;
  let repo: Repository<Item>;

  const repoMock = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  } as unknown as jest.Mocked<Repository<Item>>;

  const owner: User = { id: 'u1' } as any;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [ItemsService, { provide: getRepositoryToken(Item), useValue: repoMock }],
    }).compile();

    service = module.get(ItemsService);
    repo = module.get(getRepositoryToken(Item));

    jest.clearAllMocks();
  });

  it('creates an item', async () => {
    (repo.create as any).mockImplementation((i) => i);
    (repo.save as any).mockImplementation(async (i) => ({ id: 'i1', ...i }));

    const dto: CreateItemDto = { title: 't', description: 'd' };
    const item = await service.create(dto, owner);
    expect(item).toMatchObject({ id: 'i1', title: 't', description: 'd', owner });
  });

  it('findAllForUser returns items', async () => {
    (repo.find as any).mockResolvedValue([{ id: 'i1', owner }]);
    const res = await service.findAllForUser(owner.id);
    expect(res).toHaveLength(1);
    expect(repo.find).toHaveBeenCalledWith({ where: { owner: { id: owner.id } } });
  });

  it('findOneForUser validates ownership', async () => {
    (repo.findOne as any).mockResolvedValue(null);
    await expect(service.findOneForUser('x', owner.id)).rejects.toBeInstanceOf(NotFoundException);

    (repo.findOne as any).mockResolvedValue({ id: 'i1', owner: { id: 'other' } });
    await expect(service.findOneForUser('i1', owner.id)).rejects.toBeInstanceOf(ForbiddenException);

    (repo.findOne as any).mockResolvedValue({ id: 'i1', owner: { id: owner.id } });
    await expect(service.findOneForUser('i1', owner.id)).resolves.toMatchObject({ id: 'i1' });
  });

  it('update merges and saves', async () => {
    const existing = { id: 'i2', owner: { id: owner.id }, title: 'old' };
    (repo.findOne as any).mockResolvedValue(existing);
    (repo.save as any).mockImplementation(async (i) => i);
    const dto: UpdateItemDto = { title: 'new' };
    const updated = await service.update('i2', dto, owner.id);
    expect(updated.title).toBe('new');
  });

  it('remove deletes item', async () => {
    const existing = { id: 'i3', owner: { id: owner.id } };
    (repo.findOne as any).mockResolvedValue(existing);
    (repo.remove as any).mockResolvedValue(undefined);
    await expect(service.remove('i3', owner.id)).resolves.toBeUndefined();
    expect(repo.remove).toHaveBeenCalledWith(existing as any);
  });
});
