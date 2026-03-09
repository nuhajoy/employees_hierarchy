import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Position } from './position.entity';
import { CreatePositionDto } from './dto/create-position.dto';
import { UpdatePositionDto } from './dto/update-position.dto';

@Injectable()
export class PositionService {
  constructor(
    @InjectRepository(Position)
    private positionRepository: Repository<Position>,
  ) {}

  async create(dto: CreatePositionDto): Promise<Position> {
    const { parentId, ...data } = dto;

    // force single‑entity type
    const position: Position = this.positionRepository.create(
      data as Partial<Position>,
    );

    if (parentId) {
      const parent = await this.positionRepository.findOne({
        where: { id: parentId },
      });
      if (!parent) throw new NotFoundException(`Parent ${parentId} not found`);
      position.parent = parent; // no more error
    }
    return this.positionRepository.save(position);
  }

  async findAllTree(): Promise<Position[]> {
    const all = await this.positionRepository.find({
      relations: ['parent', 'children'],
    });
    const map = new Map<string, Position>();
    all.forEach((p) => {
      p.children = [];
      map.set(p.id, p);
    });
    const roots: Position[] = [];
    all.forEach((p) => {
      if (p.parent && p.parent.id) {
        map.get(p.parent.id)?.children.push(p);
      } else {
        roots.push(p);
      }
    });
    return roots;
  }

  async findOne(id: string): Promise<Position> {
    const pos = await this.positionRepository.findOne({ where: { id } });
    if (!pos) throw new NotFoundException(`Position #${id} not found`);
    return pos;
  }

  async findChildren(id: string): Promise<Position[]> {
    return this.positionRepository.find({ where: { parent: { id } } });
  }

  async update(id: string, dto: UpdatePositionDto): Promise<Position> {
    const position = await this.findOne(id);
    const { parentId, ...data } = dto;
    Object.assign(position, data as any);

    if ('parentId' in dto) {
      if (parentId === null) position.parent = null;
      else if (parentId) {
        const parent = await this.positionRepository.findOne({
          where: { id: parentId },
        });
        if (!parent)
          throw new NotFoundException(`Parent ${parentId} not found`);
        position.parent = parent;
      }
    }
    return this.positionRepository.save(position);
  }

  async remove(id: string): Promise<void> {
    const position = await this.findOne(id);
    const children = await this.findChildren(id);
    if (children.length) {
      throw new BadRequestException(
        `Cannot delete #${id} - it has children. Reassign first.`,
      );
    }
    await this.positionRepository.remove(position);
  }
}
