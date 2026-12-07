
import { io } from 'socket.io-client'

const SOCKET_URL =
  import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, '') ||
  'http://192.168.29.202:5000'

export const connectSocket = () => {
  const token = localStorage.getItem('cc_token')

  if (!token) {
    throw new Error('Authentication token not found')
  }

  return io(SOCKET_URL, {
    auth: {
      token,
    },
    transports: ['websocket', 'polling'],
    autoConnect: true,
  })
}
