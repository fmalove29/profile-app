const authTokenKey = 'profile-app.jwt'

export function getAuthToken() {
  return window.localStorage.getItem(authTokenKey)
}

export function setAuthToken(token: string) {
  window.localStorage.setItem(authTokenKey, token)
}

export function clearAuthToken() {
  window.localStorage.removeItem(authTokenKey)
}

export function hasAuthToken() {
  return Boolean(getAuthToken())
}
