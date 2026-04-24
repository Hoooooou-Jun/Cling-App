import { IUserRepository, User } from "@entities/user";
import { inject, injectable } from "tsyringe";

@injectable()
export class GetMeUseCase {
  constructor(
    @inject("UserRepository") private userRepository: IUserRepository,
  ) {}

  async execute(): Promise<User> {
    return this.userRepository.getMe();
  }
}
