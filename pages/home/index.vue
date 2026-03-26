<template>
    <view class="home_page">

        <view class="flex between center search_container">
            <!-- 搜索栏 -->
            <view style="flex: 9;">
                <SearchBar v-model="keyword" placeholder="搜索关键内容" @search="onSearch" />
            </view>

            <!-- 城市选择器 -->
            <view class="address">
                <CityPicker v-model="region" />
            </view>
        </view>

        <view class="chat-page">
            <!-- 聊天消息列表 -->
            <view v-if="isSearching" v-for="(item, idx) in serachList" :key="idx" @click="goDetail(item)"
                class="chat-item">
                <MessageCard :avatar="item.avatar" :keyword="keyword" :name="item.username"
                    :time="formatTime(item.create_time)" :location="(item.rooms || []).filter(r => r.trim() !== '全国')"
                    :title="item.f_type" :content="item.content" :images="item.mediaList" />
            </view>
            <view v-else-if="chatList.length > 0" v-for="(item, id) in chatList" :key="id" @click="goDetail(item)"
                class="chat-item">
                <MessageCard :avatar="item.avatar" :name="item.username" :time="formatTime(item.create_time)"
                    :location="(item.rooms || []).filter(r => r.trim() !== '全国')" :title="item.f_type"
                    :content="item.content" :images="item.mediaList" />
            </view>
            <view v-else class="empty-tip">
                暂时没有需求哦
            </view>
            <!-- 👇 加这个 -->
            <view ref="bottomMarker" id="bottomMarker"></view>
            <view v-if="loading" class="loading">加载中...</view>
            <view v-if="noMore" class="no-more">--没有更多了--</view>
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
                                {{ city[1] }}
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
            <MediaUploader :max="3" v-model="fileList" />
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
import { onMounted, onBeforeUnmount, computed, nextTick, ref, watch } from 'vue'
import MessageCard from '@/components/messageCard.vue'
import BasePopup from '@/components/BasePopup/BasePopup.vue'
import MediaUploader from '@/components/MediaUploader/MediaUploader.vue'
import CityPicker from '@/components/CityPicker'
import { navigateTo } from "@/utils/route"
import { SearchBar } from "@/components/ui/SearchBar"
import { request } from '../../api/request';

const keyword = ref('')
const serachList = ref([])
const isSearching = computed(() => !!keyword.value)
const searchPage = ref(1)
const searchNoMore = ref(false)

const onSearch = (val) => {
    keyword.value = val

    // 重置
    serachList.value = []
    searchPage.value = 1
    searchNoMore.value = false

    fetchSearch()
}


const fetchSearch = () => {
    if (loading.value || searchNoMore.value) return

    loading.value = true

    request("/search/chat", {
        params: {
            page: searchPage.value,
            pageSize: pageSize.value,
            keyword: keyword.value
        }
    }).then((res) => {
        if (res.success) {
            const list = res.data

            serachList.value.push(...list)

            if (list.length < pageSize.value) {
                searchNoMore.value = true
            } else {
                searchPage.value++
            }
        }
    }).finally(() => {
        loading.value = false
    })
}




const region = ref(["全国", "全国", "全国"])
const fileList = ref([])
const showPopup = ref(false)  // 控制弹窗显示
const options = ['工商财务', '执照收转', '地址托管', '疑难业务', '资质办证', '金融牌照', '其他']
const selectedOption = ref(options[0])
const send_city = ref("")
const content = ref("")
const loading = ref(false)
const noMore = ref(false)
const page = ref(1)
const pageSize = ref(10)
let observer = null


const getList = async () => {
    if (loading.value || noMore.value || page.value == 1) return
    loading.value = true
    const data = {
        type: "loading_msg",
        data: {
            page: page.value,
            pageSize: pageSize.value,
            city: region.value[1],
            district: region.value[2]
        }
    }
    socketManager.ws_send(data)
        .then((res) => {
            // console.log(res, "more")
            loading.value = false
            page.value++
        })
        .catch(err => {
            console.log(err)
            noMore.value = true
            // uni.showToast({
            //     title: '',
            //     icon: 'error'
            // })
        })
}

onMounted(() => {
    // 等 DOM 渲染完再绑定
    nextTick(() => {
        observer = uni.createIntersectionObserver()
        // observer.relativeToViewport().observe('#bottomMarker', (res) => {
        //     // console.log('元素进入屏幕', res)
        //     if (res.intersectionRatio > 0) {
        //         getList()
        //         // console.log('触发刷新')
        //     }
        // })
        observer.relativeToViewport().observe('#bottomMarker', (res) => {
            if (res.intersectionRatio > 0) {
                if (isSearching.value) {
                    // 🟡 搜索分页
                    fetchSearch()
                } else {
                    // 🔵 正常WS分页
                    getList()
                }
            }
        })
    })
})

watch(keyword, (val) => {
    if (!val) {
        serachList.value = []
        searchPage.value = 1
        searchNoMore.value = false
    }
})

