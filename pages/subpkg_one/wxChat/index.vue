<template>
    <div class="container">
        <!-- 微信号 -->

        <div class="ulli">
            <div class="row align-center ">
                <div class="col-3 taituoleftxt">微信号：</div>
                <div class="col-9 right-column">
                    <input type="text" class="allinput weixininput" v-model="weixin" placeholder="请输入微信号" />
                </div>
            </div>
            <div class="button-wrapper" v-if="oldphone && !weixin">
                <button class="getmephone" @click="getmephone">使用{{ oldphone }}</button>
            </div>
        </div>


        <view class="ulli">
            <view class="row">
                <view class="col-3 taituoleftxt">二维码：</view>
                <view class="col-9 right-column">
                    <view class="input-container">
                        <!-- 选择图片按钮 -->
                        <button class="choose-btn" @click="chooseImage">选择二维码</button>

                        <!-- 已选择图片预览 -->
                        <view v-if="license.length" class="preview-wrapper">
                            <image :src="license[0].url" class="preview-img" @click="picpreview(0)"></image>
                            <button class="delete-btn" @click="deletePic(0)">删除</button>
                        </view>
                    </view>
                </view>
            </view>
        </view>

        <!-- 是否公开 -->
        <div class="ulli">
            <div class="row">
                <div class="col-3 taituoleftxt">是否公开：</div>
                <div class="col-9">
                    <input type="checkbox" v-model="isopen" /> 公开
                </div>
            </div>
        </div>

        <!-- 提交按钮 -->
        <div :class="subing ? 'bottomsub back' : 'bottomsub'" @click="gotorenzheng">
            {{ subtext }}
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const openid = ref('')

const license = ref([]) // 存放二维码图片列表
const isopen = ref(true)
const subtext = ref('提交')
const subing = ref(false)


const weixin = ref('')
const oldphone = ref('123456789') // 示例已有值

const getmephone = () => {
    weixin.value = oldphone.value
}

// 模拟你的接口 URL 对象
const Urls = {
    m: () => ({
        getoneweixin: '/api/getoneweixin',
        upopenidwx: '/api/upopenidwx'
    })
}

// 页面加载获取 openid
onMounted(() => {
    // const params = new URLSearchParams(window.location.search)
    const openid = uni.getStorageSync('openid')
    // const id = params.get('openid')
    if (openid) {
        openid.value = id
        getopenidwx()
    }
})



// 选择图片
function chooseImage() {
    uni.chooseImage({
        count: 1,
        sizeType: ['original', 'compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
            const tempFilePaths = res.tempFilePaths
            if (tempFilePaths.length) {
                license.value = [{ url: tempFilePaths[0] }] // 只保留一张
            }
        },
        fail: (err) => {
            console.log('选择图片失败', err)
        }
    })
}

// 删除图片
function deletePic(index) {
    license.value.splice(index, 1)
}

// 图片预览
function picpreview(index) {
    const urls = license.value.map((item) => item.url)
    uni.previewImage({
        current: urls[index],
        urls
    })
}
async function getopenidwx() {
    try {
        const res = await fetch(Urls.m().getoneweixin, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ openid: openid.value })
        })
        const data = await res.json()
        if (data.msg === 'suc') {
            oldphone.value = data.data.phoneNumber
            weixin.value = data.data.weixinnumber
            isopen.value = data.data.isopen === 'true'
            license.value = data.data.weixinimg || []
        }
    } catch (err) {
        console.error(err)
    }
}

// function picpreview(index) {
//     if (!license.value[index]) return
//     const imgUrl = license.value[index].url
//     const win = window.open()
//     win.document.write(`<img src="${imgUrl}" style="width:100%"/>`)
// }

// function deletePic(index) {
//     license.value.splice(index, 1)
// }

function afterRead(event) {
    const file = event.target.files[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    license.value = [{ url, file }]
}

async function gotorenzheng() {
    if (!license.value.length || !license.value[0].url) {
        alert('没有上传微信二维码')
        return
    }
    if (subing.value) return

    subing.value = true
    subtext.value = '提交中...'

    let licenseurl = ''
    if (!license.value[0].url.startsWith('https://')) {
        // 上传文件
        const formData = new FormData()
        formData.append('fm[]', license.value[0].file)
        formData.append('styles', 'weixin')

        const res = await fetch('https://www.qishunyi.com/upload/', {
            method: 'POST',
            body: formData
        })
        const result = await res.json()
        if (result.msg === 'suc') {
            licenseurl = result.data
        } else {
            alert('二维码上传失败')
            subing.value = false
            subtext.value = '提交'
            return
        }
    } else {
        licenseurl = license.value[0].url
    }

    // 提交数据
    const arg = {
        openid: openid.value,
        weixin: weixin.value,
        weixinimg: licenseurl,
        isopen: isopen.value
    }

    try {
        const res = await fetch(Urls.m().upopenidwx, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(arg)
        })
        const data = await res.json()
        if (data.msg === 'suc') {
            alert(data.datatext)
            window.history.back()
        } else {
            alert(data.datatext)
            subing.value = false
            subtext.value = '提交'
        }
    } catch (err) {
        console.error(err)
        subing.value = false
        subtext.value = '提交'
    }
}
</script>

<style>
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










.preview-img {
    width: 80px;
    height: 80px;
    margin-top: 10px;
    object-fit: cover;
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

/* 预览图片 + 删除按钮容器 */
.preview-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    /* 图片和按钮水平居中 */
    margin-top: 8px;
}

/* 预览图片 */
.preview-img {
    width: 80px;
    height: 80px;
    object-fit: cover;
    cursor: pointer;
    border: 1px solid #ddd;
    border-radius: 4px;
}

/* 删除按钮 */
.delete-btn {
    margin-top: 5px;
    background-color: #eee;
    border: none;
    border-radius: 20px;
    color: #333;
    font-size: 12px;
    padding: 0 20px;
    height: 36px;
    line-height: 36px;
    cursor: pointer;
}
</style>