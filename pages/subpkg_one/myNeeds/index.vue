<template>
    <view>
        11
    </view>
    <!-- <view>
        <u-sticky>
            <view class="bigordertop">
                <view class="searchleft">
                    <u-search placeholder="请输入订单号/关键字" @change='keybody' @search="gotoseach" @custom="gotoseach"
                        showAction="true" animation="true" :clearabled="false" :show-action="false"
                        v-model="keyword"></u-search>
                </view>
                <view class="stypeoption">
                    <u-subsection :list="stylelist" :current="current" @change="orderstype"></u-subsection>
                </view>
            </view>
        </u-sticky>

        <view class="warntxtcss" v-if="nopay">
            <u-notice-bar color="#ffffff" bgColor="#f56c6c" fontSize="12px" text="24小时内未支付订单系统将会自动删除!"></u-notice-bar>
        </view>

        <view class="orderul" v-if="listarr.length > 0">
            <block v-for="(item, index) in listarr" :key="index">
                <view class="orderli">
                    <view class="zgron" @click="cloneClick" data-stype="ron" :data-index="index">订单号：<text
                            class="txtasfe">{{ item.ron }}</text></view>
                    <view class="zgron" @click="cloneClick" data-stype="kdron" :data-index="index"
                        v-if="item.kdron != ''">快递单号：<text class="txtasfe">{{ item.kdron }}</text></view>
                    <view class="middbody">
                        <u-row justify="space-between">
                            <u-col span="4">
                                <view class="leftmidd">
                                    <image :src="item.picurl[0]" mode="widthFix"></image>
                                </view>
                            </u-col>
                            <u-col span="8">
                                <view class="rightmidd">
                                    <view class="alltext title">{{ item.title }}</view>
                                    <view class="alltext code">统一社会信用代码：{{ item.code }}</view>
                                    <view class="alltext name" @click="golookbus" :data-index="index">
                                        <u-icon name="home-fill" color="#ffa000" :label="item.busname" space="5px"
                                            labelPos="right" labelSize="12px" labelColor="#666" size="18"></u-icon>
                                    </view>
                                    <view class="alltext adress" @click="lookadress" :data-index="index">
                                        <u-icon name="map-fill" color="#ffa000" :label="item.address" space="5px"
                                            labelPos="right" labelSize="12px" labelColor="#666" size="18"></u-icon>
                                    </view>
                                </view>
                            </u-col>
                        </u-row>
                    </view>
                    <view class="bottomtext">
                        <view class="alltext">
                            <view class="buyinfo">订单信息：<text class="specs">{{ item.specs }}</text></view>
                            <view class="priceinfo">总金额<text class="price">￥{{ item.total }}</text>
                                预付款<text class="price">￥{{ item.advance }}</text>
                                尾款<text class="price">￥{{ item.balance }}</text></view>
                        </view>
                    </view>
                    <view class="bottomtext">
                        <view class="alltext" v-if="item.status == 'pay'">状态：待付预付款</view>
                        <view class="alltext" v-if="item.status == 'ing'">状态：已付预付款，服务中</view>
                        <view class="alltext " v-if="item.status == 'bal'">状态：服务已提交，待付尾款</view>
                        <view class="alltext " v-if="item.status == 'over' && item.rate == 'false'">状态：服务已完成，待评价</view>
                        <view class="alltext " v-if="item.status == 'over' && item.rate == 'true'">状态：已完结</view>
                        <view class="alltext " v-if="item.status == 'feiqi' && item.fqstatus == 'ing'">状态：分歧介入处理中</view>
                        <view class="alltext " v-if="item.status == 'feiqi' && item.fqstatus == 'over'">状态：分歧已处理完毕
                        </view>
                        <view class="alltext " v-if="item.status == 'back' && item.fqstatus == 'over'">状态：分歧已处理，已退款
                        </view>
                    </view>
                    <view class="bottomtext" v-if="item.paytime != ''">
                        <view class="alltext " v-if="item.paytime != ''">付款时间：{{ item.paytime }}</view>
                    </view>
                    <view class="bottomtext" v-if="item.ispay == 'true' && item.status != 'back'">
                        <view class="alltext ">任务提交日期：{{ item.subtime == '' ? '待企业确认' : item.subtime }}</view>
                    </view>
                    <view v-if="item.status == 'over' && item.isfapiao == 'false'">
                        <view class="downclass fapiao" @click="openfapiao" :data-index="index"
                            v-if="item.status == 'over' && item.isfapiao == 'false'">申请开票</view>
                    </view>
                    <view class="endsub" v-if="item.deal != ''">
                        <u-row justify="space-between">
                            <u-col span="4">
                                <view class="downclass deacl" @click="openword" data-stype="deal" :data-index="index">
                                    查看协议</view>
                            </u-col>
                            <u-col span="4">
                                <view class="downclass partya" @click="downfield" data-stype="partya"
                                    :data-index="index">下载我方签名</view>
                            </u-col>
                            <u-col span="4">
                                <view class="downclass partyb" @click="downfield" data-stype="partyb"
                                    :data-index="index">下载服务方签名</view>
                            </u-col>
                        </u-row>
                    </view>
                    <view class="endsub">
                        <u-row justify="space-between">
                            <u-col :span="item.ispay == 'true' && item.status == 'bal' ? 2 : 4">
                                <view class="endtext ordercallphone" @click="callphone" :data-index="index">
                                    联系
                                </view>
                            </u-col>
                            <u-col :span="item.ispay == 'true' && item.status == 'bal' ? 3 : 4"
                                v-if="item.ispay == 'true' && (item.status == 'ing' || item.status == 'bal')">
                                <view class="endtext feiqi" @click="feiqiorder" :data-index="index"
                                    v-if="item.status == 'ing' || item.status == 'bal'">订单分歧</view>
                            </u-col>
                            <u-col :span="item.ispay == 'true' && item.status == 'bal' ? 3 : 4"
                                v-if="(item.ispay == 'true' && item.status == 'feiqi') || (item.status == 'back' && item.fqstatus == 'over')">
                                <view class="endtext feiqi" @click="gofeiqi" :data-index="index"
                                    v-if="(item.ispay == 'true' && item.status == 'feiqi') || (item.fqstatus == 'over')">
                                    {{ item.fqstatus == 'over' ? '分歧结果' : '分歧进度' }}</view>
                            </u-col>
                            <u-col span="4" v-if="item.ispay == 'false'">
                                <view :class="item.buynow ? 'endtext gotopay nopay' : 'endtext gotopay'" @click="gopay"
                                    data-paystype="adv" :data-index="index" v-if="item.ispay == 'false'">{{ item.buytext
                                    }}
                                </view>
                            </u-col>
                            <u-col :span="item.ispay == 'true' && item.status == 'bal' ? 3 : 4"
                                v-if="item.ispay == 'true' && item.status == 'bal'">
                                <view :class="item.buynow ? 'endtext gotopay nopay' : 'endtext gotopay'" @click="gopay"
                                    data-paystype="bal" :data-index="index"
                                    v-if="item.ispay == 'true' && item.status == 'bal'">{{ item.buytext }}</view>
                            </u-col>
                            <u-col span="4" v-if="item.status == 'over' && item.rate == 'false'">
                                <view class="endtext gorate" @click="gorate" :data-index="index"
                                    v-if="item.status == 'over' && item.rate == 'false'">去评价</view>
                            </u-col>
                            <u-col :span="item.rate == 'false' ? 4 : 8">
                                <view class="endtext lookorder" @click="goorder" :data-index="index">查看详情</view>
                            </u-col>
                           <u-col span="4">
								<view class="endtext refund" @click="backwxpay" :data-index="index">退款</view>
							</u-col> 
                        </u-row>
                    </view>
                </view>
            </block>
        </view>
        <view v-else>
            <u-empty text="抱歉!当前暂无数据!" icon="https://www.qishunyi.com/upload/image/allno.png"></u-empty>
        </view>

        <view class="getavatbg" @click="cosgetavt" v-if="isshow" catchtouchmove="true"></view>
        <view class="getavat" v-if="isshow">
            <view class="alltoptitle">确认发票开具选项</view>
            <form @submit="formSubmit">
                <view class="classbiglist">
                    <view class="icoli">
                        <u-row justify="space-between">
                            <u-col span="3">
                                <view class="classleftxt">金额：</view>
                            </u-col>
                            <u-col span="9">
                                <view class="classname ttfp">￥{{ amount }}</view>
                            </u-col>
                        </u-row>
                    </view>
                    <view class="icoli radioul">
                        <u-row justify="space-between">
                            <u-col span="3">
                                <view class="classleftxt">抬头：</view>
                            </u-col>
                            <u-col span="9">
                                <view class="radioulli">
                                    <block v-for="(item, index) in fpttarr" :key="index">
                                        <view class="qansli" @click="timethis" :data-index="index">
                                            <u-icon :name="item.checked ? 'checkmark-circle-fill' : 'checkmark-circle'"
                                                color="#228b22" :label="item.taituo" labelSize="12px" space="3px"
                                                labelColor="#666" size="22"></u-icon>
                                        </view>
                                    </block>
                                </view>
                            </u-col>
                        </u-row>
                    </view>
                </view>
                <button class="allsub" form-type="submit" :loading="loading" :disabled="subing">提交</button>
            </form>
        </view>

        <view class="listypechangebb" v-if="topshow"></view>
        <view class="listypechange" @click="gotop" v-if="topshow">
            <image mode="widthFix" src="https://qishunyi.com/upload/image/top.png"></image>
        </view>

    </view> -->
