declare module '#auth-utils' {
  interface User {
    id: string
    role: 'ADMIN' | 'DOSEN' | 'MAHASISWA'
  }
  interface UserSession {
    user?: User
  }
}

export {}
