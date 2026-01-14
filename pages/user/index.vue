<template>
    <view>
        <view class="userinfoclass">
            <view class="row between center">
                <!-- 左侧头像 + VIP -->
                <view class="leftavrt">
                    <button class="avatar-wrapper" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
                        <image class="avatarimage" :src="userinfo.avatarUrl" mode="aspectFill"></image>
                    </button>
                    <image class="vip" :src="userinfo.level === true
                        ? 'https://www.qishunyi.com/upload/image/vip.png'
                        : 'https://www.qishunyi.com/upload/image/vip_b.png'">
                    </image>
                </view>

                <!-- 中间昵称 + 手机 -->
                <view class="nameandphone">
                    <input class="nickname" type="text" :value="userinfo.nickName" placeholder="点击输入昵称"
                        placeholder-style="color:#FFF;" @blur="chnickname" @confirm="chnickname" />
                    <view :class="userinfo.phoneNumber === '' ? 'showphone' : 'showphoness'" @click="showgetphone">
                        {{ userinfo.phoneNumber === '' ? '绑定手机号' : userinfo.phoneNumber }}
                    </view>
                </view>

                <!-- 右侧按钮 -->
                <view class="rightbtn">
                    <!-- <view v-if="!checklist" class="freeenbig" @click="gofreein">
                        <view class="liasss" :class="{ a11: inis === 'ovr' }">
                            {{ inis === 'ovr' ? '我的' : '一键' }}
                        </view> -->
                    <view class="liasss">
                        <!-- {{ inis === 'ovr' ? '企业' : '进驻' }} -->
                    </view>
                    <!-- </view> -->
                </view>
            </view>
        </view>

        <view class="usernavlist" v-if="lilist.length > 0">
            <view class="orderlist">
                <!-- 顶部标题 -->
                <view class="usernavtop" @click="navurl" data-type="order" data-stype="usernav" data-parameter="all">
                    <view class="row between center">
                        <text class="nav-title">订单快捷通道</text>
                        <text class="arrow">›</text>
                    </view>
                </view>
                <!-- 导航列表 -->
                <view class="row between">
                    <view class="busul flex-col center" v-for="(item, index) in lilist" :key="index" @click="navurl"
                        :data-type="item.pages" :data-stype="item.stype" :data-parameter="item.parameter"
                        :data-phone="userinfo.phoneNumber">
                        <image class="icon " :src="item.name" mode="aspectFit"
                            :style="{ width: item.size + 'px', height: item.size + 'px' }" />
                        <text class="label" :style="{
                            fontSize: item.textsize + 'px',
                            color: item.textcolor,
                            marginTop: item.space + 'px'
                        }">
                            {{ item.title }}
                        </text>
                    </view>
                </view>
            </view>
        </view>


        <view class="busslist" v-if="busslist.length > 0">
            <!-- 列表模式 -->
            <block v-for="(item, index) in busslist" :key="index"
                v-if="busslist.length != 9 && busslist.length % 3 != 0">
                <view class="busul line" @click="navurl" :data-type="item.pages" :data-stype="item.stype"
                    :data-parameter="item.parameter" :data-phone="userinfo.phoneNumber"
                    :style="index !== 0 ? 'border-top: 1rpx solid #eee;' : ''">
                    <view class="row between center">
                        <!-- 左侧 图标 + 文字 -->
                        <view class="row center">
                            <image class="icon" :src="item.name" mode="aspectFit"
                                :style="{ width: item.size + 'px', height: item.size + 'px' }" />
                            <text class="label" :style="{
                                fontSize: item.textsize + 'px',
                                color: item.textcolor,
                                marginLeft: item.space + 'px'
                            }">
                                {{ item.title }}
                            </text>
                        </view>
                        <!-- 右箭头 -->
                        <text class="arrow">›</text>
                    </view>
                </view>
            </block>

            <!-- 九宫格模式 -->
            <view class="grid" v-if="busslist.length % 3 === 0">
                <view class="grid-item" v-for="(item, index) in busslist" :key="index" @click="navurlnine">
                    <image class="icon" :src="item.name" mode="aspectFit"
                        :style="{ width: item.size + 'px', height: item.size + 'px' }" />
                    <text class="grid-label" :style="{
                        fontSize: item.textsize + 'px',
                        color: item.textcolor,
                        marginTop: item.space + 'px'
                    }">
                        {{ item.title }}
                    </text>
                </view>
            </view>

        </view>


        <view class="busslist" v-if="pagelist.length > 0">
            <block v-for="(item, index) in pagelist" :key="index">
                <view class="busul" @click="navurl" data-type="pageshow" data-stype="bussnav"
                    :data-parameter="item.stype" :data-phone="userinfo.phoneNumber"
                    :style="index !== 0 ? 'border-top: 1rpx solid #eee;' : ''">
                    <view class="row between center">

                        <!-- 左侧 图标 + 文字 -->
                        <view class="row center">
                            <image class="icon" :src="item.icoimg" mode="aspectFit"
                                style="width: 26px; height: 26px;" />
                            <text class="label">
                                {{ item.title }}
                            </text>
                        </view>

                        <!-- 右侧箭头 -->
                        <text class="arrow">›</text>

                    </view>
                </view>
            </block>
        </view>


        <view class="busslist">
            <button class=" contact-btn" open-type="contact">
                <view class="row between center">
                    <!-- 左侧 图标 + 文案 -->
                    <view class="row center">
                        <image class="icon" src="https://qishunyi.com/upload/image/kefu.png" mode="aspectFit" />
                        <text class="label ml-10">在线客服</text>
                    </view>
                    <!-- 右侧箭头 -->
                    <text class="arrow">›</text>

                </view>
            </button>
        </view>


        <view class="linebbb"></view>
        <view class="adminlist" v-if="adminlist.length > 0">
            <block v-for="(item, index) in adminlist" :key="index">
                <view class="busul" @click="navurl" :data-type="item.pages" :data-stype="item.stype"
                    :data-parameter="item.parameter" :data-phone="userinfo.phoneNumber"
                    :style="index !== 0 ? 'border-top: 1rpx solid #e1e1e1;' : ''">
                    <view class="row between center">

                        <!-- 左侧 图标 + 文案 -->
                        <view class="row center">
                            <image class="icon" :src="item.name" mode="aspectFit"
                                :style="{ width: item.size + 'px', height: item.size + 'px' }" />
                            <text class="label" :style="{
                                fontSize: item.textsize + 'px',
                                color: item.textcolor,
                                marginLeft: item.space + 'px'
                            }">
                                {{ item.title }}
                            </text>
                        </view>

                        <!-- 右侧箭头 -->
                        <text class="arrow">›</text>

                    </view>
                </view>
            </block>
        </view>


        <!-- <view class="getavatbg" @click="cosgetavt" v-if="isshow" catchtouchmove="true"></view>
        <view class="getavat" v-if="isshow">
            <view class="alltoptitle">授权以绑定您的手机号</view>
            <view class="phonetext">绑定您的手机号，在需要使用的地方以便更容易寻找您！</view>
            <button class="allsub" open-type="getPhoneNumber|agreePrivacyAuthorization"
                @getphonenumber="getPhoneNumber">获取您的手机号</button>
        </view>
          <getOpenid ref="getOpenid" @postuserinfo="thisuserinfo"></getOpenid>
        <privacyPopup ref="privacyPopup"></privacyPopup> -->
    </view>
