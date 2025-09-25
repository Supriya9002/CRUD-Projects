import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../users/user.entity';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { Item } from './item.entity';

@Injectable()
export class ItemsService {
  constructor(@InjectRepository(Item) private readonly repo: Repository<Item>) {}

  async create(dto: CreateItemDto, owner: User): Promise<Item> {
    const item = this.repo.create({ ...dto, owner });
    return this.repo.save(item);
  }

  async findAllForUser(ownerId: string): Promise<Item[]> {
    return this.repo.find({ where: { owner: { id: ownerId } } });
  }

  async findOneForUser(id: string, ownerId: string): Promise<Item> {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('item not found');
    if (item.owner.id !== ownerId) throw new ForbiddenException('forbidden');
    return item;
  }

  async update(id: string, dto: UpdateItemDto, ownerId: string): Promise<Item> {
    const item = await this.findOneForUser(id, ownerId);
    Object.assign(item, dto);
    return this.repo.save(item);
  }

  async remove(id: string, ownerId: string): Promise<void> {
    const item = await this.findOneForUser(id, ownerId);
    await this.repo.remove(item);
  }
}