</template>

<script>
import { request } from '../../../api/request';
onMounted(async () => {
   
    // console.log(res)
    // lilist.value = res.lilist
    // adminlist.value = res.adminlist
    // busslist.value = res.busslist
})


// export default {
//     data() {
//         return {
//             stylelist: [],
//             openid: '',
//             stype: 'all',
//             topshow: false,
//             current: 0,
//             orderlist: [],
//             keyword: '',
//             listarr: [],
//             page: 0,
//             saveimg: 0,
//             fpttarr: [],
//             isshow: false,
//             amount: 0,
//             subing: false,
//             loading: false,
//             fapiaoid: 0,
//             orderid: 0,
//             nopay: false
//         }
//     },
//     onLoad(e) {
//         console.log(e)
//         var that = this
//         if (e.openid != undefined) {
//             that.openid = e.openid
//         }
//         if (e.openid != undefined) {
//             console.log(e.stype)
//             that.stype = e.stype
//         }
//         that.getstyle()
//     },
//     onReachBottom() {
//         this.page++
//         this.getuserorder()
//     },
//     onPageScroll: function (e) {
//         //console.log(e.scrollTop)
//         if (e.scrollTop > 150 && this.topshow != true) {
//             this.topshow = true
//         }
//         if (e.scrollTop < 150 && this.topshow != false) {
//             this.topshow = false
//         }
//     },
//     methods: {
//         gofeiqi(e) {
//             console.log(e)
//             var that = this
//             var urls = '../../pages/upfeiqi/upfeiqi?id=' + that.listarr[e.currentTarget.dataset.index].fqid + '&openid=' + that.openid
//             uni.navigateTo({
//                 url: urls
//             }).catch((e) => {
//                 // console.log(e)  //用catch(e)来捕获错误{makePhoneCall:fail cancel}
//             })
//         },
//         feiqiorder(e) {
//             console.log(e)
//             var that = this
//             uni.showModal({
//                 title: '确认订单是否存在分歧？',
//                 content: '点击确认将订单变更为分歧订单状态，分歧订单需要双方提交相关证据，由平台介入处理。状态一旦变更将不可恢复，请确保订单确实存在分歧后操作！点击取消该操作！',
//                 success: function (res) {
//                     if (res.confirm) {
//                         uni.showLoading({ title: '变更...' })
//                         var arg = {
//                             "openid": that.openid,
//                             "id": that.listarr[e.currentTarget.dataset.index].id,
//                             "status": 'feiqi',
//                         }
//                         new that.Request(that.Urls.m().uporderstatus, arg).modepost()
//                             .then(res => {
//                                 uni.hideLoading()
//                                 if (res.msg == 'suc') {
//                                     new that.Errdata(res.datatext, 800, 'success').errlist()
//                                     that.listarr[e.currentTarget.dataset.index].fqid = res.fqid
//                                     that.listarr[e.currentTarget.dataset.index].status = 'feiqi'
//                                     that.listarr[e.currentTarget.dataset.index].fqstatus = 'ing'
//                                     var urls = '../../pages/upfeiqi/upfeiqi?id=' + res.fqid + '&openid=' + that.openid
//                                     setTimeout(function () {
//                                         uni.navigateTo({
//                                             url: urls
//                                         }).catch((e) => {

