import { Party } from "./Party";

export interface IPartyRepository {
  getParties(): Promise<Party[]>;
  getPartyById(id: string): Promise<Party>;
  createParty(
    data: Omit<Party, "id" | "currentMembers" | "createdAt">,
  ): Promise<Party>;
  joinParty(id: string): Promise<void>;
  leaveParty(id: string): Promise<void>;
}
