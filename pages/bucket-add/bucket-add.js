const app = getApp()
const cloud = require('../../utils/cloud.js')

Page({
  data: { title: '' },
  onInput(e) { this.setData({ title: e.detail.value }) },
  onSubmit() {
    const title = this.data.title.trim()
    if (!title) { wx.showToast({ title: '写一个愿望吧', icon: 'none' }); return }
    if (app.isCloudEnabled()) {
      cloud.addBucketItem({ title, done: false }, (err) => {
        if (err) {
          wx.showToast({ title: '添加失败，请重试', icon: 'none' })
          return
        }
        app.refreshFromCloud(() => {})
        wx.showToast({ title: '已添加' })
        setTimeout(() => wx.navigateBack(), 500)
      })
    } else {
      const list = app.globalData.bucketList || []
      list.push({ id: Date.now().toString(), title, done: false })
      app.saveBucketList(list)
      wx.showToast({ title: '已添加' })
      setTimeout(() => wx.navigateBack(), 500)
    }
  }
})
