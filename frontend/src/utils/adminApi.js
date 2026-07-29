import axios from 'axios'

const API_BASE_URL = 'http://localhost:5000/api/v1'
const AUTH_STORAGE_KEY = 'pocket-buddy-admin-auth'

export const getStoredAuth = () => {
    const storedValue = localStorage.getItem(AUTH_STORAGE_KEY)

    if (!storedValue) {
        return null
    }

    try {
        const parsedValue = JSON.parse(storedValue)

        if (!parsedValue?.token) {
            localStorage.removeItem(AUTH_STORAGE_KEY)
            sessionStorage.removeItem(AUTH_STORAGE_KEY)
            return null
        }

        return parsedValue
    } catch (error) {
        localStorage.removeItem(AUTH_STORAGE_KEY)
        sessionStorage.removeItem(AUTH_STORAGE_KEY)
        return null
    }
}

export const clearStoredAuth = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    sessionStorage.removeItem(AUTH_STORAGE_KEY)
}

export const createAuthorizedClient = (token) => {
    const client = axios.create({
        baseURL: API_BASE_URL,
    })

    client.interceptors.request.use((config) => {
        const nextConfig = { ...config }

        if (token) {
            nextConfig.headers = {
                ...nextConfig.headers,
                Authorization: `Bearer ${token}`,
                'x-auth-token': token,
            }
        }

        return nextConfig
    })

    return client
}

export const getAuthenticatedClient = () => {
    const auth = getStoredAuth()
    return createAuthorizedClient(auth?.token)
}

export const api = axios.create({
    baseURL: API_BASE_URL,
})

export { API_BASE_URL, AUTH_STORAGE_KEY }
