export interface DBUser {
  id: number;
  name: string;
  email: string;
  password: string;

  is_admin: boolean;
}

export interface LinkedAccount {
  user_id: number;
  provider: string;
  account_id: string;
}

export interface ServerUser {
  data: string;
}

export interface Character {
  id: number;
  firstname: string;
  lastname: string;
}
