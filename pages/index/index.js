// pages/index/index.js
const app = getApp()

Page({
  data: {
    loveDays: 520,
    timelineList: [],
    themeSkin: 'cream'
  },

  onLoad() {
    this.computeLoveDays()
    this.setData({
      timelineList: app.globalData.timelineList,
      themeSkin: app.globalData.themeSkin || 'cream'
    })
  },

  onShow() {
    if (app.isCloudEnabled()) {
      app.refreshFromCloud(() => {
        this.setData({
          timelineList: app.globalData.timelineList,
          themeSkin: app.globalData.themeSkin || 'cream'
        })
        this.computeLoveDays()
      })
    } else {
      this.setData({
        timelineList: app.globalData.timelineList,
        themeSkin: app.globalData.themeSkin || 'cream'
      })
      this.computeLoveDays()
    }
  },

  computeLoveDays() {
    const anniversary = app.globalData.anniversaryDate
    if (!anniversary) {
      this.setData({ loveDays: 520 })
      return
    }
    const start = new Date(anniversary.replace(/-/g, '/'))
    const now = new Date()
    const days = Math.floor((now - start) / (24 * 60 * 60 * 1000))
    this.setData({ loveDays: days >= 0 ? days : 0 })
  },

  onAddDynamic() {
    wx.navigateTo({
      url: '/pages/post/post'
    })
  }
})
