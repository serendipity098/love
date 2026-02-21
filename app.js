// app.js
// 恋爱小程序 - 我们的时光（支持云开发多设备同步）
const cloud = require('./utils/cloud.js')

App({
  globalData: {
    anniversaryDate: null,
    timelineList: [],
    bucketList: [],
    reminderList: [],
    myStatus: '想你了',
    partnerStatus: '在忙',
    themeSkin: 'cream'
  },

  onLaunch() {
    this.loadStorage()
    if (cloud.initCloud()) {
      this.refreshFromCloud(() => {})
    }
  },

  loadStorage() {
    try {
      const anniversary = wx.getStorageSync('anniversaryDate')
      if (anniversary) this.globalData.anniversaryDate = anniversary

      const timeline = wx.getStorageSync('timelineList')
      if (timeline && timeline.length) this.globalData.timelineList = timeline

      const bucket = wx.getStorageSync('bucketList')
      if (bucket && bucket.length) this.globalData.bucketList = bucket

      const reminder = wx.getStorageSync('reminderList')
      if (reminder && reminder.length) this.globalData.reminderList = reminder

      const myStatus = wx.getStorageSync('myStatus')
      if (myStatus) this.globalData.myStatus = myStatus

      const partnerStatus = wx.getStorageSync('partnerStatus')
      if (partnerStatus) this.globalData.partnerStatus = partnerStatus

      const theme = wx.getStorageSync('themeSkin')
      if (theme) this.globalData.themeSkin = theme
    } catch (e) {
      console.error('loadStorage error', e)
    }
  },

  isCloudEnabled() {
    return cloud.isCloudEnabled()
  },

  /** 从云拉取全部数据并写入 globalData（多设备同步用） */
  refreshFromCloud(cb) {
    if (!cloud.isCloudEnabled()) return cb()
    let done = 0
    const total = 4
    const check = () => {
      done++
      if (done >= total) cb()
    }

    cloud.getTimeline((err, list) => {
      if (!err && list) {
        this.globalData.timelineList = list
        wx.setStorageSync('timelineList', list)
      }
      check()
    })
    cloud.getBucket((err, list) => {
      if (!err && list) this.globalData.bucketList = list
      check()
    })
    cloud.getReminders((err, list) => {
      if (!err && list) this.globalData.reminderList = list
      check()
    })
    cloud.getSettings((err, doc) => {
      if (!err && doc) {
        if (doc.anniversaryDate) this.globalData.anniversaryDate = doc.anniversaryDate
        if (doc.myStatus) this.globalData.myStatus = doc.myStatus
        if (doc.partnerStatus) this.globalData.partnerStatus = doc.partnerStatus
        if (doc.themeSkin) this.globalData.themeSkin = doc.themeSkin
        wx.setStorageSync('anniversaryDate', doc.anniversaryDate || '')
        wx.setStorageSync('myStatus', doc.myStatus || '')
        wx.setStorageSync('partnerStatus', doc.partnerStatus || '')
        wx.setStorageSync('themeSkin', doc.themeSkin || '')
      }
      check()
    })
  },

  saveAnniversary(date) {
    this.globalData.anniversaryDate = date
    wx.setStorageSync('anniversaryDate', date)
    if (cloud.isCloudEnabled()) {
      cloud.saveSettings({
        anniversaryDate: date,
        myStatus: this.globalData.myStatus,
        partnerStatus: this.globalData.partnerStatus,
        themeSkin: this.globalData.themeSkin
      }, () => {})
    }
  },

  saveTimelineList(list) {
    this.globalData.timelineList = list
    wx.setStorageSync('timelineList', list)
  },

  saveBucketList(list) {
    this.globalData.bucketList = list
    wx.setStorageSync('bucketList', list)
  },

  saveReminderList(list) {
    this.globalData.reminderList = list
    wx.setStorageSync('reminderList', list)
  },

  saveMyStatus(status) {
    this.globalData.myStatus = status
    wx.setStorageSync('myStatus', status)
    if (cloud.isCloudEnabled()) {
      cloud.saveSettings({
        anniversaryDate: this.globalData.anniversaryDate,
        myStatus: status,
        partnerStatus: this.globalData.partnerStatus,
        themeSkin: this.globalData.themeSkin
      }, () => {})
    }
  },

  savePartnerStatus(status) {
    this.globalData.partnerStatus = status
    wx.setStorageSync('partnerStatus', status)
    if (cloud.isCloudEnabled()) {
      cloud.saveSettings({
        anniversaryDate: this.globalData.anniversaryDate,
        myStatus: this.globalData.myStatus,
        partnerStatus: status,
        themeSkin: this.globalData.themeSkin
      }, () => {})
    }
  },

  saveThemeSkin(skin) {
    this.globalData.themeSkin = skin
    wx.setStorageSync('themeSkin', skin)
    if (cloud.isCloudEnabled()) {
      cloud.saveSettings({
        anniversaryDate: this.globalData.anniversaryDate,
        myStatus: this.globalData.myStatus,
        partnerStatus: this.globalData.partnerStatus,
        themeSkin: skin
      }, () => {})
    }
  }
})