//                                         })
//                                     }, 800)
//                                 } else {
//                                     new that.Errdata(res.datatext).errlist()
//                                 }
//                             }).catch(err => {
//                                 //console.log(err)

//                             })
//                     }
//                 },
//             })
//         },
//         formSubmit(e) {
//             console.log(e)
//             var that = this
//             if (!that.subing) {
//                 that.subing = true
//                 that.loading = true
//                 uni.showLoading({ title: '提交中...' })
//                 var arg = {
//                     "openid": that.openid,
//                     "amount": that.amount,
//                     "fapiaoid": that.fapiaoid,
//                     "orderid": that.orderid
//                 }
//                 new that.Request(that.Urls.m().putinfapiao, arg).modepost()
//                     .then(res => {
//                         uni.hideLoading()
//                         that.isshow = false
//                         that.subing = false
//                         that.loading = false
//                         if (res.msg == 'suc') {
//                             for (var i = 0; i < that.listarr.length; i++) {
//                                 if (that.listarr[i].id == that.orderid) {
//                                     that.listarr[i].isfapiao = 'ing'
//                                 }
//                             }
//                             that.orderid = 0
//                             that.fapiaoid = 0
//                             that.amount = 0
//                             new that.Errdata(res.datatext, 800, 'success').errlist()
//                         } else {
//                             new that.Errdata(res.datatext).errlist()
//                         }
//                     }).catch(err => {
//                         //console.log(err)

