import {
  AUTH_PROVIDERS,
  USER_ROLES,
  type AuthProvider,
  type UserRole
} from "../../common/types/enums.js";

export { AUTH_PROVIDERS, USER_ROLES };
export type { AuthProvider, UserRole };

export type UserSafeDto = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  provider: AuthProvider;
  createdAt: Date;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type AuthSession = {
  userId: string;
  tokenId: string;
  createdAt: string;
};

export type AccessTokenPayload = {
  sub: string;
  role: UserRole;
  tokenId: string;
  type: "access";
};

export type RefreshTokenPayload = {
  sub: string;
  tokenId: string;
  type: "refresh";
};

export type AuthUser = {
  id: string;
  role: UserRole;
};
