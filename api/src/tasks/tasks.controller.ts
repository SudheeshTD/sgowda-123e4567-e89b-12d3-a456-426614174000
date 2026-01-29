import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

interface CustomRequest extends Request {
  user?: any;
}
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Controller('tasks')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get()
  @RequirePermissions('task:read')
  list(@Req() req: CustomRequest) {
    return this.tasks.list(req.user as any);
  }

  @Post()
  @RequirePermissions('task:create')
  create(@Req() req: CustomRequest, @Body() dto: CreateTaskDto) {
    return this.tasks.create(req.user as any, dto);
  }

  @Put(':id')
  @RequirePermissions('task:update')
  update(@Req() req: CustomRequest, @Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return this.tasks.update(req.user as any, id, dto);
  }

  @Delete(':id')
  @RequirePermissions('task:delete')
  remove(@Req() req: CustomRequest, @Param('id') id: string) {
    return this.tasks.remove(req.user as any, id);
  }
}
