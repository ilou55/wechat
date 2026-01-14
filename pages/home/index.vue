<template>
    <view class="home_page">
        <view class="flex between center search_container">
            <view class="search_bar flex center">
                <!-- 左侧搜索图标 -->
                <!-- <image class="search_icon" src="/images/search.png" mode="widthFix" /> -->
                <!-- 输入框 -->
                <input class="search_input" placeholder="请输入内容" />
            </view>
            <!-- 城市选择器 -->
            <div class="address">
                <view>
                    <CityPicker v-model="city"> </CityPicker>
                </view>
            </div>


            <!-- <div v-if="showPicker" class="picker-overlay" @click.self="showPicker = false">
                <div class="picker-box">
                    <div class="picker-header">
                        <button @click="cancelPicker">取消</button>
                        <button @click="confirmPicker">确定</button>
                    </div>
                    <div class="picker-body flex">
                
                        <ul class="picker-column">
                            <li v-for="(prov, i) in provinces" :key="prov" :class="{ active: i === provinceIndex }"
                                @click="provinceIndex = i; updateCities()">{{ prov }}</li>
                        </ul>
           
                        <ul class="picker-column">
                            <li v-for="(city, i) in cities" :key="city" :class="{ active: i === cityIndex }"
                                @click="cityIndex = i">{{ city }}</li>
                        </ul>
                    </div>
                </div>
            </div> -->

        </view>
        <view class="chat-page">
            <!-- 聊天消息列表 -->
            <view v-for="(item, idx) in chatList" :key="idx" class="chat-item">
                <!-- 时间分隔符 -->
                <template v-if="item.type === 'time'">
                    <view class="time-divider">{{ item.content }}</view>
                </template>

                <!-- 聊天内容项 -->
                <template v-else>
                    <view :class="['msg-box', item.isRight ? 'right-msg' : 'left-msg']">
                        <!-- 头像 -->
                        <img :src="item.avatar" class="avatar" alt="头像" />

                        <view class="msg-content-wrap">
                            <!-- 用户名+地区+时间 -->
                            <view v-if="!item.isRight" class="user-info">
                                <span class="username">{{ item.username }}</span>
                                <span class="area">({{ item.area }})</span>
                                <span class="time">{{ item.time }}</span>
                            </view>
                            <span v-else class="time">{{ item.time }}</span>

                            <!-- 文字内容 -->
                            <view :style="item.bgStyle" class="msg-text">
                                {{ item.content }}
                                <!-- 图片 -->
                                <view v-if="item.imgCount" class="img-group grid-3x2">
                                    <view class="img-item" v-for="i in item.imgCount" :key="i">
                                        <img :src="item.avatar" class="msg-img" />
                                    </view>
                                </view>

                                <!-- 视频 -->
                                <view v-if="item.video" class="video-wrap">
                                    <video :src="item.video" controls playsinline></video>
                                </view>
                            </view>
                        </view>
                    </view>
                </template>
            </view>
        </view>
        <!-- 底部固定栏 -->
        <view class="bottom-bar">
            <button class="btn" @tap="showPopup = true">发布我的需求</button>
        </view>
        <BasePopup v-model="showPopup" title="我的需求" height="60%">
            <view>
                <view class="popup-item" v-for="i in 5" :key="i">弹窗内容 {{ i }}</view>
            </view>
        </BasePopup>
    </view>
</template>

<script setup>
import socketManager from '../../utils/wsManager';
import { onMounted, onBeforeUnmount, ref } from 'vue'
import BasePopup from '../../components/BasePopup/BasePopup.vue'
import CityPicker from '@/components/CityPicker'


const showPopup = ref(false)
const city = ref("")

// 示例省市数据
const rawData = [
    { name: "天津市", children: [] },
    { name: "河北省", children: ["石家庄市", "唐山市", "秦皇岛市", "邯郸市"] },
    { name: "广东省", children: ["茂名", "广州", "深圳"] }
]

// 搜索框值
const searchValue = ref('')

// 显示选中城市
const selectedCity = ref('茂名')

// 控制选择器显示
const showPicker = ref(false)

// 省市数组
const provinces = ref([])
const cities = ref([])

// 当前选中索引
const provinceIndex = ref(0)
const cityIndex = ref(0)

onMounted(() => {
    provinces.value = rawData.map(p => p.name)
    const firstCities = rawData[0].children.length ? rawData[0].children : [rawData[0].name]
    cities.value = firstCities
    selectedCity.value = firstCities[0]
})

// 更新城市列表
function updateCities() {
    const citiesList = rawData[provinceIndex.value].children.length ? rawData[provinceIndex.value].children : [rawData[provinceIndex.value].name]
    cities.value = citiesList
    cityIndex.value = 0
}

// 点击取消
function cancelPicker() {
    showPicker.value = false
}

// 点击确定
function confirmPicker() {
    selectedCity.value = cities.value[cityIndex.value]
    showPicker.value = false
}


