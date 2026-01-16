<template>
    <view class="home_page">

        <view class="flex between center search_container">
            <view class="search_bar flex center between ">
                <!-- 输入框 -->
                <input class="search_input" placeholder="请输入内容" />
                <!-- 搜索图标 -->
                <image class="search_icon" src="/static/icon/search.png" mode="widthFix" />
            </view>
            <!-- 城市选择器 -->
            <view class="address">
                <CityPicker v-model="city"> </CityPicker>
            </view>
        </view>

        <view class="chat-page">
            <!-- 聊天消息列表 -->
            <view v-for="(item, idx) in chatList" :key="idx" class="chat-item">
                <!-- 时间分隔符 -->
                <template v-if="item.type === 'time'">
                    <view class="time-viewider">{{ item.content }}</view>
                </template>

                <!-- 聊天内容项 -->
                <template v-else>
                    <view :class="['msg-box', item.isRight ? 'right-msg' : 'left-msg']">
                        <!-- 头像 -->
                        <img :src="item.avatar" class="avatar" alt="头像" />

                        <view class="flex flex-col msg-content-wrap">
                            <!-- 用户名+地区+时间 -->
                            <view v-if="!item.isRight" class="user-info">
                                <span class="username">{{ item.username }}</span>
                                <span class="area">{{ item.area ? `(${item.area})` : "" }}</span>
                                <span class="time">{{ item.time }}</span>
                            </view>
                            <span v-else class="time">{{ item.time }}</span>

                            <!-- 文字内容 -->
                            <view :style="item.bgStyle" class="msg-text">
                                {{ item.content }}

                                <!-- 媒体混合区 -->
                                <view v-if="item.mediaList && item.mediaList.length" class="media-group grid-3x2">
                                    <view class="media-item" v-for="(m, index) in item.mediaList" :key="index">
                                        <!-- 图片 -->
                                        <image v-if="m.type === 'image'" :src="m.url" mode="aspectFill" class="msg-img"
                                            @click="previewImage(item.mediaList, index)" />


                                        <!-- 视频 -->
                                        <video v-else-if="m.type === 'video'" :src="m.url" controls playsinline
                                            class="msg-video"> </video>

                                    </view>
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
        <BasePopup v-model="showPopup" title="发布需求" height="60%">
            <view>
                <!-- Picker -->
                <view class="line-input align-center">
                    <view class="label ">分类</view>
                    <picker mode="selector" :range="options" @change="onPickerChange" class="picker-input">
                        <view class="picker-inner">{{ selectedOption }}</view>
                    </picker>
                </view>
                <view class="line-input">
                    <view class="label">发送到</view>

                    <!-- 显示已选择城市标签 -->
                    <CityPicker v-model="send_city">
                        <view class="tags">
                            <view v-for="(city, index) in selectedCities" :key="city" class="tag">
                                {{ city }}
                                <text class="tag-delete" @click.stop="removeCity(index)">×</text>
                            </view>
                            <!-- 选择城市按钮，未满5个才显示 -->
                            <view v-if="selectedCities.length < 5" class="picker-input">
                                <view class="picker-inner">选择城市</view>
                            </view>
                        </view>
                    </CityPicker>

                </view>

                <!-- Textarea -->
                <view class="line-input">
                    <view class="label">内容</view>
                    <textarea class="textarea" placeholder="请输入内容（500字以内）" maxlength="500" v-model="value"></textarea>
                </view>

            </view>
            <MediaUploader :max="3" @change="onChange" />
            <!-- 确认 / 取消 按钮 -->
            <view class="button-row flex">
                <button class="confirm-btn" @click="confirmSelection">确认</button>
            </view>
        </BasePopup>
    </view>
</template>

<script setup>
import socketManager from '@/utils/wsManager';
import { onMounted, onBeforeUnmount, computed, ref, watch } from 'vue'
import BasePopup from '@/components/BasePopup/BasePopup.vue'
import MediaUploader from '@/components/MediaUploader/MediaUploader.vue'
import CityPicker from '@/components/CityPicker'

const showPopup = ref(false)
const city = ref("")

