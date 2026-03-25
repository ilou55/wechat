// common/env.js

const isDev = false
// const isDev = true

const PRO_BASE_URL = "dev.qishunyi.com"
const DEV_BASE_URL = "127.0.0.1:8000"
export const ENV = {
    MODE: isDev ? 'development' : 'production',


    // HTTP 接口
    API_BASE_URL: isDev
        ? `https://${PRO_BASE_URL}`
        : `http://${DEV_BASE_URL}`,

    // WebSocket（小程序必须 wss）
    WS_URL: isDev
        ? `wss://${PRO_BASE_URL}/ws/chat`
        : `ws://${DEV_BASE_URL}/ws/chat`,

    DEBUG: isDev
}
