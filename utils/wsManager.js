// utils/socket.js
import { ENV } from '@/common/env'

let socketTask = null
let reconnectTimer = null
let heartbeatTimer = null
let lockReconnect = false

const HEARTBEAT_INTERVAL = 10000
const RECONNECT_DELAY = 3000
const HEARTBEAT_TIMEOUT = 30000

class SocketManager {
    constructor() {

        this.baseUrl = ENV.WS_URL

        // 状态机
        this.isOpen = false        // API 层 open
        this.isConnected = false  // 业务层 connected（真正连上）
        this.manualClose = false

        this.lastPongTime = 0
        this.messageQueue = []

        // 回调
        this.onOpenCallback = null
        this.onMessageCallback = null
        this.onCloseCallback = null

        this.pendingAcks = {}
        this.ACK_TIMEOUT = 5000
    }

    init({ param, onOpen, onMessage, onClose }) {
        this.url = buildWSUrl(this.baseUrl, param)
        this.onOpenCallback = onOpen
        this.onMessageCallback = onMessage
        this.onCloseCallback = onClose
        this.connect()
    }

    /* ================== 连接 ================== */

    connect() {
        if (!this.url) return
        if (socketTask || lockReconnect) return

        console.log('[WS] connect →', this.url)

        socketTask = uni.connectSocket({
            url: this.url,
            success() {
                console.log('socket connected')
            },
            fail: err => {
                console.error('[WS] connect fail', err)
                this._safeReconnect()
            }
        })

        socketTask.onOpen(() => {
            // ⚠️ 注意：这里只代表 socket 创建成功
            this.isOpen = true
            console.log('[WS] api open')
        })

        socketTask.onMessage(msg => {
            let data = msg.data
            if (typeof data === 'string') {
                try { data = JSON.parse(data) } catch { }
            }

            // ✅ 第一次收到任何合法消息，才算真正连上
            if (!this.isConnected) {
                this._markConnected()
            }

            // 心跳 pong
            if (data?.type === 'pong') {
                this.lastPongTime = Date.now()
                return
            }

            // ✅ ACK 处理
            if (data?.type === 'ack' && data.msg_id) {
                const pending = this.pendingAcks[data.msg_id]
                if (pending) {
                    clearTimeout(pending.timer)
                    pending.resolve(data)
                    delete this.pendingAcks[data.msg_id]
                }
                return
            }


            this.onMessageCallback?.(data)
        })

        socketTask.onClose(res => {
            console.warn('[WS] socket close', res)
            this._handleAbnormalClose(res)
        })

        socketTask.onError(err => {
            console.warn('[WS] socket error', err)
            this._handleAbnormalClose()
        })
    }

    /* ================== 发送 ================== */

    ws_send(data) {
        const msg_id = Date.now() + '_' + Math.random().toString(36).slice(2)

        const payload = JSON.stringify({
            ...data,
            msg_id
        })

        return new Promise((resolve, reject) => {
            // 记录 ack
            this.pendingAcks[msg_id] = {
                resolve,
                reject,
                timer: setTimeout(() => {
                    delete this.pendingAcks[msg_id]
                    reject(new Error('ws_send timeout'))
                }, this.ACK_TIMEOUT)
            }

            // 发送 or 入队
            if (this.isConnected && socketTask) {
                socketTask.send({
                    data: payload,
                    fail: () => {
                        clearTimeout(this.pendingAcks[msg_id].timer)
                        delete this.pendingAcks[msg_id]
                        reject(new Error('socket send fail'))
                    }
                })
            } else {
                this.messageQueue.push(payload)
            }
        })
    }

    /* ================== 关闭 ================== */

    close(reason = 'manual close') {
        this.manualClose = true
        this._stopHeartbeat()

        // 🔥 关键：只有真正连上过，才允许 closeSocket
        if (socketTask && this.isConnected) {
            socketTask.onClose({
                code: 1000,
                reason
            })
        }

        this._resetState()
    }

    /* ================== 内部逻辑 ================== */

    _markConnected() {
        this.isConnected = true
        this.lastPongTime = Date.now()
        console.log('[WS] connected')

        this._flushQueue()
        this._startHeartbeat()
        this.onOpenCallback?.()
    }

    _handleAbnormalClose(res) {
        this._stopHeartbeat()

        const wasManual = this.manualClose
        this._resetState()

        this.onCloseCallback?.(res)

        // ✅ 非人为关闭才重连
        if (!wasManual) {
            this._safeReconnect()
        }
    }

    _safeReconnect() {
        if (lockReconnect) return
        lockReconnect = true

        clearTimeout(reconnectTimer)
        reconnectTimer = setTimeout(() => {
            console.log('[WS] reconnecting...')
            lockReconnect = false
            this.connect()
        }, RECONNECT_DELAY)
    }

    _startHeartbeat() {
        this._stopHeartbeat()
        heartbeatTimer = setInterval(() => {
            if (!this.isConnected || !socketTask) return

            if (Date.now() - this.lastPongTime > HEARTBEAT_TIMEOUT) {
                console.warn('[WS] heartbeat timeout')
                // ⚠️ 异常态：不要 closeSocket
                this._handleAbnormalClose()
                return
            }

            socketTask.send({
                data: JSON.stringify({ type: 'ping', t: Date.now() })
            })
        }, HEARTBEAT_INTERVAL)
    }

    _stopHeartbeat() {
        if (heartbeatTimer) {
            clearInterval(heartbeatTimer)
            heartbeatTimer = null
        }
    }

    _flushQueue() {
        while (this.messageQueue.length && this.isConnected) {
            if (!socketTask) return
            socketTask.send({ data: this.messageQueue.shift() })
        }
    }

    _resetState() {
        socketTask = null
        this.isOpen = false
        this.isConnected = false
        this.manualClose = false
    }
}

/* ================== 工具 ================== */

function buildWSUrl(url, param = {}) {
    const keys = Object.keys(param || {})
    if (!keys.length) return url

    // const query = keys
    //     .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(param[k])}`)
    //     .join('&')

    const query = keys
        .map(k => {
            let v = param[k]

            // ✅ 如果是对象，转 JSON
            if (typeof v === 'object' && v !== null) {
                v = JSON.stringify(v)
            }

            return `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`
        })
        .join('&')
    return url.includes('?') ? `${url}&${query}` : `${url}?${query}`
}

const socketManager = new SocketManager()

export {
    socketManager,

}
