import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { PositionService } from './position.service';
import { CreatePositionDto } from './dto/create-position.dto';
import { UpdatePositionDto } from './dto/update-position.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('positions')
@Controller('positions')
export class PositionController {
  constructor(private readonly service: PositionService) {}

  @Post()
  @ApiOperation({ summary: 'Create position' })
  create(@Body() dto: CreatePositionDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get full hierarchy tree' })
  findAll() {
    return this.service.findAllTree();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one position' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Get(':id/children')
  @ApiOperation({ summary: 'Get all children' })
  findChildren(@Param('id') id: string) {
    return this.service.findChildren(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update position' })
  update(@Param('id') id: string, @Body() dto: UpdatePositionDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete (only if no children)' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