const send_city = ref("")
// 监听变化
watch(send_city, (newVal, oldVal) => {
    console.log('城市变化了:', newVal)
    if (selectedCities.value.length >= 5) {
        uni.showToast({
            title: '最多选择5个城市',
            icon: 'none',
            duration: 1500
        })
        return  // 阻止继续添加
    }
    if (selectedCities.value.includes(newVal)) {
        uni.showToast({
            title: '该城市已选择过',
            icon: 'none',   // none 表示纯文字
            duration: 1500
        })
        return
    }

    if (newVal && !selectedCities.value.includes(newVal)) {
        selectedCities.value.push(newVal)
    }
})

// 确认选择
const confirmSelection = () => {
    // 这里可以执行提交逻辑，比如打印或者发请求
    console.log('已选择城市：', selectedCities.value.join(', '))
    // 可以关闭弹窗或提示成功
    uni.showToast({
        title: '已确认',
        icon: 'success'
    })
}
// 搜索框值
const searchValue = ref('')
const onChange = (list) => {
    console.log('当前选择文件', list)
    // list: [{url, type:image|video}]
}

const options = ['工商财务', '执照收转', '地址托管', '疑难业务', '资质办证', '金融牌照', '其他']
const selectedOption = ref(options[0])

const onPickerChange = (e) => {
    selectedOption.value = options[e.detail.value]
}

// 已选择城市列表
const selectedCities = ref([])

// 删除已选择城市
const removeCity = (index) => {
    selectedCities.value.splice(index, 1)
}

// 聊天数据
const chatList = ref([])

/* 图片预览 */
const previewImage = (list, index) => {
    const imgs = list
        .filter(i => i.type === 'image')
        .map(i => i.url)

    // 当前点击的是第几个图片
    const current = imgs.indexOf(list[index].url)

    uni.previewImage({
        urls: imgs,
        current: imgs[current]
    })
}

onMounted(() => {
    // login()
    socketManager.init({
        param: { "user_id": "刘小", city: "茂名" },
        onOpen: (res) => {
            console.log('socket opened', res);
        },
        onMessage: (msg) => {
            // msg.data 字符串或 Buffer
            console.log('receive message', msg);
            // chatList.value = msg.data
            if (msg.type == "join") {
                chatList.value = msg.data
            } else if (msg.type == "new_info") {
                chatList.value.unshift(msg.data)
            }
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
            // margin: 0 20rpx;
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

        /* 时间分隔符 */
        .time-viewider {
            text-align: center;
            font-size: 12px;
            color: #999;
            margin: 10px 0;
        }

        .chat-item {
            margin-bottom: 12px;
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
            flex: 1;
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
    }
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

.media-group {
    display: flex;
    flex-wrap: wrap;
    margin-top: 10rpx;
}

.media-item {
    width: 30%;
    margin: 1%;

    .msg-img,
    .msg-video {
        // position: absolute;
        // inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        width: 100%;
        height: 200rpx;
        border-radius: 8rpx;
        // object-fit: cover;
    }
}

.line-input {
    display: flex;
    padding: 10px;
    border-bottom: 1px solid #ccc;

    .label {
        width: 60px;
        /* 标签统一宽度 */
        font-size: 16px;
        color: #333;
    }

    /* picker 样式 */
    .picker-input {
        flex: 1;
        height: 32px;
        border: 1px solid #ccc;
        border-radius: 4px;
        justify-content: center;
        padding: 0 8px;
    }

    .picker-inner {
        font-size: 16px;
        line-height: 32px;
        color: #333;
    }

    /* textarea 样式 */
    .textarea {
        flex: 1;
        min-height: 100px;
        padding: 8px;
        font-size: 16px;
        border: 1px solid #ccc;
        border-radius: 4px;
        resize: none;
        line-height: 1.5;
    }

    /* 标签容器 */
    .tags {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
        flex: 1;

        /* 单个城市标签 */
        .tag {
            display: flex;
            align-items: center;
            background-color: #e0f0ff;
            padding: 3px 8px;
            border-radius: 12px;
            font-size: 14px;
        }

        /* 标签删除按钮 */
        .tag-delete {
            margin-left: 5px;
            color: #f33;
            font-weight: bold;
            cursor: pointer;
        }
    }

}

/* 按钮行 */
.button-row {
    justify-content: flex-end;
    padding: 15px 10px;
    gap: 10px;

    .confirm-btn {
        background-color: #007aff;
        color: #fff;
        border: none;
        padding: 6px 90px;
        border-radius: 4px;
        font-size: 16px;
    }
}
</style>