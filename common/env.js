// common/env.js

const isDev =
    process.env.NODE_ENV === 'development'

const PRO_BASE_URL = "127.0.0.1:8000"
const DEV_BASE_URL = "effectiveness-nevada-communities-done.trycloudflare.com"
export const ENV = {
    MODE: isDev ? 'development' : 'production',


    // HTTP 接口
    API_BASE_URL: isDev
        ? `http://${PRO_BASE_URL}`
        : `https://${DEV_BASE_URL}`,

    // WebSocket（小程序必须 wss）
    WS_URL: isDev
        ? `ws://${PRO_BASE_URL}/ws/chat`
        : `wss://${DEV_BASE_URL}/ws/chat`,

    DEBUG: isDev
}
