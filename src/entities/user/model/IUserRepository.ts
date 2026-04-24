import { User } from "./User";

export interface UpdateProfileData {
  nickname?: string;
  location?: string;
  bikeModel?: string;
  profileImageUrl?: string;
}

export interface IUserRepository {
  getMe(): Promise<User>;
  updateProfile(data: UpdateProfileData): Promise<void>;
  deleteAccount(): Promise<void>;
}
