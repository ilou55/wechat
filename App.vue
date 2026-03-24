<script>
import { login } from "@/api/login"

export default {
	onLaunch: function () {
		console.log('App Launch')

	},
	onShow: function () {
		wx.getPrivacySetting({
			success(res) {
				console.log('是否需要授权：', res.needAuthorization, '隐私协议的名称为：', res.privacyContractName);
				if (res.needAuthorization) {
					// that.globalData.privacyContractName = res.privacyContractName;
					// that.globalData.showPrivacy = true;
				} else {
					// that.globalData.showPrivacy = false;
				}
			}
		});

		console.log('App Show')
		// uni.requirePrivacyAuthorize({
		// 	success: () => { // 用户同意隐私协议
		// 		uni.getLocation({ // 获取定位
		// 			type: 'gcj02',
		// 			success(res) {
		// 				console.log('定位成功', res.latitude, res.longitude)
		// 			},
		// 			fail(err) { // 获取定位失败
		// 				console.log('定位失败', err)
		// 				// uni.showModal({
		// 				// 	title: '需要定位权限',
		// 				// 	content: '请在设置中开启定位权限',
		// 				// 	success(res) {
		// 				// 		if (res.confirm) {
		// 				// 			uni.openSetting() // 打开系统设置让用户开启定位权限
		// 				// 		}
		// 				// 	}
		// 				// })
		// 			}
		// 		})
		// 	}
		// })
		//获取openid
		login()
	},
	onHide: function () {
		console.log('App Hide')
	}
}
</script>

<style>
@import "@/common/styles/base.css";

page {
	background-color: white;
}

/*每个页面公共css */
</style>