</template>

<script setup>
import { get_nav } from "@/api/user"
import { onMounted, ref } from 'vue'

const userinfo = ref({
    level: false,
    phoneNumber: "",
    avatarUrl: "https://www.bing.com/th/id/OIP.qOVNXup8kQ0DZg7RTVN3ZwHaE8?w=276&h=211&c=8&rs=1&qlt=90&o=6&pid=3.1&rm=2"
})
const busslist = ref([])
const adminlist = ref([])
const pagelist = ref([
    {
        "id": 1,
        "title": "企粤圈简介",
        "content": "<p>企粤圈平台连接企业和消费者，诚邀企业进驻，发布需求和圈子，抽奖。<\/p>",
        "icoimg": "https:\/\/qishunyi.com\/upload\/image\/gsjj.png",
        "stype": "kefu",
        "isshow": "true",
        "openid": "oe_UO5Rbt0RL1HmhMrpxk1Ocp4RE",
        "setime": "1697956640",
        "picurl": "https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20231022\/up_6534c3204807b.jpg",
        "videourl": "",
        "phone": "19880896377,18511992522,17612127996",
        "showkefu": "true"
    },
    {
        "id": 2,
        "title": "抽奖规则",
        "content": "<p>1、每天通过分享或转发企粤圈可分享页面给未被分享标记的用户（新用户），每个新用户获得1次抽奖机会，可叠加。当天累积的次数不用，次日将清零不累计。<\/p><p>2、每天通过圈子、需求、资讯页面的评论或回复审核通过，每条获得1次抽奖机会，不可叠加。当天累积的次数不用，次日将清零不累计。<\/p><p>3、每天通过创建圈子、发布需求审核通过，每次获得1次抽奖机会，不可叠加。当天累积的次数不用，次日将清零不累计。<\/p><p>4、抽中服务或产品，请在&nbsp;我的&nbsp;--&nbsp;抽奖记录&nbsp;兑换奖品。抽中多次相同服务时，同一人仅可兑换一次该服务。<\/p><p>5、用户每天登录抽奖页面，赠送1次抽奖机会。当天不用将清零不累计。2024\/5\/8日起，暂停赠送次数，恢复时间另行通知！<\/p><p>6、抽中现金时，系统即时将对应金额打到您的微信零钱账户。<\/p>",
        "icoimg": "https:\/\/qishunyi.com\/upload\/image\/gsjj.png",
        "stype": "luck",
        "isshow": "true",
        "openid": "oe_UO5etHRc0Ly1AcOb9I2HvvNfg",
        "setime": "1715253115",
        "picurl": "",
        "videourl": "",
        "phone": "",
        "showkefu": "false"
    },
    {
        "id": 8,
        "title": "发布奖励",
        "content": "<p>企粤圈邀请企业发布圈子\/需求，奖励现金。<\/p>",
        "icoimg": "https:\/\/qishunyi.com\/upload\/image\/gsjj.png",
        "stype": "luw",
        "isshow": "true",
        "openid": "oe_UO5Rbt0RL1HmhMrpxk1Ocp4RE",
        "setime": "1709275516",
        "picurl": "https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20240301\/up_65e1797c55334.jpg,https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20240301\/up_65e1797c55653.jpg,https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20240301\/up_65e1797c5affc.jpg,https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20240301\/up_65e1797c5e13a.jpg,https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20240301\/up_65e1797c6353b.jpg,https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20240301\/up_65e1797c69753.jpg,https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20240301\/up_65e1797c6dcff.jpg,https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20240301\/up_65e1797c7a8e1.jpg,https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20240301\/up_65e1797c7a50a.jpg",
        "videourl": "",
        "phone": "19880896377",
        "showkefu": "true"
    },
    {
        "id": 9,
        "title": "助企",
        "content": "<p>企粤圈企业服务助力企业发展<\/p>",
        "icoimg": "https:\/\/qishunyi.com\/upload\/image\/gsjj.png",
        "stype": "zhuqi",
        "isshow": "true",
        "openid": "oe_UO5Rbt0RL1HmhMrpxk1Ocp4RE",
        "setime": "1709431313",
        "picurl": "https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20240229\/up_65dfeed3944fc.jpg,https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20240303\/up_65e3da113a0cf.jpg,https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20240303\/up_65e3da113bf84.jpg",
        "videourl": "",
        "phone": "19880896377",
        "showkefu": "true"
    },
    {
        "id": 10,
        "title": "会计工厂",
        "content": "<p>中沪航会计工厂赋能服务财税公司，提高财税工作效率，整合财税行业，增加经济价值。<\/p>",
        "icoimg": "https:\/\/qishunyi.com\/upload\/image\/gsjj.png",
        "stype": "kjgc",
        "isshow": "true",
        "openid": "oe_UO5etHRc0Ly1AcOb9I2HvvNfg",
        "setime": "1728814941",
        "picurl": "https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20241013\/up_670b9d7368cb0.jpg,https:\/\/www.qishunyi.com\/upload\/image\/pagepic\/20241013\/up_670b9d736ba24.jpg",
        "videourl": "",
        "phone": "19880896377",
        "showkefu": "true"
    }
])
const lilist = ref([])

