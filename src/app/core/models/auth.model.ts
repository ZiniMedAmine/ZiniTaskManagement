import { User } from './user.model';

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload extends AuthCredentials {
  fullName: string;
}

export interface AuthSession {
  token: string;
  user: User;
}
