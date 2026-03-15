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
            <view v-if="chatList.length > 0" v-for="(item, idx) in chatList" :key="idx" @click="goDetail(item)"
                class="chat-item">
                <MessageCard :avatar="item.avatar" :name="item.username" :time="formatTime(item.create_time)"
                    :location="item.rooms" :content="item.content" :images="item.mediaList" />
            </view>
            <view v-else class="empty-tip">
                暂时没有需求哦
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
                                {{ city.city }}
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
                    <textarea class="textarea" placeholder="请输入内容（500字以内）" maxlength="500" v-model="content"></textarea>
                </view>

            </view>
            <MediaUploader :max="3" @change="onUpload" />
            <!-- 确认 / 取消 按钮 -->
            <view class="button-row flex">
                <button class="confirm-btn" @click="confirmSend">确认</button>
            </view>
        </BasePopup>
    </view>
</template>

<script setup>
import { socketManager } from '@/utils/wsManager';
import { formatTime } from "@/utils/time"
import { login } from "@/api/login"
import { onMounted, onBeforeUnmount, computed, ref, watch } from 'vue'
import MessageCard from '@/components/messageCard.vue'
import BasePopup from '@/components/BasePopup/BasePopup.vue'
import MediaUploader from '@/components/MediaUploader/MediaUploader.vue'
import CityPicker from '@/components/CityPicker'
import { navigateTo } from "@/utils/route"
const showPopup = ref(false)

const city = ref({
    province: '全部',
    city: '全部'
})

const options = ['工商财务', '执照收转', '地址托管', '疑难业务', '资质办证', '金融牌照', '其他']
const selectedOption = ref(options[0])
const send_city = ref("")
const content = ref("")
const file = ref([])
// 搜索框值
const searchValue = ref('')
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

const goDetail = (item) => {

    navigateTo(`/pages/chatDetail/index?id=${item._id}&title=${item.f_type || ""}`)

}
// 确认选择
const confirmSend = () => {
    const f = file.value.map((f, index) => {
        if (f.status === "uploading") {
            console.log(f)
            uni.showToast({
                title: '图片在上传中',
                icon: 'none'
            })
        }
        if (f.status === "fail") {
            uni.showToast({
                title: '图片上传失败',
                icon: 'none'
            })
        }
        // 创建文件对象
        return {
            url: f.serverUrl,
            type: f.type,
        }
    })
    const data = {
        type: "send_msg",
        data: {
            f_type: selectedOption.value,
            goal_city: selectedCities.value,
            content: content.value.trim(),
            file: f
        }
    }
    socketManager.ws_send(data)
        .then(() => {
            uni.showToast({
                title: '发布成功',
                icon: 'success'
            })
            file.value = []
            content.value = ""
            selectedCities.value = []
            showPopup.value = false
            console.log('✅ 发送成功（服务端已确认）')

        })
        .catch(err => {
            uni.showToast({
                title: '发布失败',
                icon: 'error'
            })
        })
}

const onUpload = (list) => {
    // console.log('当前选择文件', list)
    file.value = list
}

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


onMounted(() => {
    //获取openid
    const openid = uni.getStorageSync('openid')
    if (!openid) {
        login()
    }

    const id = uni.getStorageSync('openid') || Date.now() + '_' + Math.random().toString(36).slice(2)

    socketManager.init({
        param: { "openid": id, city: city.value.city, province: city.value.province },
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
            height: 85rpx;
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
        padding: 10px;
        border-radius: 8px;

        .empty-tip {
            display: flex;
            justify-content: center;
            /* 水平居中 */
            align-items: center;
            /* 垂直居中 */
            height: 200px;
            /* 可根据页面高度调整 */
            font-size: 16px;
            /* 字体大小 */
            color: #999999;
            /* 字体颜色柔和 */
            background-color: #f5f5f5;
            /* 背景淡灰 */
            border-radius: 8px;
            /* 圆角 */
            margin: 10px;
            /* 四周间距 */
            text-align: center;
        }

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