onMounted(async () => {
    const res = await get_nav({ openid: '11' })
    // console.log(res)
    lilist.value = res.lilist
    adminlist.value = res.adminlist
    busslist.value = res.busslist
})

const gotopage = (e) => {
    console.log(e)

    if (!userinfo.value.phoneNumber || !userinfo.value.avatarUrl || !userinfo.value.nickName) {
        new that.Errdata('请先绑定用户手机号，并完善用户头像、昵称！', 3000, 'none').errlist()
        return false
    } else {
        var urls = '../../pages/' + e.pages + '/' + e.pages + '?openid=' + this.userinfo.openid + '&level=' + this.userinfo.level + '&stype=' + e.parameter
        uni.navigateTo({
            url: urls
        })
    }
}

const navurl = (e) => {
    console.log(e)

    if (e.currentTarget.dataset.stype == 'bussnav' || e.currentTarget.dataset.stype == 'usernav') {
        const arg = {
            "pages": e.currentTarget.dataset.type,
            "parameter": e.currentTarget.dataset.parameter
        }
        gotopage(arg)
        return false
    }

    //             uni.showLoading({ title: '读取用户权限...' })
    //             var arg = {
    //                 "openid": that.userinfo.openid,
    //                 "stype": e.currentTarget.dataset.type,
    //             }
    //             new that.Request(that.Urls.m().getopenidadmin, arg).modepost()
    //                 .then(res => {
    //                     uni.hideLoading()
    //                     if (res.msg == 'suc') {
    //                         new that.Errdata(res.datatext, 800, 'success').errlist()
    //                         if (e.currentTarget.dataset.type == 'checkxq') {
    //                             var gotype = 'checkqz'
    //                         } else if (e.currentTarget.dataset.type == 'checkres') {
    //                             var gotype = 'checkmsg'
    //                         } else {
    //                             var gotype = e.currentTarget.dataset.type
    //                         }
    //                         var urls = '../../pages/' + gotype + '/' + gotype + '?openid=' + that.userinfo.openid + '&stype=' + e.currentTarget.dataset.stype + '&parameter=' + e.currentTarget.dataset.parameter
    //                         setTimeout(function () {
    //                             uni.navigateTo({
    //                                 url: urls
    //                             })
    //                         }, 800)
    //                     } else {
    //                         new that.Errdata(res.datatext).errlist()
    //                     }
    //                 }).catch(err => {
    //                     //console.log(err)
    //                 })

}

