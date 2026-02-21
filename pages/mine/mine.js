// pages/mine/mine.js
const app = getApp()

const STATUS_OPTIONS = ['想你了', '在忙', '郁闷中', '开心', '等你哦']

Page({
  data: {
    anniversaryDate: '',
    myStatus: '想你了',
    partnerStatus: '在忙',
    themeSkin: 'cream'
  },

  onLoad() {
    this.syncFromApp()
  },

  onShow() {
    if (app.isCloudEnabled()) {
      app.refreshFromCloud(() => this.syncFromApp())
    } else {
      this.syncFromApp()
    }
  },

  syncFromApp() {
    this.setData({
      anniversaryDate: app.globalData.anniversaryDate || '',
      myStatus: app.globalData.myStatus || '想你了',
      partnerStatus: app.globalData.partnerStatus || '在忙',
      themeSkin: app.globalData.themeSkin || 'cream'
    })
  },

  onAnniversaryChange(e) {
    const date = e.detail.value
    app.saveAnniversary(date)
    this.setData({ anniversaryDate: date })
    wx.showToast({ title: '已设置纪念日' })
  },

  onSetMyStatus() {
    wx.showActionSheet({
      itemList: STATUS_OPTIONS,
      success: (res) => {
        const status = STATUS_OPTIONS[res.tapIndex]
        app.saveMyStatus(status)
        this.setData({ myStatus: status })
      }
    })
  },

  onSetPartnerStatus() {
    wx.showActionSheet({
      itemList: STATUS_OPTIONS,
      success: (res) => {
        const status = STATUS_OPTIONS[res.tapIndex]
        app.savePartnerStatus(status)
        this.setData({ partnerStatus: status })
      }
    })
  },

  onThemeChange(e) {
    const skin = e.currentTarget.dataset.skin
    app.saveThemeSkin(skin)
    this.setData({ themeSkin: skin })
    wx.showToast({ title: '已切换主题' })
  }
})
