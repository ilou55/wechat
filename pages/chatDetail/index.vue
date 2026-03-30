<template>
    <view>
        <NavBar :title="newsinfo?.title" />
        <!-- 标题 -->

        <view class="userinfo">
            <view class="row align-center">

                <!-- 头像 -->
                <view class="avatar-box">
                    <image class="avatarimage" :src="newsinfo.avatar" mode="aspectFill" />
                </view>

                <!-- 用户信息 -->
                <view class="userinfo-right">
                    <view class="nickName">{{ newsinfo.nickname }}</view>

                    <view @click="copyText(newsinfo.phone)">
                        ☎：{{ newsinfo.phone }}
                    </view>

                    <view @click="copyText(newsinfo.wxID)">
                        💬：{{ newsinfo.wxID }}
                    </view>

                    <view>
                        {{ formatTime(newsinfo.update_time) }}
                        <text class="hits">{{ newsinfo.views }}</text>
                        人留意过
                    </view>

                    <!-- <view>
                        在 {{ newsinfo.address }}
                    </view> -->
                </view>

                <!-- 二维码 -->
                <view v-if="newsinfo.wxQR" class="wx-box">
                    <image class="wxQR" :src="newsinfo.wxQR" @click="previewQR" mode="aspectFill" />
                    <view class="wx-text">微信</view>
                </view>

            </view>
        </view>

        <!-- 内容 -->
        <view class="xqh3">需求详情：</view>
        <view class="content">

            <!-- 文字 -->
            <view class="text">
                {{ newsinfo.content || "暂时没有" }}
            </view>

            <!-- 图片 -->
            <view class="images" v-if="newsinfo.mediaList?.length">
                <image v-for="(item, index) in newsinfo.mediaList" :key="index" :src="item.url" mode="widthFix"
                    class="img" @click="previewImage(index)" />
            </view>

        </view>
        <view class="flex adminContainer" v-if="rank != 0">
            <view class="admin">查看</view>
            <view class="admin">封号</view>
        </view>

        <!-- <view class="content">
            <rich-text :nodes="htmlContent(newsinfo.content, newsinfo.mediaList)"></rich-text>
        </view> -->

        <!-- 联系按钮 -->
        <view class="bottomsub" @click="callphone">
            马上联系
        </view>

    </view>
</template>

<script setup>
import NavBar from "@/components/ui/NavBar.vue"
import { formatTime } from "@/utils/time"
import { ref, onMounted } from "vue"
import { onLoad } from '@dcloudio/uni-app'
import { request } from "@/api/request"

const newsinfo = ref({})
const admin = ref(false)

onLoad((options) => {
    // console.log('页面参数', options)
    newsinfo.value = {
        ...newsinfo.value,
        title: options?.title || ""
    }
    const admin = uni.getStorageSync("admin") || false
    request("/chat/detail", {
        data: {
            id: options.id
        }
    }, "POST").then((res) => {
        // console.log(res)
        newsinfo.value = {
            ...newsinfo.value,
            title: res.data.f_type,
            ...res.data
        }
    })

})

const previewImage = (index) => {

    if (!newsinfo.value.mediaList?.length) return

    const urls = newsinfo.value.mediaList.map(item => item.url)

    uni.previewImage({
        current: urls[index],
        urls
    })

}

const previewQR = () => {
    if (!newsinfo.value.wxQR) return

    uni.previewImage({
        current: newsinfo.value.wxQR,
        urls: [newsinfo.value.wxQR]
    })
}

const copyText = (text) => {
    if (!text) return

    uni.setClipboardData({
        data: text,
        success() {
            uni.showToast({
                title: "已复制",
                icon: "success"
            })
        }
    })
}

function callphone() {
    uni.makePhoneCall({
        phoneNumber: newsinfo.value.phone
    })
}

</script>

<style scoped lang="scss">
.userinfo {
    padding: 20rpx;

    .avatar-box {
        width: 90rpx;
        height: 90rpx;
        flex-shrink: 0;
    }

    .avatarimage {
        width: 100%;
        height: 100%;
        border-radius: 50%;
    }

    .userinfo-right {
        flex: 1;
        margin-left: 20rpx;
        display: flex;
        flex-direction: column;
        gap: 6rpx;
    }

    .nickName {
        font-size: 30rpx;
        font-weight: 600;
    }

    .hits {
        margin: 0 10rpx;
        color: #ff6600;
    }

    .wx-box {
        display: flex;
        flex-direction: column;
        align-items: center;

        .wxQR {
            width: 250rpx;
            height: 250rpx;
        }

        .wx-text {
            font-size: 24rpx;
            color: #666;
            margin-top: 6rpx;
        }
    }
}

.content {
    padding: 20rpx;
    font-size: 16px;
    color: #555;
    text-align: justify;
    margin: 10rpx 0;

    .text {
        font-size: 30rpx;
        line-height: 1.6;
        margin-bottom: 20rpx;
    }

    .images {
        display: flex;
        flex-wrap: wrap;
        gap: 10rpx;
    }

    .img {
        width: 220rpx;
        border-radius: 10rpx;
    }
}

.xqh3 {
    width: 90%;
    margin: 0 auto;
    padding-bottom: 30rpx;
    font-size: 14px;
    font-weight: bold;
}

.adminContainer {

    .admin {
        background: #ff6600;
        color: white;
    }
}


.bottomsub {
    position: fixed;
    bottom: 0;
    width: 100%;
    text-align: center;
    background: #ff6600;
    color: white;
    padding: 20rpx;
}
</style>