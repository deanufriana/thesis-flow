declare module '#auth-utils' {
  interface User {
    id: string
    role: 'ADMIN' | 'LECTURER' | 'STUDENT'
  }
  interface UserSession {
    user?: User
  }
}

export {}
