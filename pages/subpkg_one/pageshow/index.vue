<template>
    <view>

        <view class="infoclass">

            <view class="topvideo" v-if="mediavideoshow && !checklist">
                <video class="myvideo" id="myvideo" :autoplay="true" :custom-cache="false"
                    :src="pageinfo.videourl"></video>
            </view>

            <view :class="mediavideoshow ? 'usertext' : 'usertext magtb'"
                v-if="pageinfo.title != undefined && !checklist">
                <u-row justify="left">
                    <view class="leftavtimg">
                        <image class="avatarimage" data-type="info" :src="pageinfo.avatarUrl" mode="aspectFill"></image>
                    </view>
                    <view class="nickName">
                        {{ pageinfo.nickName }}
                    </view>
                    <view class="rightimino">
                        {{ pageinfo.setime }}
                    </view>
                </u-row>
            </view>

            <view class="imgarr" v-if="mediapicurlshow">
                <block v-for="(item, index) in pageinfo.picurl" :key="index">
                    <view
                        :class="(pageinfo.picurl.length == 1 || index == 2 || index == 5 || index == 8) ? 'picimgarr nobor' : 'picimgarr'"
                        @click="picpreview" :data-index="index"
                        :style="'width:' + (allwidth * 0.9 * widthx) + 'px;height:' + (allwidth * 0.9 * widthx) + 'px;'">
                        <image class="piclass" :src="item" role="img"
                            :style="'width:' + (allwidth * 0.9 * widthx) + 'px;height:' + (allwidth * 0.9 * widthx) + 'px;'"
                            mode="aspectFill" v-if="pageinfo.imgbili[index] > 0.95 && pageinfo.imgbili[index] < 1.1">
                        </image>
                        <image class="piclass" :src="item" role="img"
                            :style="'width:' + (allwidth * 0.9 * widthx) + 'px;margin-top: -' + (((allwidth * 0.9 * widthx) / pageinfo.imgbili[index]) - (allwidth * 0.9 * widthx)) / 2 + 'px;'"
                            mode="widthFix" v-if="pageinfo.imgbili[index] < 0.95"></image>
                        <image class="piclass" :src="item" role="img"
                            :style="'height:' + (allwidth * 0.9 * widthx) + 'px;margin-left: -' + (((allwidth * 0.9 * widthx) * pageinfo.imgbili[index]) - (allwidth * 0.9 * widthx)) / 2 + 'px;'"
                            mode="heightFix" v-if="pageinfo.imgbili[index] > 1.1"></image>
                    </view>
                </block>
                <view class="cl"></view>
            </view>

            <view class="content">
                <u-parse :content="pageinfo.content"></u-parse>
            </view>

        </view>

        <view class="bottombbb"></view>

        <view class="bottomphone" v-if="phoneshow || showkf">
            <view class="mids">
                <u-row justify="space-between">
                    <u-col span="8">
                        <view>
                            <view v-if="phoneshow">
                                <block v-for="(item, index) in pageinfo.phone" :key="index">
                                    <view @click="callphone" :data-index="index" class="phoness">{{ phonetxt }}{{ index + 1 }}
                                    </view>
                                </block>
                                <view class="cl"></view>
                            </view>
                        </view>
                    </u-col>
                    <u-col span="4">
                        <view class="consub">
                            <view v-if="showkf">
                                <button open-type="contact">
                                    <u-icon name="https://qishunyi.com/upload/image/kefu.png" label="在线客服"
                                        labelPos="left" labelSize="14px" space="5px" labelColor="#333"
                                        size="22"></u-icon>
                                </button>
                            </view>
                        </view>
                    </u-col>
                </u-row>
            </view>
        </view>

        <getOpenid ref="getOpenid" @postuserinfo="thisuserinfo"></getOpenid>

    </view>
</template>

