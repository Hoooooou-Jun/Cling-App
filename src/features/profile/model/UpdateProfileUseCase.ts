import { IUserRepository, UpdateProfileData } from "@entities/user";
import { inject, injectable } from "tsyringe";

@injectable()
export class UpdateProfileUseCase {
  constructor(
    @inject("UserRepository") private userRepository: IUserRepository,
  ) {}

  async execute(data: UpdateProfileData): Promise<void> {
    return this.userRepository.updateProfile(data);
  }
}
