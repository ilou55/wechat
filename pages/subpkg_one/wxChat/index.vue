<template>
    <div class="container">
        <!-- 微信号 -->

        <div class="ulli">
            <div class="row align-center ">
                <div class="col-3 taituoleftxt">微信号：</div>
                <div class="col-9 right-column">
                    <input type="text" class="allinput weixininput" v-model="wxID" placeholder="请输入微信号" />
                </div>
            </div>
            <div class="button-wrapper" v-if="phone && !wxID">
                <button class="getmephone" @click="getmephone">使用{{ phone }}</button>
            </div>
        </div>

        <view class="ulli">
            <view class="row">
                <view class="col-3 taituoleftxt">二维码：</view>

                <view class="col-9 right-column">
                    <view class="upload-box">

                        <!-- 选择按钮 -->
                        <view class="upload-btn" v-if="!license.length" @click="chooseImage">
                            <text class="upload-icon">+</text>
                            <text class="upload-text">上传二维码</text>
                        </view>

                        <!-- 图片预览 -->
                        <view v-if="license.length" class="preview-wrapper">
                            <image :src="license[0].url" class="preview-img" mode="aspectFill" @click="picpreview(0)">
                            </image>

                            <view class="delete-btn" @click="deletePic(0)">×</view>
                        </view>

                    </view>
                </view>
            </view>
        </view>

        <!-- 是否公开 -->
        <view class="ulli align-center ">
            <view class="row">
                <view class="col-3 taituoleftxt">联系方式：</view>
                <switch :checked="wx_visible" @change="e => wx_visible = e.detail.value" />
                <text style="margin-left: 10rpx;">
                    {{ wx_visible ? '公开' : '私密' }}
                </text>
            </view>
        </view>
        <!-- <view class="ulli">
            <view class="row">
                <view class="col-3 taituoleftxt">是否公开：</view>
                <view class="col-9">
                    <switch :checked="wx_visible" @change="e => wx_visible = e.detail.value" />
                </view>
            </view>
        </view> -->

        <!-- 提交按钮 -->
        <div :class="subing ? 'bottomsub back' : 'bottomsub'" @click="submit">
            {{ subtext }}
        </div>
    </div>
</template>

<script setup>
import { request } from '@/api/request'
import { updateUser } from "@/api/user"
import { uploadFile } from "@/api/upload"
import { onMounted, ref } from 'vue'

const openid = ref('')
const license = ref([]) // [{ url: '' }]
const subtext = ref('提交')
const subing = ref(false)
const wx_visible = ref(true)

const wxID = ref('')
const phone = ref('')

// 页面加载
onMounted(() => {
    const id = uni.getStorageSync('openid')
    const userInfoStr = uni.getStorageSync("userInfo") || "{}"
    phone.value = uni.getStorageSync('phone') || ''
    const userInfo = JSON.parse(userInfoStr)

    // ✅ 防止空值
    license.value = userInfo?.wxQR
        ? [{ url: userInfo.wxQR }]
        : []

    wxID.value = userInfo?.wxID || ''
    wx_visible.value = userInfo?.wx_visible ?? true
    if (id) {
        openid.value = id
    }
})

// 使用手机号
const getmephone = () => {
    wxID.value = phone.value
}

// 选图
function chooseImage() {
    uni.chooseImage({
        count: 1,
        sizeType: ['original', 'compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
            const tempFilePaths = res.tempFilePaths
            if (tempFilePaths.length) {
                license.value = [{
                    url: tempFilePaths[0] // ✅ 本地路径
                }]
            }
        }
    })
}

// 删除
function deletePic(index) {
    license.value.splice(index, 1)
}

// 预览
function picpreview(index) {
    const urls = license.value.map(i => i.url)
    uni.previewImage({
        current: urls[index],
        urls
    })
}

