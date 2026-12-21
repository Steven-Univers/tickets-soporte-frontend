import axios from 'axios'
import { API_BASE_URL } from '../config/env'

/** Cliente sin JWT. Lo usan las vistas públicas, como la encuesta del cliente. */
export const publicApiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20_000,
  headers: {
    Accept: 'application/json',
  },
})
