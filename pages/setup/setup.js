const app = getApp()

Page({
  data: { inviteCode: '', err: '' },
  onCodeInput(e) { this.setData({ inviteCode: e.detail.value, err: '' }) },
  onCreate() {
    wx.cloud.callFunction({ name: 'room', data: { action: 'create' } })
      .then(res => {
        const d = res.result
        if (d && d.err) { this.setData({ err: d.err }); return }
        app.globalData.roomId = d.roomId
        app.globalData.inviteCode = d.inviteCode
        app.globalData.needSetup = false
        wx.showToast({ title: '创建成功' })
        wx.reLaunch({ url: '/pages/index/index' })
      })
      .catch(err => this.setData({ err: err.errMsg || '创建失败' }))
  },
  onJoin() {
    const code = this.data.inviteCode.trim()
    if (!code) { this.setData({ err: '请输入邀请码' }); return }
    wx.cloud.callFunction({ name: 'room', data: { action: 'join', inviteCode: code } })
      .then(res => {
        const d = res.result
        if (d && d.err) { this.setData({ err: d.err }); return }
        app.globalData.roomId = d.roomId
        app.globalData.needSetup = false
        wx.showToast({ title: '加入成功' })
        wx.reLaunch({ url: '/pages/index/index' })
      })
      .catch(err => this.setData({ err: err.errMsg || '加入失败' }))
  }
})
