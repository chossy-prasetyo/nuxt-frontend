export default defineNuxtRouteMiddleware((to, from) =>
{
  const userToken = useCookie('user_token')
  const publicRoutes = ['/login', '/register']
  const isPublic = publicRoutes.includes(to.path)

  if (isPublic && userToken.value) {
    return navigateTo('/customers')
  }

  if (! isPublic && ! userToken.value) {
    return navigateTo('/login')
  }
})
