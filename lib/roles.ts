export type Role = "member" | "moderator" | "admin";

// what people see; the keys are what gets stored
export const ROLES: Record<Role, string> = { member: "Thành viên", moderator: "Điều hành viên", admin: "Quản trị viên" };
