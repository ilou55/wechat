// common/env.js

const isDev =
    process.env.NODE_ENV === 'development'

export const ENV = {
    MODE: isDev ? 'development' : 'production',

    // HTTP 接口
    API_BASE_URL: isDev
        ? 'http://127.0.0.1:8000'
        : 'https://api.xxx.com',

    // WebSocket（小程序必须 wss）
    WS_URL: isDev
        ? 'ws://127.0.0.1:8000/ws/chat'
        : 'ws://127.0.0.1:8000/ws/chat',

    DEBUG: isDev
}