const isshow = ref(true)
const showgetphone = () => {
    uni.login({
        success(login) {
            console.log(login)
            // that.code = login.code
            isshow.value = true
        }
    })
}
const cosgetavt = () => {
    isshow.value = false
}


const chnickname = (e) => {
    console.log(e)
    var that = this
    if (e.detail.value == that.userinfo.nickName) {
        return false
    } else if (e.detail.value == '') {
        new that.Errdata('昵称不能为空', 1000, 'error').errlist()
        return false
    } else {
        var arg = {
            "nickName": e.detail.value,
            "openid": that.userinfo.openid
        }
        new that.Request(that.Urls.m().upusername, arg).modepost()
            .then(ree => {
                if (ree.msg == 'suc') {
                    that.userinfo.nickName = e.detail.value
                    new that.Errdata('变更成功', 1000, 'success').errlist()
                } else {
                    new that.Errdata('变更失败', 1500, 'error').errlist()
                }
            }).catch(err => {
                //console.log(err)
            })
    }
}

// 选择头像回调
const onChooseAvatar = (e) => {
    console.log(e)
    // 小程序返回的临时头像地址
    const tempAvatar = e.detail.avatarUrl

    // 👉 如果只是本地展示（最常见）
    userinfo.value.avatarUrl = tempAvatar
    // var arg = {
    //     "styles": 'avatar',
    //     "openid": that.userinfo.openid
    // }
    // new that.Uploadfile(that.Urls.m().uploadfile, arg, e.detail.avatarUrl).uploadfile()
    //     .then(res => {
    //         console.log(res)
    //         var ree = JSON.parse(res.data)
    //         console.log(ree)
    //         if (ree.msg == 'suc') {
    //             that.userinfo.avatarUrl = ree.data
    //             new that.Errdata(ree.datatext, 800, 'success').errlist()
    //         } else {
    //             new that.Errdata(ree.datatext, 800, 'error').errlist()
    //         }
    //     }).catch(err => {

    //     })
}