//                     })
//             }
//         },
//         timethis(e) {
//             console.log(e)
//             for (var i = 0; i < this.fpttarr.length; i++) {
//                 this.fpttarr[i].checked = false
//             }
//             this.fpttarr[e.currentTarget.dataset.index].checked = true
//             this.fapiaoid = this.fpttarr[e.currentTarget.dataset.index].id
//         },
//         cosgetavt() {
//             this.isshow = false
//             this.fapiaoid = 0
//             this.orderid = 0
//         },
//         openfapiao(e) {
//             console.log(e)
//             var that = this
//             if (that.fpttarr.length == 0) {
//                 new that.Errdata('抬头未填写', 800, 'error').errlist()
//                 setTimeout(function () {
//                     var urls = '../../pages/user/user'
//                     uni.reLaunch({
//                         url: urls
//                     })
//                 }, 800)
//                 return false
//             } else {
//                 that.isshow = true
//                 that.amount = that.listarr[e.currentTarget.dataset.index].total
//                 that.orderid = that.listarr[e.currentTarget.dataset.index].id
//             }
//         },
//         cloneClick(e) {
//             console.log(e)
//             var that = this
//             var cloneText = that.listarr[e.currentTarget.dataset.index][e.currentTarget.dataset.stype]
//             console.log(cloneText)
//             // 设置系统剪贴板的内容
//             uni.setClipboardData({
//                 data: cloneText,
//                 success: () => {
//                     uni.showToast({
//                         title: '复制成功'
//                     })
//                 }
//             })
//         },
//         golookbus(e) {
//             console.log(e)
//             var that = this
//             var urls = '../../pages/showbuss/showbuss?id=' + that.listarr[e.currentTarget.dataset.index].busid
//             uni.navigateTo({
//                 url: urls
//             }).catch((e) => {
//                 // console.log(e)  //用catch(e)来捕获错误{makePhoneCall:fail cancel}
//             })
//         },
//         openword(e) {
//             var that = this
//             uni.downloadFile({
//                 url: that.listarr[e.currentTarget.dataset.index].deal,
//                 success: function (res) {
//                     var filePath = res.tempFilePath;
//                     uni.openDocument({
//                         filePath: filePath,
//                         showMenu: true,
//                         success: function (res) {

