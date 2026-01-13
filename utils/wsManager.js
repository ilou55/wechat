// utils/socket.js

import { ENV } from '@/common/env'

// console.log(ENV.API_BASE_URL)
console.log(ENV.WS_URL)



let socketTask = null;
let lockReconnect = false;
let heartbeatTimer = null;
let reconnectTimer = null;

const DEFAULT_HEARTBEAT_INTERVAL = 10000; // 10s 可根据后端调整
const DEFAULT_RECONNECT_DELAY = 3000;

class SocketManager {
    constructor() {
        this.url = ENV.WS_URL;
        this.isConnected = false;
        this.messageQueue = []; // 连接前/重连期间待发送消息缓存
        this.onMessageCallback = null;
        this.onOpenCallback = null;
        this.onCloseCallback = null;
        this.heartbeatInterval = DEFAULT_HEARTBEAT_INTERVAL;
        this.reconnectDelay = DEFAULT_RECONNECT_DELAY;
        this.lastPongTime = 0;
    }

    init({ param, onMessage, onOpen, onClose, heartbeatInterval, reconnectDelay }) {
        this.url = buildWSUrl(this.url, param)
        if (onMessage) this.onMessageCallback = onMessage;
        if (onOpen) this.onOpenCallback = onOpen;
        if (onClose) this.onCloseCallback = onClose;
        if (heartbeatInterval) this.heartbeatInterval = heartbeatInterval;
        if (reconnectDelay) this.reconnectDelay = reconnectDelay;

        this.connect();
    }

    connect() {
        if (!this.url) return;
        // 防止重复创建
        if (this.isConnected || socketTask) return;

        // 小程序/uni-app 连接
        // 可把 token 放在 query 或者在协议里（视后端支持）
        socketTask = uni.connectSocket({
            url: this.url,
            // header: { 'content-type': 'application/json' }, // 微信小程序可传 header（但以官方文档为准）
            success: () => {
                // console.log('connectSocket called');
            },
            fail: (err) => {
                console.error('connectSocket fail', err);
                this.reconnect();
            }
        });

        // 绑定事件
        uni.onSocketOpen((res) => {
            this.isConnected = true;
            lockReconnect = false;
            this.lastPongTime = Date.now();
            console.log('WebSocket open', res);
            this._flushQueue();
            this._startHeartbeat();
            if (typeof this.onOpenCallback === 'function') this.onOpenCallback(res);
        });

        uni.onSocketError((err) => {
            console.error('WebSocket error', err);
            this.isConnected = false;
            this._stopHeartbeat();
            this.reconnect();
        });

        uni.onSocketMessage((msg) => {
            // console.log(msg)
            let data = msg.data;

            try {
                if (typeof data === 'string') {
                    data = JSON.parse(data);
                }
            } catch (e) {
                console.warn('socket message parse error', e);
            }

            // ⭐ 处理 pong
            if (data && data.type === 'pong') {
                this.lastPongTime = data.t || Date.now();
                return; // ping 不再往业务层抛
            }

            // 业务消息
            if (typeof this.onMessageCallback === 'function') {
                this.onMessageCallback(data);
            } else {
                console.log('socket message', data);
            }


        });

        uni.onSocketClose((res) => {
            console.warn('WebSocket close', res);
            this.isConnected = false;
            this._stopHeartbeat();
            if (typeof this.onCloseCallback === 'function') this.onCloseCallback(res);
            this.reconnect();
        });
    }

    // 发送消息（会在未连接时入队）
    send(data) {
        const payload = typeof data === 'string' ? data : JSON.stringify(data);
        if (this.isConnected) {
            uni.sendSocketMessage({
                data: payload,
                success: () => { /* 可加回调 */ },
                fail: (err) => {
                    console.error('sendSocketMessage fail', err);
                    // 如果发送失败可以重试或入队
                    this.messageQueue.push(payload);
                }
            });
        } else {
            this.messageQueue.push(payload);
        }
    }

    // 清空并发送队列
    _flushQueue() {
        while (this.messageQueue.length && this.isConnected) {
            const msg = this.messageQueue.shift();
            this.send(msg);
        }
    }

    // 关闭
    close() {
        this._stopHeartbeat();
        if (socketTask) {
            uni.closeSocket({
                success: () => {
                    console.log('closeSocket success');
                }
            });
        }
        socketTask = null;
        this.isConnected = false;
    }

    // 重连（带锁，避免大量并发重连）
    reconnect() {
        if (lockReconnect) return;
        lockReconnect = true;
        this._stopHeartbeat();
        clearTimeout(reconnectTimer);
        reconnectTimer = setTimeout(() => {
            console.log('WebSocket reconnecting...');
            socketTask = null;
            this.isConnected = false;
            this.connect();
            lockReconnect = false;
        }, this.reconnectDelay);
    }

    // 心跳
    _startHeartbeat() {
        this._stopHeartbeat();
        heartbeatTimer = setInterval(() => {
            if (!this.isConnected) return;

            // 超过 30 秒没收到 pong，主动断开重连
            if (Date.now() - this.lastPongTime > 30000) {
                console.warn('heartbeat timeout, reconnect');
                this.close();
                this.reconnect();
                return;
            }

            uni.sendSocketMessage({
                data: JSON.stringify({ type: 'ping', t: Date.now() })
            });
        }, this.heartbeatInterval);
    }


    _stopHeartbeat() {
        if (heartbeatTimer) {
            clearInterval(heartbeatTimer);
            heartbeatTimer = null;
        }
    }
}


function buildWSUrl(url, param = {}) {
    if (!param || Object.keys(param).length === 0) {
        return url
    }

    const query = Object.keys(param)
        .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(param[key])}`)
        .join('&')

    return url.includes('?')
        ? `${url}&${query}`
        : `${url}?${query}`
}

const socketManager = new SocketManager();
export default socketManager;