// 提交
const submit = async () => {
    if (subing.value) return

    subing.value = true
    subtext.value = '提交中...'

    try {
        let finalUrl = ''

        if (license.value.length > 0) {
            const filePath = license.value[0].url

            if (!filePath.startsWith('http')) {
                finalUrl = await uploadFile(filePath)
                license.value[0].url = finalUrl
            } else {
                finalUrl = filePath
            }
        }

        // ✅ 更新后端
        await updateUser({
            wxID: wxID.value,
            wxQR: finalUrl,
            wx_visible: wx_visible.value
        })

        // ✅ 更新本地缓存（重点）
        const userInfoStr = uni.getStorageSync("userInfo") || "{}"
        const userInfo = JSON.parse(userInfoStr)

        userInfo.wxID = wxID.value
        userInfo.wxQR = finalUrl
        userInfo.wx_visible = wx_visible.value

        uni.setStorageSync("userInfo", JSON.stringify(userInfo))

        uni.showToast({
            title: '提交成功',
            icon: 'success'
        })

    } catch (err) {
        console.error(err)

        uni.showToast({
            title: '提交失败',
            icon: 'error'
        })
    }

    subing.value = false
    subtext.value = '提交'
}
</script>

<style scoped lang="scss">
.container {
    width: 90%;
    margin: 0 auto;
    /* background-color: #fff; */
}

.ulli {
    margin-top: 20px;
}

.col-3 {
    /* flex: 0 0 25%; */
    text-align: right;
    padding-right: 10px;
}

.col-9.right-column {
    flex: 0 0 75%;
    display: flex;
    flex-direction: column;
    /* 上下排列输入框和按钮 */
}

.allinput {
    width: 100%;
    height: 40px;
    font-size: 14px;
    padding: 0 10px;
    border: 1px solid #eee;
    border-radius: 4px;
}

.button-wrapper {
    display: flex;
    justify-content: center;
    /* 按钮水平居中 */
    margin-top: 8px;
    /* background-color: ; */
    /* 输入框和按钮间距 */
}

.getmephone {
    background-color: #06cb64;
    border-radius: 20px;
    color: #fff;
    font-size: 16px;
    height: 42px;
    line-height: 42px;
    padding: 0 20px;
    cursor: pointer;
}


.bottomsub {
    margin-top: 30px;
    text-align: center;
    padding: 10px;
    background-color: #409eff;
    color: #fff;
    cursor: pointer;
    border-radius: 4px;
}

.back {
    background-color: #eee;
    color: #666;
}

.col-9.right-column {
    flex: 0 0 75%;
}

/* 右侧容器 */
.input-container {
    display: flex;
    flex-direction: column;
    /* 文件上传 + 预览上下排列 */
}

/* 上传文件输入框 */
input[type="file"] {
    width: 100%;
    padding: 6px;
    border: 1px solid #eee;
    border-radius: 4px;
    cursor: pointer;
    box-sizing: border-box;
}

.upload-box {
    display: flex;
    align-items: center;

    /* 上传按钮 */
    .upload-btn {
        width: 250rpx;
        height: 250rpx;
        border: 2rpx dashed #dcdfe6;
        border-radius: 12rpx;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        color: #999;
        background: #fafafa;
    }

    .upload-icon {
        font-size: 48rpx;
        line-height: 48rpx;
    }

    .upload-text {
        font-size: 24rpx;
        margin-top: 8rpx;
    }
}

/* 预览 */
.preview-wrapper {
    width: 250rpx;
    height: 250rpx;
    position: relative;

    .preview-img {
        width: 250rpx;
        height: 250rpx;
        border-radius: 12rpx;
        box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.08);
    }

    /* 删除按钮 */
    .delete-btn {
        position: absolute;
        top: 0;
        right: 0rpx;
        background: #ff4d4f;
        color: #fff;
        width: 40rpx;
        height: 40rpx;
        text-align: center;
        line-height: 40rpx;
        border-radius: 0 8rpx 0 8rpx;
    }
}
</style>