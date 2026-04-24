import {
  IUserRepository,
  UpdateProfileData,
} from "@entities/user/model/IUserRepository";
import { User } from "@entities/user/model/User";
import { injectable } from "tsyringe";

@injectable()
export class UserRepository implements IUserRepository {
  async getMe(): Promise<User> {
    // TODO: API 연동
    return new User(
      "user-001",
      "클링라이더",
      null,
      null,
      "인천광역시 부평구",
      null,
      "google",
      new Date().toISOString(),
      new Date().toISOString(),
    );
  }

  async updateProfile(data: UpdateProfileData): Promise<void> {
    // TODO: API 연동
    console.log("updateProfile", data);
  }

  async deleteAccount(): Promise<void> {
    // TODO: API 연동
    console.log("deleteAccount");
  }
}
