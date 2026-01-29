import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Task } from '../app/entities/task.entity';
import { Organization } from '../app/entities/organization.entity';
import { Role } from '../app/entities/role.enum';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AuditService } from '../audit/audit.service';

type JwtUser = { userId: string; role: Role; orgId: string };

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepo: Repository<Task>,
    @InjectRepository(Organization)
    private readonly orgRepo: Repository<Organization>,
    private readonly audit: AuditService,
  ) {}

  private async denyIfViewer(user: JwtUser, action: string, resource: string) {
    if (user.role === Role.VIEWER) {
        await this.audit.log({
        userId: user.userId,
        action,
        resource,
        allowed: false,
        });
        throw new ForbiddenException('Viewer cannot modify tasks');
    }
  }


  private async scopedOrgIds(user: JwtUser): Promise<string[]> {
    if (user.role === Role.VIEWER) return [user.orgId];

    const children = await this.orgRepo.find({
      where: { parent: { id: user.orgId } as any },
    });

    return [user.orgId, ...children.map((c) => c.id)];
  }

  async list(user: JwtUser) {
    const orgIds = await this.scopedOrgIds(user);
    await this.audit.log({
      userId: user.userId,
      action: 'TASK_LIST',
      resource: `orgs:${orgIds.length}`,
      allowed: true,
    });

    return this.taskRepo.find({
      where: { organization: { id: In(orgIds) } as any },
      order: { order: 'ASC' },
    });
  }

  async create(user: JwtUser, dto: CreateTaskDto) {
  await this.denyIfViewer(user, 'TASK_CREATE', 'role:viewer');

  const task = this.taskRepo.create({
    title: dto.title,
    description: dto.description ?? '',
    category: dto.category,
    status: dto.status,
    order: dto.order ?? 0,
    organization: { id: user.orgId } as any,
    owner: { id: user.userId } as any,
  });

  const saved = await this.taskRepo.save(task);

  await this.audit.log({
    userId: user.userId,
    action: 'TASK_CREATE',
    resource: `task:${saved.id}`,
    allowed: true,
  });

  return saved;
}


  async update(user: JwtUser, id: string, dto: UpdateTaskDto) {
    await this.denyIfViewer(user, 'TASK_UPDATE', `task:${id}`);

    this.assertNotViewer(user, 'TASK_UPDATE');

    const orgIds = await this.scopedOrgIds(user);

    const task = await this.taskRepo.findOne({ where: { id } });
    if (!task) {
      await this.audit.log({
        userId: user.userId,
        action: 'TASK_UPDATE',
        resource: `task:${id}`,
        allowed: false,
      });
      throw new NotFoundException();
    }

    const taskOrgId = task.organization?.id;
    if (!taskOrgId || !orgIds.includes(taskOrgId)) {
      await this.audit.log({
        userId: user.userId,
        action: 'TASK_UPDATE',
        resource: `task:${id}`,
        allowed: false,
      });
      throw new ForbiddenException();
    }

    Object.assign(task, dto);
    const saved = await this.taskRepo.save(task);

    await this.audit.log({
      userId: user.userId,
      action: 'TASK_UPDATE',
      resource: `task:${id}`,
      allowed: true,
    });

    return saved;
  }

  async remove(user: JwtUser, id: string) {
    await this.denyIfViewer(user, 'TASK_DELETE', `task:${id}`);

    this.assertNotViewer(user, 'TASK_DELETE');

    const orgIds = await this.scopedOrgIds(user);

    const task = await this.taskRepo.findOne({ where: { id } });
    if (!task) {
      await this.audit.log({
        userId: user.userId,
        action: 'TASK_DELETE',
        resource: `task:${id}`,
        allowed: false,
      });
      throw new NotFoundException();
    }

    const taskOrgId = task.organization?.id;
    if (!taskOrgId || !orgIds.includes(taskOrgId)) {
      await this.audit.log({
        userId: user.userId,
        action: 'TASK_DELETE',
        resource: `task:${id}`,
        allowed: false,
      });
      throw new ForbiddenException();
    }

    await this.taskRepo.remove(task);

    await this.audit.log({
      userId: user.userId,
      action: 'TASK_DELETE',
      resource: `task:${id}`,
      allowed: true,
    });


    return { deleted: true };
  }

  private assertNotViewer(user: JwtUser, action: string) {
  if (user.role === Role.VIEWER) {
    this.audit.log({
      userId: user.userId,
      action,
      resource: 'role:viewer',
      allowed: false,
    });
    throw new ForbiddenException('Viewer cannot modify tasks');
  }
}

}
