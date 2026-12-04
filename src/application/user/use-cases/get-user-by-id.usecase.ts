import type { IUserRepository } from "../../../domain/user/repositories/user.repository.js";
import type { UserOutput } from "../dtos/user.output.js";

export class GetUserByIdUseCase {
  constructor(private readonly users: IUserRepository) {}

  async execute(id: string): Promise<UserOutput | null> {
    const user = await this.users.findById(id);
    return user ? { id: user.id, fullName: user.fullName } : null;
  }
}