//                         }
//                     });
//                 }
//             });
//         },
//         goorder(e) {
//             var that = this
//             var urls = '../../pages/ordershow/ordershow?id=' + that.listarr[e.currentTarget.dataset.index].id + '&openid=' + that.openid
//             uni.navigateTo({
//                 url: urls
//             })
//         },
//         gorate(e) {
//             var that = this
//             var urls = '../../pages/rate/rate?openid=' + that.openid + '&stype=ratea' + '&id=' + that.listarr[e.currentTarget.dataset.index].id
//             uni.navigateTo({
//                 url: urls
//             })
//         },
//         getopen() {
//             var that = this
//             if (that.saveimg == 1) {
//                 uni.getSetting({
//                     success(res) {
//                         console.log(res)
//                         if (res.authSetting['scope.writePhotosAlbum'] != true) {
//                             uni.showModal({
//                                 title: '是否授权下载图片到本地',
//                                 content: '需要授权下载图片，才能保存到本地里',
//                                 success: function (res) {
//                                     if (res.confirm) {
//                                         uni.openSetting({
//                                             success(res) {
//                                                 console.log(res)
//                                                 if (res.authSetting['scope.writePhotosAlbum'] == true) {
//                                                     new that.Errdata('授权成功', 600, 'success').errlist()
//                                                 }
//                                             }
//                                         })
//                                     }
//                                 }
//                             })
//                         }
//                     }
//                 })
//             }
//         },
//         downfield(e) {
//             var that = this
//             var dowurl = that.listarr[e.currentTarget.dataset.index][e.currentTarget.dataset.stype]
//             const downloadTask = uni.downloadFile({
//                 url: dowurl, //仅为示例，并非真实的资源
//                 success(res) {
//                     if (res.statusCode === 200) {
//                         console.log(res)
//                         uni.saveImageToPhotosAlbum({
//                             filePath: res.tempFilePath,
//                             success(result) {
//                                 if (result.errMsg == 'saveImageToPhotosAlbum:ok') {
//                                     new that.Errdata('下载成功', 600, 'success').errlist()
//                                 }
//                             },
//                             fail(res) {
//                                 console.log(res)
//                                 that.getopen()
//                                 that.saveimg = 1
//                             }
//                         })
//                         downloadTask.onProgressUpdate((res) => {
//                             uni.showToast({
//                                 title: '进度:' + res.progress + '%',
//                                 icon: 'loading',
//                                 duration: 300
//                             })
//                         })
//                     }
//                 }
//             })
//         },
//         callphone(e) {
//             var that = this
//             if (that.listarr[e.currentTarget.dataset.index].ispay == 'false') {
//                 new that.Errdata('支付后可联系！', 800, 'error').errlist()
//                 return false
//             }
//             var phoneNumber = that.listarr[e.currentTarget.dataset.index].phone
//             uni.makePhoneCall({
//                 phoneNumber: phoneNumber
//             }).catch((e) => {
//                 // console.log(e)  //用catch(e)来捕获错误{makePhoneCall:fail cancel}
//             })
//         },
//         lookadress(e) {
//             console.log(e)
//             var that = this
//             var location = {
//                 "longitude": that.listarr[e.currentTarget.dataset.index].longitude,
//                 "latitude": that.listarr[e.currentTarget.dataset.index].latitude
//             }
//             location = JSON.stringify(location)
//             uni.navigateTo({
//                 url: '../../pages/lookadress/lookadress?location=' + location
//             })
//         },
//         gotoseach(e) {
//             this.page = 0
//             this.listarr = []
//             this.getuserorder()
//         },
//         keybody(e) {
//             console.log(e)
//             if (e == '') {
//                 this.gotoseach(e)
//             }
//         },
//         getstyle() {
//             var that = this
//             uni.showLoading({ title: '加载中...' })
//             var that = this
//             var arg = {
//                 "stype": that.stype,
//                 "openid": that.openid,
//             }
//             new that.Request(that.Urls.m().getstylelist, arg).modepost()
//                 .then(res => {
//                     uni.hideLoading()
//                     if (res.msg == 'suc') {
//                         that.fpttarr = res.fpttarr
//                         for (var j = 0; j < that.fpttarr.length; j++) {
//                             if (that.fpttarr[j].checked == true) {
//                                 that.fapiaoid = that.fpttarr[j].id
//                             }
//                         }
//                         that.stylelist = res.data
//                         for (var i = 0; i < that.stylelist.length; i++) {
//                             if (that.stylelist[i].stype == that.stype) {
//                                 that.current = i
//                             }
//                         }
//                         that.getuserorder()
//                     }
//                 }).catch(err => {
//                     //console.log(err)