<script>
export default {
    data() {
        return {
            openid: '',
            stype: '',
            pageinfo: '',
            checklist: true,
            mediavideoshow: false,
            mediapicurlshow: false,
            allwidth: 0,
            phoneshow: false,
            showkf: false,
            widthx: 0.33,
            phonetxt: '',
            safeimg: '',
            userinfo: '',
            invite: ''
        }
    },
    onLoad(e) {
        console.log(e)
        var that = this
        if (e.invite != undefined) {
            that.invite = e.invite
        }
        if (e.openid != undefined) {
            that.openid = e.openid
        }
        if (e.stype != undefined) {
            that.stype = e.stype
        }
        if (e.id != undefined) {
            that.id = e.id
        }
        that.getpginfo()
        var allpstr = uni.getLaunchOptionsSync()
        var pstr = allpstr.scene
        if (pstr != 1154) {
            that.$refs.getOpenid.getopenid()
            var a = setInterval(function () {
                if (that.userinfo.openid != undefined && that.invite != '') {
                    that.getinvite()
                    clearInterval(a)
                }
            }, 100)
        }
    },
    onReady(e) {
        var that = this
        that.allwidth = uni.getSystemInfoSync().windowWidth
        console.log(that.allwidth)
    },
    onShareAppMessage: function (e) {
        //console.log(e)
        var that = this
        if (e.from === 'button') {
            // 来自页面内转发按钮
            console.log(e.target)
        }
        if (that.pageinfo.picurl.length > 0) {
            var imgurl = that.pageinfo.picurl[0]
        } else {
            var imgurl = that.safeimg
        }
        var img = imgurl
        var title = that.pageinfo.title
        var urlstr = 'pages/pageshow/pageshow?stype=' + that.stype + '&invite=' + that.userinfo.invitecode

        return {
            title: title,
            imageUrl: img,
            path: urlstr,
            success: function (e) {
                console.log(e)
                // 转发成功
            },
            fail: function (e) {
                console.log(e)
                // 转发失败
            }
        }
    },
    onShareTimeline: function (e) {
        var that = this
        if (that.pageinfo.picurl.length > 0) {
            var imgurl = that.pageinfo.picurl[0]
        } else {
            var imgurl = that.safeimg
        }
        var img = imgurl
        var title = that.pageinfo.title
        return {
            title: title,
            query: 'stype=' + that.stype + '&invite=' + that.userinfo.invitecode,
            imageUrl: imgurl
        }
    },
    methods: {
        getinvite(e) {
            var that = this
            var arg = {
                "openid": that.userinfo.openid,
                "invite": that.invite,
                "pagetxt": 'pageshow',
                "infoid": that.pageinfo.id
            }
            new that.Request(that.Urls.m().getinvitecode, arg).modepost()
                .then(res => {
                    if (res.msg == 'suc') {

                    } else {
                        new that.Errdata(res.datatext).errlist()
                    }
                }).catch(err => {


                })
        },
        thisuserinfo(e) {
            console.log(e)
            this.openid = e.openid
            this.userinfo = e
        },
        picpreview(e) {
            console.log(e)
            var that = this
            var imgurls = that.pageinfo.picurl
            uni.previewImage({
                current: e.currentTarget.dataset.index,
                urls: imgurls,
            })
        },
        callphone(e) {
            var that = this
            var phoneNumber = that.pageinfo.phone[e.currentTarget.dataset.index]
            uni.makePhoneCall({
                phoneNumber: phoneNumber
            }).catch((e) => {
                // console.log(e)  //用catch(e)来捕获错误{makePhoneCall:fail cancel}
            })
        },
        getpginfo(e) {
            var that = this
            uni.showLoading({ title: '加载中...' })
            var arg = {
                "stype": that.stype,
                "id": that.id,
                "openid": that.userinfo.openid,
            }
            new that.Request(that.Urls.m().getpagesinfo, arg).modepost()
                .then(res => {
                    uni.hideLoading()
                    if (res.msg == 'suc') {
                        that.pageinfo = res.data
                        that.safeimg = res.safeimg
                        if (that.pageinfo.videourl != '') {
                            that.mediavideoshow = true
                        }
                        if (that.pageinfo.picurl.length > 0) {
                            that.mediapicurlshow = true
                        }
                        if (that.pageinfo.picurl.length == 1) {
                            that.widthx = 0.98
                        } else if (that.pageinfo.picurl.length == 2 || that.pageinfo.picurl.length == 4) {
                            that.widthx = 0.49
                        } else {
                            that.widthx = 0.33
                        }
                        if (that.pageinfo.phone.length > 0) {
                            that.phoneshow = true
                        }
                        if (that.pageinfo.showkefu) {
                            that.showkf = true
                        }
                        uni.setNavigationBarTitle({
                            title: that.pageinfo.title
                        })
                        that.checklist = res.checklist
                        that.phonetxt = res.phonetxt
                    } else {
                        new that.Errdata(res.datatext).errlist()
                        setTimeout(function () {
                            uni.navigateBack({
                                delta: 1
                            }).catch((e) => {
                                uni.switchTab({
                                    url: '../../pages/user/user'
                                })
                            })
                        }, 800)
                    }
                }).catch(err => {
                    //console.log(err)

                })
        }
    }
}
</script>

<style>
button {
    padding: 0;
    margin: 0;
    border: 0;
    border-radius: 0;
    background: none;
    line-height: none;
}

button::after {
    border: none;
    background-color: none;
}

.infoclass {
    width: 90%;
    margin: 0 auto;
}


.magtb {
    margin: 30rpx 0;
}

.leftavtimg {
    width: 60rpx;
    height: 60rpx;
}

.avatarimage {
    width: 100%;
    height: 100%;
    border-radius: 30rpx;
}

.nickName {
    font-size: 14px;
    color: #555;
    margin-left: 10rpx;
    margin-right: 30rpx;
}

.rightimino {
    font-size: 12px;
    color: #666;
    margin-right: 40rpx;
}




.bottombbb {
    height: 140rpx;
    width: 100%;
}

.bottomphone {
    position: fixed;
    left: 0;
    bottom: 0;
    background-color: beige;
    width: 100%;
    border-top: 1rpx solid #eee;
    border-top: 1rpx solid #eee;
    border-bottom: 1rpx solid #eee;
    box-shadow: 0px 3px 5px 1px #ddd;
    -webkit-box-shadow: 0px 3px 5px 1px #ddd;
}

.mids {
    width: 90%;
    margin: 0 auto;
    padding: 20rpx 0;
}

.phoness {
    float: left;
    color: #555;
    font-size: 14px;
    height: 60rpx;
    line-height: 60rpx;
    padding: 0 25rpx;
    border-radius: 30rpx;
    border: 1rpx dotted #aaa;
    margin-right: 15rpx;
}

.consub {
    padding-left: 20rpx;
    border-left: 1rpx solid #aaa;
}
</style>