// export default {
//     data() {
//         return {

//             code: '',
//             isshow: false,
//             adminlist: [],
//             busslist: [],
//             pagelist: [],
//             checklist: true,
//             inis: '',
//             busid: 0,
//             enterid: 0,
//             indatatext: '',
//         }
//     },
//     onLoad() {
//     },
//     onShow() {
//         var that = this
//         that.$refs.getOpenid.getopenid()
//         var a = setInterval(function () {
//             if (that.userinfo.openid != undefined) {
//                 that.getallnavlist()
//                 that.getopenidinover()
//                 clearInterval(a)
//             }
//         }, 100)
//     },
//     methods: {
//         async getallnavlist() {
//             var that = this
//             var arg = { "stype": 'usernav', "openid": that.userinfo.openid }
//             let lilist = new that.Request(that.Urls.m().getminnav, arg).modepost()
//             var arg = { "stype": 'bussnav', "openid": that.userinfo.openid }
//             let busslist = new that.Request(that.Urls.m().getminnav, arg).modepost()
//             var arg = { "stype": 'adminnav', "openid": that.userinfo.openid }
//             let adminlist = new that.Request(that.Urls.m().getminnav, arg).modepost()
//             var arg = { "stype": 'page', "openid": that.userinfo.openid }
//             let pagelist = new that.Request(that.Urls.m().getpage, arg).modepost()
//             try {
//                 let res = await Promise.all([lilist, busslist, adminlist, pagelist])
//                 console.log(res)
//                 that.lilist = res[0].data
//                 that.busslist = res[1].data
//                 that.adminlist = res[2].data
//                 that.pagelist = res[3].data
//                 that.checklist = res[0].checklist
//             } catch (err) {
//                 console.log(err)
//             }
//         },
//         getopenidinover() {
//             var that = this
//             var arg = {
//                 "openid": that.userinfo.openid,
//             }
//             new that.Request(that.Urls.m().getopenidinoveris, arg).modepost()
//                 .then(res => {
//                     if (res.msg == 'suc') {
//                         that.inis = res.inis
//                         that.busid = res.busid
//                         that.enterid = res.enterid
//                         that.indatatext = res.datatext
//                     } else {
//                         new that.Errdata(res.datatext).errlist()
//                     }
//                 }).catch(err => {
//                     //console.log(err)
//                 })
//         },
//         navurlnine(e) {
//             //console.log(this.busslist[e])
//             var arg = {
//                 "pages": this.busslist[e].pages,
//                 "parameter": this.busslist[e].parameter
//             }
//             this.gotopage(arg)
//             return false
//         },
//         navurl(e) {
//             console.log(e)
//             var that = this
//             if (e.currentTarget.dataset.stype == 'bussnav' || e.currentTarget.dataset.stype == 'usernav') {
//                 var arg = {
//                     "pages": e.currentTarget.dataset.type,
//                     "parameter": e.currentTarget.dataset.parameter
//                 }
//                 that.gotopage(arg)
//                 return false
//             }