//                 })
//         },
//         orderstype(e) {
//             console.log(e)
//             this.current = e
//             this.stype = this.stylelist[e].stype
//             this.gotoseach()
//         },
//         gotop: function (e) {  // 一键回到顶部
//             //console.log(e)
//             if (uni.pageScrollTo) {
//                 uni.pageScrollTo({
//                     scrollTop: 0
//                 })
//             } else {
//                 uni.showModal({
//                     title: '提示',
//                     content: '当前微信版本过低，无法使用该功能，请升级到最新微信版本后重试。'
//                 })
//             }
//         },
//         getuserorder() {
//             uni.showLoading({ title: '加载中...' })
//             var that = this
//             var arg = {
//                 "openid": that.openid,
//                 "page": that.page,
//                 "keyword": that.keyword,
//                 "stype": that.stype,
//             }
//             new that.Request(that.Urls.m().getuserorderlist, arg).modepost()
//                 .then(res => {
//                     uni.hideLoading()
//                     if (res.msg == 'suc') {
//                         that.nopay = res.nopay
//                         if (that.page == 0) {
//                             that.listarr = res.data
//                         } else {
//                             if (res.data.length == 0) {
//                                 that.page = Math.ceil(that.listarr.length / res.num) - 1
//                                 new that.Errdata('没有了！', 1500, 'error').errlist()
//                             } else {
//                                 that.listarr = [...that.listarr, ...res.data]
//                             }
//                         }
//                     }
//                 }).catch(err => {


//                 })
//         },
//         gopay(e) {
//             var that = this
//             if (that.listarr[e.currentTarget.dataset.index].buynow == false) {
//                 uni.showLoading({ title: '支付...' })
//                 that.listarr[e.currentTarget.dataset.index].buynow = true
//                 that.listarr[e.currentTarget.dataset.index].buytext = '支付中...'
//                 if (e.currentTarget.dataset.paystype == 'adv') {
//                     var paytype = 'orderadv'
//                     var title = '购买服务产品预付款'
//                     var total = that.listarr[e.currentTarget.dataset.index].advance
//                     var buttext = '支付预付款'
//                 }
//                 if (e.currentTarget.dataset.paystype == 'bal') {
//                     var paytype = 'orderbal'
//                     var title = '支付服务产品尾款'
//                     var total = that.listarr[e.currentTarget.dataset.index].balance
//                     var buttext = '付尾款'
//                 }
//                 var arg = {
//                     "openid": that.openid,
//                     "paytype": paytype,
//                     "title": title,
//                     "total": total,
//                     "orderid": that.listarr[e.currentTarget.dataset.index].id
//                 }
//                 new that.Request(that.Urls.m().wxpaycode, arg).modepost()
//                     .then(pay => {
//                         console.log(pay)
//                         if (pay.msg == 'suc') {
//                             uni.hideLoading()
//                             uni.requestPayment({
//                                 'appId': pay.data.appId,
//                                 'timeStamp': pay.data.timeStamp,
//                                 'nonceStr': pay.data.nonceStr,
//                                 'package': pay.data.package,
//                                 'signType': 'MD5',
//                                 'paySign': pay.data.paySign,
//                                 'success': function (res) {
//                                     console.log(res)
//                                     new that.Errdata('支付成功', 800, 'success').errlist()
//                                     that.gotoseach()
//                                 },
//                                 'fail': function (res) {
//                                     console.log(res)
//                                     new that.Errdata('您取消了！', 800, 'error').errlist()
//                                     that.listarr[e.currentTarget.dataset.index].buynow = false
//                                     that.listarr[e.currentTarget.dataset.index].buytext = buttext
//                                 },
//                                 'complete': function (res) {
//                                     console.log(res)

