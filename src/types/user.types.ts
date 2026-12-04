export interface IRegisterUserPayload {
  fullName: string;
  email: string;
  username: string;
  password: string;
}

export interface ILoginUserPayload {
  username?: string;
  email?: string;
  password: string;
}
