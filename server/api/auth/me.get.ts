import { getFreshAuthUser } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  const user = await getFreshAuthUser(event)
  return { user }
})
