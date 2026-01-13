<template>
    <view class="content">
        <image class="logo" src="/static/logo.png"></image>
        <view class="text-area">
            <text class="title" @click="a">{{ title }}</text>
        </view>
    </view>
</template>

<script>
import socketManager from '../../utils/wsManager';
export default {

    data() {
        return {
            socketOpen: false,
            title: 'Hello',
            username: '张三',       // 你的用户名
            messages: [],           // 消息列表
            text: ''                // 输入框
        }
    },

    onLoad() {
        // const url = `ws://127.0.0.1:8000/ws/chat?username=${this.username}`

        // // 条件编译：仅在微信小程序端使用这个 ws 地址（可做跨端判断）
        // // 注意：微信小程序必须在小程序后台加 wss 域名
        // // url 中可带 token： wss://example.com/ws?token=xxx

        // socketManager.init({
        // 	url,
        // 	onOpen: (res) => {
        // 		console.log('socket opened', res);
        // 	},
        // 	onMessage: (msg) => {
        // 		// msg.data 字符串或 Buffer
        // 		console.log('receive message', msg.data);
        // 	},
        // 	onClose: (res) => {
        // 		console.log('socket closed', res);
        // 	},
        // 	heartbeatInterval: 15000, // 15s
        // 	reconnectDelay: 3000
        // });

    },

    onUnload() {
        // socketManager.close();
    },

    methods: {
        // sendText() {
        // 	socketManager.send({ type: 'chat', content: 'hello from client' });
        // },
    }

}
</script>

<style>
.content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100vh;
    background-color: #f9f9f9;
}

.logo {
    height: 200rpx;
    width: 200rpx;
    margin-top: 200rpx;
    margin-left: auto;
    margin-right: auto;
    margin-bottom: 50rpx;
}

.text-area {
    display: flex;
    justify-content: center;
}

.title {
    font-size: 36rpx;
    color: #8f8f94;
}
</style>
