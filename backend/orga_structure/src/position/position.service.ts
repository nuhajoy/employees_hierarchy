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

  /**
   * Helper to get current root (position with no parent), if any.
   * There should be at most one such position and it represents the CEO.
   */
  private async getExistingRoot(): Promise<Position | null> {
    return this.positionRepository
      .createQueryBuilder('position')
      .leftJoinAndSelect('position.parent', 'parent')
      .where('position.parentId IS NULL')
      .getOne();
  }

  /**
   * Additional business rule: certain positions are only allowed to
   * report to specific parents. For example, CFO, CTO, COO and HR
   * must report directly to the CEO, not to each other.
   */
  private validateParentChildRelation(childName: string, parentName: string) {
    const child = childName.trim().toLowerCase();
    const parent = parentName.trim().toLowerCase();

    // Normalize whitespace to make substring checks more robust
    const normChild = child.replace(/\s+/g, ' ');
    const normParent = parent.replace(/\s+/g, ' ');

    // Roles that must sit directly under CEO.
    // Works with both short titles (e.g. 'CFO', 'HR')
    // and long titles in either name or description.
    const needsCeoParent =
      normChild.includes('cfo') ||
      normChild.includes('chief financial') ||
      normChild.includes('cto') ||
      normChild.includes('chief technology') ||
      normChild.includes('coo') ||
      normChild.includes('chief operating') ||
      normChild === 'hr' ||
      normChild.includes('human resource') ||
      normChild.includes('human resources');

    // What we recognise as CEO in the parent name
    const isCeoParent =
      normParent.includes('ceo') || normParent.includes('chief executive');

    if (needsCeoParent && !isCeoParent) {
      throw new BadRequestException(
        `"${childName}" must report to "CEO", not "${parentName}"`,
      );
    }
  }

  async create(dto: CreatePositionDto): Promise<Position> {
    const { parentId, ...data } = dto;

    const name = (data.name || '').trim().toLowerCase();

    // Enforce hierarchy rules:
    // - CEO can only be created as the single root (no parent).
    // - Non-CEO positions must always report to another position (have parentId).
    if (!parentId) {
      // Creating a root node
      const existingRoot = await this.getExistingRoot();
      if (existingRoot) {
        throw new BadRequestException(
          'Only one root position (CEO) is allowed',
        );
      }

      if (name !== 'ceo') {
        throw new BadRequestException(
          'Only CEO can be created without a parent',
        );
      }
    } else {
      // Creating non-root node
      if (name === 'ceo') {
        throw new BadRequestException(
          'CEO cannot report to any other position',
        );
      }
    }

    // force single‑entity type
    const position: Position = this.positionRepository.create(
      data as Partial<Position>,
    );

    if (parentId) {
      const parent = await this.positionRepository.findOneBy({
        id: parentId,
      });
      if (!parent) {
        throw new NotFoundException(`Parent ${parentId} not found`);
      }

      // Any position with a parent cannot be CEO
      if (name === 'ceo') {
        throw new BadRequestException(
          'CEO cannot report to any other position',
        );
      }

      // Enforce named hierarchy rules (for example, CFO must report to CEO)
      this.validateParentChildRelation(data.name, parent.name);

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
    const pos = await this.positionRepository.findOneBy({ id });
    if (!pos) throw new NotFoundException(`Position #${id} not found`);
    return pos;
  }

  async findChildren(id: string): Promise<Position[]> {
    return this.positionRepository
      .createQueryBuilder('position')
      .leftJoinAndSelect('position.parent', 'parent')
      .where('parent.id = :id', { id })
      .getMany();
  }

  async update(id: string, dto: UpdatePositionDto): Promise<Position> {
    const position = await this.findOne(id);
    const { parentId, ...data } = dto;

    // Apply scalar field updates first (may change name, etc.)
    Object.assign(position, data as any);

    const name = (position.name || '').trim().toLowerCase();

    if ('parentId' in dto) {
      if (parentId === null) {
        // Attempt to make this position a root (no parent)
        const existingRoot = await this.getExistingRoot();
        if (existingRoot && existingRoot.id !== id) {
          throw new BadRequestException(
            'Only one root position (CEO) is allowed',
          );
        }

        if (name !== 'ceo') {
          throw new BadRequestException(
            'Only CEO can be a root position without a parent',
          );
        }

        position.parent = null;
      } else if (parentId) {
        const parent = await this.positionRepository.findOneBy({
          id: parentId,
        });
        if (!parent)
          throw new NotFoundException(`Parent ${parentId} not found`);

        // Any position with a parent cannot be CEO
        if (name === 'ceo') {
          throw new BadRequestException(
            'CEO cannot report to any other position',
          );
        }

        // Enforce named hierarchy rules (for example, CFO must report to CEO)
        this.validateParentChildRelation(position.name, parent.name);

        position.parent = parent;
      }
    }

    // Final invariants after applying all changes:
    // - If position is root (no parent), it must be CEO.
    // - If position is CEO, it must not have a parent.
    if (!position.parent) {
      if (name !== 'ceo') {
        throw new BadRequestException(
          'Root position must always be named CEO',
        );
      }
    } else if (name === 'ceo') {
      throw new BadRequestException(
        'CEO cannot report to any other position',
      );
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