//             uni.showLoading({ title: '读取用户权限...' })
//             var arg = {
//                 "openid": that.userinfo.openid,
//                 "stype": e.currentTarget.dataset.type,
//             }
//             new that.Request(that.Urls.m().getopenidadmin, arg).modepost()
//                 .then(res => {
//                     uni.hideLoading()
//                     if (res.msg == 'suc') {
//                         new that.Errdata(res.datatext, 800, 'success').errlist()
//                         if (e.currentTarget.dataset.type == 'checkxq') {
//                             var gotype = 'checkqz'
//                         } else if (e.currentTarget.dataset.type == 'checkres') {
//                             var gotype = 'checkmsg'
//                         } else {
//                             var gotype = e.currentTarget.dataset.type
//                         }
//                         var urls = '../../pages/' + gotype + '/' + gotype + '?openid=' + that.userinfo.openid + '&stype=' + e.currentTarget.dataset.stype + '&parameter=' + e.currentTarget.dataset.parameter
//                         setTimeout(function () {
//                             uni.navigateTo({
//                                 url: urls
//                             })
//                         }, 800)
//                     } else {
//                         new that.Errdata(res.datatext).errlist()
//                     }
//                 }).catch(err => {
//                     //console.log(err)
//                 })
//         },
//         gofreein(e) {
//             console.log(e)
//             var that = this
//             if (that.userinfo.phoneNumber == '' || that.userinfo.avatarUrl == '' || that.userinfo.nickName == '') {
//                 new that.Errdata('请先绑定用户手机号，并完善用户头像、昵称！', 3000, 'none').errlist()
//                 return false
//             }
//             if (that.inis == 'ing' || that.inis == 'nopass') {
//                 var urls = '../../pages/addbuss/addbuss?openid=' + that.userinfo.openid + '&level=' + that.userinfo.level + '&id=' + that.enterid + '&phone=' + that.userinfo.phoneNumber
//                 if (that.inis == 'nopass') {
//                     new that.Errdata('审核不通过，去修改', 1500, 'none').errlist()
//                     setTimeout(function () {
//                         uni.navigateTo({
//                             url: urls
//                         })
//                     }, 1500)
//                     return false
//                 }
//             }
//             if (that.inis == 'noins') {
//                 var urls = '../../pages/entry/entry?openid=' + that.userinfo.openid + '&level=' + that.userinfo.level + '&phone=' + that.userinfo.phoneNumber
//             }
//             if (that.inis == 'ovr') {
//                 var urls = '../../pages/mybuss/mybuss?openid=' + that.userinfo.openid + '&level=' + that.userinfo.level
//             }
//             if (that.inis == 'ovryes') {
//                 new that.Errdata('等待审核').errlist()
//                 return false
//             }
//             uni.navigateTo({
//                 url: urls
//             })
//         },


//         showgetphone() {
//             var that = this
//             uni.login({
//                 success(login) {
//                     console.log(login)
//                     that.code = login.code
//                     that.isshow = true
//                 }
//             })
//         },
//         getPhoneNumber(e) {
//             console.log(e)
//             var that = this
//             console.log(e.detail.errMsg)
//             that.isshow = false
//             if (e.detail.errMsg == "getPhoneNumber:ok") {
//                 uni.showLoading({ title: '获取中...' })
//                 var arg = {
//                     "iv": e.detail.iv,
//                     "openid": that.userinfo.openid,
//                     "encryptedData": e.detail.encryptedData,
//                     "code": that.code,
//                 }
//                 new that.Request(that.Urls.m().getphone, arg).modepost()
//                     .then(res => {
//                         uni.hideLoading()
//                         if (res.msg == 'suc') {
//                             new that.Errdata(res.datatext, 800, 'success').errlist()
//                             that.userinfo.phoneNumber = res.data.phoneNumber
//                             that.userinfo.purePhoneNumber = res.data.purePhoneNumber
//                         } else {
//                             new that.Errdata(res.datatext).errlist()
//                         }
//                     }).catch(err => {
//                         //console.log(err)
//                     })
//             } else if (e.detail.errMsg == "getPhoneNumber:fail user deny") {
//                 new that.Errdata('拒绝了！', 1500, 'error').errlist()
//             } else {

//             }
//         },


// thisuserinfo(e) {
//     this.userinfo = e
// },
// }
// }
</script>