// 聊天数据（可根据实际需求替换头像URL）
const chatList = ref([
    {
        type: 'msg',
        avatar: "data:image/jpeg;base64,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",
        username: '刘总',
        area: '广东 茂名',
        time: '20:19',
        content: '代账\n南京市公司注册的，需要一个，价高勿扰。+v联系\n南京市公司注册的，需要一个，价高勿扰。+v联系\n南京市公司注册的，需要一个，价高勿扰。+v联系',
        bgStyle: '',
        imgCount: 6,
        isRight: false
    },
    {
        type: 'time',
        content: '11月20日'
    },
    {
        type: 'msg',
        avatar: "data:image/jpeg;base64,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",
        username: '刘总',
        time: '20:19',
        content: '代账\n南京市公司注册的，需要一个，价高勿扰。+v联系\n南京市公司注册的，需要一个，价高勿扰。+v联系',
        bgStyle: 'background: #00ff0033;', // 绿色背景
        imgCount: 4,
        isRight: true
    }
])

onMounted(() => {
    // const url = `ws://127.0.0.1:8000/ws/chat?username=this.usernam`
    // 条件编译：仅在微信小程序端使用这个 ws 地址（可做跨端判断）
    // 注意：微信小程序必须在小程序后台加 wss 域名
    // url 中可带 token： wss://example.com/ws?token=xxx

    socketManager.init({
        param: { "username": "刘小", city: "茂名" },
        onOpen: (res) => {
            console.log('socket opened', res);
        },
        onMessage: (msg) => {
            // msg.data 字符串或 Buffer
            console.log('receive message', msg.data);
        },
        onClose: (res) => {
            console.log('socket closed', res);
        },
        heartbeatInterval: 15000, // 15s
        reconnectDelay: 3000
    });
})

</script>

<style scoped lang="scss">
.home_page {
    padding-top: 12rpx;
    background: #f2f2f7;
    overflow-y: auto;
    height: 100vh;
    -webkit-overflow-scrolling: touch;

    .search_container {
        padding-top: 4rpx;
        padding: 0rpx 20rpx;

        .search_bar {
            flex: 9; 
            height: 80rpx;
            padding-left: 10rpx;
            background-color: #fff;
            border-radius: 110rpx; // 圆角，可以根据需要调整

            .search_icon {
                width: 40rpx;
                height: 40rpx;
                margin-right: 10rpx;
            }

            .search_input {
                flex: 1;
                border: none;
                font-size: 28rpx;
                height: 100%;
            }
        }


        .address {
            flex: 1; // 2份宽度
            min-width: 80rpx;
            max-width: 100rpx; // 最大宽度40rpx
            text-align: right;
        }
    }



    .bottom-bar {
        height: 100rpx;
        /* 底部高度 */
        background-color: #f2f2f7;
        border-top: 1rpx solid #eee;
        display: flex;
        justify-content: center;
        align-items: center;
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        z-index: 10;

        .btn {
            width: 90%;
            height: 75rpx;
            background-color: #fff;
            color: black;
            border-radius: 8rpx;
        }
    }

    .chat-page {
        margin-bottom: 90rpx;
        max-width: 420px;
        flex: 1;
        /* 占满剩余空间 */
        padding: 15px;
        border-radius: 8px;
    }
}



.chat-item {
    margin-bottom: 12px;
}

/* 时间分隔符 */
.time-divider {
    text-align: center;
    font-size: 12px;
    color: #999;
    margin: 10px 0;
}

/* 消息容器 */
.msg-box {
    display: flex;
    gap: 8px;
    align-items: flex-start;
}

.right-msg {
    flex-direction: row-reverse;
}

/* 头像 */
.avatar {
    width: 40px;
    height: 40px;
    border-radius: 4px;
    object-fit: cover;
}

/* 消息内容容器 */
.msg-content-wrap {
    max-width: 80%;
}

/* 用户信息+时间 */
.user-info {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    margin-bottom: 4px;
}

.username {
    font-weight: 500;
}

.area {
    color: #666;
}

.time {
    font-size: 12px;
    color: #999;
}

.right-msg .time {
    text-align: right;
    display: block;
    margin-bottom: 4px;
}

/* 文字内容 */
.msg-text {
    padding: 8px 12px;
    border-radius: 8px;
    background: #fff;
    white-space: pre-wrap;
    /* 保留换行 */
    font-size: 14px;
}

/* 图片组 */
.img-group {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
}

.img-group.grid-3x2 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
    margin-top: 8px;

    .img-item {
        position: relative;
        width: 100%;
        padding-top: 100%; // 高度 = 宽度 → 正方形
        overflow: hidden;
        border-radius: 6px;

        .msg-img {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
    }
}


.video-wrap {
    margin-top: 8px;
    width: 100%;
    border-radius: 8px;
    overflow: hidden;
}

.video-wrap video {
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
    background: #000;
}
</style>