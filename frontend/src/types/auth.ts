export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: "traveler" | "approver";
}

export interface LoginResponse {
  token: string;
  user: UserDTO;
}
