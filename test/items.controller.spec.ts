import { Test } from '@nestjs/testing';

import { JwtAuthGuard } from '../src/auth/jwt-auth.guard';
import { CurrentUser } from '../src/common/current-user.decorator';
import { User } from '../src/users/user.entity';
import { CreateItemDto } from '../src/items/dto/create-item.dto';
import { UpdateItemDto } from '../src/items/dto/update-item.dto';
import { ItemsController } from '../src/items/items.controller';
import { ItemsService } from '../src/items/items.service';

describe('ItemsController', () => {
  let controller: ItemsController;
  let service: jest.Mocked<ItemsService>;
  const user: User = { id: 'u1' } as any;

  beforeEach(async () => {
    service = {
      create: jest.fn(),
      findAllForUser: jest.fn(),
      findOneForUser: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    } as any;

    const module = await Test.createTestingModule({
      controllers: [ItemsController],
      providers: [{ provide: ItemsService, useValue: service }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get(ItemsController);
  });

  it('create calls service with user', async () => {
    const dto: CreateItemDto = { title: 't' };
    service.create.mockResolvedValue({ id: 'i1', ...dto, owner: user } as any);
    const res = await controller.create(dto, user);
    expect(service.create).toHaveBeenCalledWith(dto, user);
    expect(res).toMatchObject({ id: 'i1', title: 't' });
  });

  it('findAll returns user items', async () => {
    service.findAllForUser.mockResolvedValue([{ id: 'i1', owner: user } as any]);
    const res = await controller.findAll(user);
    expect(service.findAllForUser).toHaveBeenCalledWith(user.id);
    expect(res).toHaveLength(1);
  });

  it('update calls service', async () => {
    const dto: UpdateItemDto = { description: 'd' };
    service.update.mockResolvedValue({ id: 'i2', owner: user, ...dto } as any);
    const res = await controller.update('i2', dto, user);
    expect(service.update).toHaveBeenCalledWith('i2', dto, user.id);
    expect(res).toMatchObject({ id: 'i2', description: 'd' });
  });

  it('remove calls service', async () => {
    service.remove.mockResolvedValue(undefined);
    await controller.remove('i3', user);
    expect(service.remove).toHaveBeenCalledWith('i3', user.id);
  });
});