//                                 }
//                             })
//                         } else {
//                             that.listarr[e.currentTarget.dataset.index].buynow = false
//                             that.listarr[e.currentTarget.dataset.index].buytext = buttext
//                             new that.Errdata(pay.datatext, 1000, 'none').errlist()
//                         }
//                     }).catch(err => {
//                         //console.log(err)

//                     })
//             }
//         }
//     }
// }
</script>

<style>
.bigordertop {
    background-color: #fff;
    border-bottom: 1rpx solid #eee;
}

.searchleft {
    width: 90%;
    margin: 0 auto;
}

.searchleft {
    padding: 20rpx 0;
}

.orderul {
    padding-bottom: 40rpx;
}

.orderli {
    background-color: #fff;
    border-radius: 20rpx;
    width: 90%;
    margin: 0 auto;
    margin-top: 30rpx;
    box-shadow: 0px 3px 5px 1px #ddd;
    -webkit-box-shadow: 0px 3px 5px 1px #ddd;
}

.zgron {
    font-size: 14px;
    color: #666;
    padding: 20rpx;
    border-bottom: 1rpx solid #eee;
}

.txtasfe {
    color: #333;
}

.middbody {
    margin: 20rpx;
}

.leftmidd {
    width: 100%;
}

.leftmidd image {
    width: 100%;
    border-radius: 20rpx;
}

.rightmidd {
    margin-left: 20rpx;
}

.alltext {
    font-size: 12px;
    color: #666;
}

.title {
    font-size: 14px;
    color: #000;
    font-weight: bold;
    text-align: justify;
}

.code {
    margin-top: 15rpx;
}

.name {
    margin: 15rpx 0;
}

.bottomtext {
    padding: 20rpx;
    border-top: 1rpx solid #eee;
}

.priceinfo {
    margin-top: 20rpx;
}

.specs {
    margin-right: 10rpx;
    padding: 10rpx 20rpx;
    background-color: #eee;
    border-radius: 10rpx;
}

.price {
    font-size: 15px;
    font-weight: bold;
    color: #f00;
    margin-right: 20rpx;
}

.downclass {
    height: 70rpx;
    line-height: 70rpx;
    text-align: center;
    font-size: 12px;
    color: #fff;
}

.deacl {
    background-color: burlywood;
}

.partya {
    background-color: cadetblue;
}

.partyb {
    background-color: coral;
}

.endtext {
    height: 80rpx;
    line-height: 80rpx;
    font-size: 12px;
    text-align: center;
    color: #fff;
}

.ordercallphone {
    background-color: darkkhaki;
    border-radius: 0 0 0 20rpx;
}

.feiqi {
    background-color: deeppink;
}

.gotopay {
    background-color: darkolivegreen;
}

.gorate {
    background-color: darkseagreen;
}

.lookorder {
    background-color: forestgreen;
    border-radius: 0 0 20rpx 0;
}

.fapiao {
    background-color: blueviolet;
}

.nopay {
    background-color: #eee;
    color: #666;
}

.ttfp {
    color: #f00;
    font-size: 16px;
    font-weight: bold;
}

.getavat {
    width: 80%;
    left: 10%;
}

.warntxtcss {
    margin-top: 0;
}
</style>
