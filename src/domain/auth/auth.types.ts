export interface AuthSession {
  token: string
  expiresAt?: string | null
  userId?: string | null
  email?: string | null
}

export interface LoginCredentials {
  email: string | null
  password: string | null
}

export interface RegisterOwnerCommand {
  email: string | null
  password: string | null
  firstName: string | null
  lastName: string | null
}

export interface RegisterResult {
  success: boolean
  session: AuthSession | null
}