onBeforeUnmount(() => {
    observer.disconnect && observer.disconnect()
})

// 监听变化选择城市变化
watch(send_city, (newVal, oldVal) => {
    // console.log('城市变化了:', newVal)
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
    // console.log(fileList.value)
    // 1️⃣ 先检查状态
    const hasUploading = fileList.value.some(f => f.status === 'uploading')
    if (hasUploading) {
        uni.showToast({
            title: '图片还在上传中',
            icon: 'none'
        })
        return
    }

    const hasFail = fileList.value.some(f => f.status === 'fail')
    if (hasFail) {
        uni.showToast({
            title: '图片上传失败',
            icon: 'none'
        })
        return
    }

    // 2️⃣ 再生成数据
    const f = fileList.value.map(f => ({
        url: f.serverUrl,
        type: f.type,
    }))

    // if (!content.value || !content.value.trim()) {
    //     uni.showToast({
    //         title: '内容不能为空',
    //         icon: 'none'
    //     })
    //     return
    // }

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
            content.value = ""
            selectedCities.value = []
            fileList.value = []
            showPopup.value = false
            // console.log('✅ 发送成功（服务端已确认）')

        })
        .catch(err => {
            uni.showToast({
                title: '发布失败',
                icon: 'error'
            })
        })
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
    const userStr = uni.getStorageSync("userInfo") || '{}'
    const userInfo = JSON.parse(userStr)
    region.value = ["", userInfo?.city || "", userInfo?.district || ""]

    const id = uni.getStorageSync('openid') || Date.now() + '_' + Math.random().toString(36).slice(2)

    socketManager.init({
        param: { "openid": id, city: region.value[1], district: region.value[2] },
        onOpen: (res) => {
            // console.log('socket opened', res);
        },
        onMessage: (msg) => {
            // msg.data 字符串或 Buffer
            // console.log('receive message', msg);
            // chatList.value = msg.data
            if (msg.type == "join") {
                chatList.value = msg.data
                if (msg.data.length < pageSize.value) {
                    noMore.value = true
                }
            } else if (msg.type == "new_info") {
                chatList.value.unshift(msg.data)
            } else if (msg.type == "more_info") {
                // console.log(msg.data)
                chatList.value.push(...msg.data)
                if (msg.data.length < pageSize.value) {
                    noMore.value = true
                }
            }
        },
        onClose: (res) => {
            console.log('socket closed', res);
        },
    });
    const res = {}
    // request("/update_user", {
    //     data: {
    //         address: {
    //             lat: res.latitude || 39.91848141642785,
    //             lng: res.longitude || 116.3969921072894
    //         }
    //     }
    // }, "POST")

    if (uni.getStorageSync('openid')) {
        // console.log('定位失败')
        uni.requirePrivacyAuthorize({
            success: () => { // 用户同意隐私协议
                uni.getLocation({ // 获取定位
                    type: 'gcj02',
                    success(res) {
                        console.log('定位成功', res.latitude, res.longitude)
                        request("/update_user", {
                            data: {
                                address: {
                                    lat: res.latitude,//| 116.3969921072894
                                    lng: res.longitude// | 39.91848141642785
                                }
                            }
                        })
                    },
                    fail(err) { // 获取定位失败
                        console.log('定位失败', err)
                        // uni.showModal({
                        // 	title: '需要定位权限',
                        // 	content: '请在设置中开启定位权限',
                        // 	success(res) {
                        // 		if (res.confirm) {
                        // 			uni.openSetting() // 打开系统设置让用户开启定位权限
                        // 		}
                        // 	}
                        // })
                    }
                })
            }
        })
    }

})

watch(region, (newVal, oldVal) => {
    const city = newVal[1] || '全国'
    const district = newVal[2] || '全国'
    // console.log('切换城市:', city, district)

    // 通知后端切换
    socketManager.ws_send({
        type: 'switch_city',
        city,
        district
    }).then((res) => {
        console.log(res)
        if (res?.type == "join") {
            chatList.value = msg.data
        }
    })
}, { deep: true })
</script>

<style scoped lang="scss">
.home_page {
    padding-top: 12rpx;
    background: #f2f2f7;
    overflow-y: auto;
    height: 100vh;
    min-height: 100vh;
    padding: 10px;
    -webkit-overflow-scrolling: touch;

    .loading,
    .no-more {
        display: flex;
        /* 启用 flex 布局 */
        justify-content: center;
        /* 水平居中 */
        align-items: center;
        /* 垂直居中 */
        height: 50px;
        /* 可以根据需要调整高度 */
        font-size: 14px;
        color: #666;
    }

    .search_container {
        padding-top: 4rpx;
        padding: 0rpx 20rpx;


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
        // margin-bottom: 90rpx;
        max-width: 420px;
        flex: 1;
        /* 占满剩余空间 */
        padding: 10px;
        padding-bottom: 80rpx;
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