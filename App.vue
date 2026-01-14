<script>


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
		uni.requirePrivacyAuthorize({
			success: () => {
				uni.getLocation({
					type: 'gcj02',
					success(res) {
						console.log('定位成功', res.latitude, res.longitude)
					},
					fail(err) {
						console.log('定位失败', err)
						uni.showModal({
							title: '需要定位权限',
							content: '请在设置中开启定位权限',
							success(res) {
								if (res.confirm) {
									uni.openSetting()
								}
							}
						})
					}
				})
			}
		})

	},
	onHide: function () {
		console.log('App Hide')
	}
}
</script>

<style>
.row,
.flex {
	display: flex;
}

.between {
	justify-content: space-between;
}

.center {
	align-items: center;
}

.flex-col {
	display: flex;
	flex-direction: column;
}

/*每个页面公共css */
</style>