<style scoped lang="scss">
.userinfoclass {
    background-color: #3c9cff;
    padding-bottom: 150rpx;
    padding-left: 5%;
    padding-top: 30rpx;
}

.userinfoclass button.avatar-wrapper {
    width: 120rpx;
    height: 120rpx;
    overflow: hidden;
    border-radius: 60rpx;
    border: 5rpx solid #fff;
}

page {
    background-color: #f1f1f1;
}

button {
    padding: 0;
    margin: 0;
    border: 0;
    border-radius: 0;
    background: none;
    line-height: none;
}

/* 去掉 button 默认边框（小程序必须） */
button::after {
    border: none;
    background-color: none;
}

.avatar-wrapper .avatarimage {
    width: 100%;
    height: 100%;
}

.phonetext {
    font-size: 12px;
    color: #666;
    padding: 30rpx;
}

.nameandphone {
    color: #fff;
    font-size: 16px;
    padding-left: 30rpx;
}

.nickname {
    font-weight: bold;
}

.showphone {
    height: 60rpx;
    line-height: 60rpx;
    text-align: center;
    border: 1rpx solid #f1f1f1;
    border-radius: 30rpx;
    margin-top: 10rpx;
    margin-right: 10rpx;
}

.showphoness {
    line-height: 60rpx;
}

.leftavrt {
    position: relative;
}

.freeentry {
    height: 80rpx;
    line-height: 80rpx;
    background-color: coral;
    color: #fff;
    font-size: 16px;
    font-weight: bold;
    padding-left: 40rpx;
    padding-right: 20rpx;
    border-radius: 40rpx 0 0 40rpx;
}

.vip {
    position: absolute;
    bottom: -20rpx;
    right: -20rpx;
    width: 70rpx;
    height: 70rpx;
    z-index: 101;
}


.liasss {
    width: 150rpx;
    text-align: center;
    font-size: 16px;
    font-weight: bold;
    color: #fff;
}



.usernavlist {
    width: 90%;
    margin: 0 auto;
    background-color: #fff;
    border-radius: 30rpx;
    margin-top: -100rpx;
    box-shadow: 0px 3px 5px 1px #ddd;
    -webkit-box-shadow: 0px 3px 5px 1px #ddd;
}

.orderlist {
    width: 82%;
    margin: 0 auto;
    padding: 30rpx 0;
}

.usernavtop {
    margin-bottom: 10rpx;
}

.adminlist {
    width: 82%;
    margin: 0 auto;
    padding-bottom: 40rpx;
}

.busslist {
    width: 82%;
    padding: 30rpx 4%;
    margin: 40rpx auto;
    margin-bottom: 0;
    border-radius: 20rpx;
    background-color: #fff;
    box-shadow: 0px 3px 5px 1px #ddd;
    -webkit-box-shadow: 0px 3px 5px 1px #ddd;
}

.busul {
    padding-bottom: 15rpx;
    padding-top: 15rpx;
}

.linebbb {
    width: 100%;
    height: 40rpx;
}









/* 左侧头像 */
.leftavrt {
    display: flex;
    align-items: center;
    position: relative;
}


/* 右侧按钮 */
.rightbtn {
    display: flex;
    flex-direction: column;
    justify-content: center;
}






.nav-title {
    font-size: 12px;
    color: #888;
}

.arrow {
    color: #ddd;
    font-size: 48rpx;
}


.label {
    margin-top: 6px;
    text-align: center;
}




/* 列表模式 */
.busul.line {
    padding: 26rpx;
}


/* 九宫格 */
.grid {
    display: flex;
    flex-wrap: wrap;
    border-top: 1rpx solid #eee;
}

.grid-item {
    width: 33.33%;
    padding: 30rpx 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    border-right: 1rpx solid #eee;
    border-bottom: 1rpx solid #eee;
}

.grid-item:nth-child(3n) {
    border-right: none;
}

.grid-label {
    margin-top: 10rpx;
    text-align: center;
}

/* 客服 */
.icon {
    width: 52rpx;
    height: 52rpx;
    display: block;
}

.ml-10 {
    margin-left: 20rpx;
}
</style>
