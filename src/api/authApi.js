import axios from 'axios'

const backendUrl = import.meta.env.VITE_BACKEND_URL?.trim()

if (!backendUrl) {
  throw new Error('VITE_BACKEND_URL must be set in the frontend environment.')
}

const parsedBackendUrl = new URL(backendUrl)

if (!['http:', 'https:'].includes(parsedBackendUrl.protocol)) {
  throw new Error('VITE_BACKEND_URL must use HTTP or HTTPS.')
}

const client = axios.create({
  baseURL: backendUrl.replace(/\/+$/, ''),
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

async function csrfHeaders() {
  const { data } = await client.get('/auth/csrf')
  return { 'x-csrf-token': data.csrfToken }
}

export const authApi = {
  register: (input) => client.post('/auth/register', input),
  login: async ({ email, password }) => {
    const headers = await csrfHeaders()
    return client.post('/auth/login', { email, password }, { headers })
  },
  forgotPassword: (input) => client.post('/auth/forgot-password', input),
  resendVerification: (input) => client.post('/auth/resend-verification', input),
  verifyResetOtp: (input) => client.post('/auth/verify-reset-otp', input),
  resetPassword: (input) => client.post('/auth/reset-password', input),
  verifyEmail: (input) => client.post('/auth/verify-email', input),
  logout: async () => {
    const headers = await csrfHeaders()
    return client.post('/auth/logout', {}, { headers })
  },
  me: () => client.get('/auth/me'),
}

export function getErrorMessage(error) {
  if (!error.response) {
    return 'Unable to reach the ZEVORAH service. Check your connection and try again.'
  }

  const message = error.response.data?.message
  if (Array.isArray(message)) return message.join(' ')
  if (typeof message === 'string') return message
  return 'Something went wrong. Please try again.'
}
