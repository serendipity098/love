// pages/bucket/bucket.js
const app = getApp()
const cloud = require('../../utils/cloud.js')

function parseDate(str) {
  const parts = str.split('-').map(Number)
  return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1)
}

function getDaysText(targetDate, now) {
  const t = parseDate(targetDate)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const ty = new Date(t.getFullYear(), t.getMonth(), t.getDate())
  let d = new Date(today)
  d.setHours(0, 0, 0, 0)
  ty.setHours(0, 0, 0, 0)
  let diff = Math.ceil((ty - d) / (24 * 60 * 60 * 1000))
  if (diff > 0) return '还有 ' + diff + ' 天'
  if (diff === 0) return '就是今天'
  return '已过 ' + (-diff) + ' 天'
}

Page({
  data: {
    bucketList: [],
    doneCount: 0,
    reminderList: [],
    themeSkin: 'cream'
  },

  onLoad() {
    this.refresh()
  },

  onShow() {
    this.setData({ themeSkin: app.globalData.themeSkin || 'cream' })
    if (app.isCloudEnabled()) {
      app.refreshFromCloud(() => this.refresh())
    } else {
      this.refresh()
    }
  },

  refresh() {
    const bucketList = app.globalData.bucketList || []
    const doneCount = bucketList.filter((x) => x.done).length
    let reminderList = app.globalData.reminderList || []
    const anniversary = app.globalData.anniversaryDate
    if (anniversary && !reminderList.some((r) => r.type === 'anniversary')) {
      reminderList = [
        { id: 'anniversary', type: 'anniversary', name: '恋爱纪念日', date: anniversary, daysText: '' },
        ...reminderList
      ]
    }
    const now = new Date()
    reminderList = reminderList.map((r) => {
      if (r.type === 'anniversary') {
        const start = parseDate(r.date)
        const days = Math.floor((now - start) / (24 * 60 * 60 * 1000))
        return { ...r, daysText: '已相爱 ' + (days >= 0 ? days : 0) + ' 天' }
      }
      return { ...r, daysText: getDaysText(r.date, now) }
    })
    this.setData({ bucketList, doneCount, reminderList })
  },

  onToggleBucket(e) {
    const id = e.currentTarget.dataset.id
    const item = app.globalData.bucketList.find((x) => x.id === id)
    if (!item) return
    const newDone = !item.done
    if (app.isCloudEnabled()) {
      cloud.updateBucketItem(id, { done: newDone }, (err) => {
        if (err) {
          wx.showToast({ title: '同步失败', icon: 'none' })
          return
        }
        app.refreshFromCloud(() => this.refresh())
      })
    } else {
      const list = app.globalData.bucketList.map((x) =>
        x.id === id ? { ...x, done: newDone } : x
      )
      app.saveBucketList(list)
      const doneCount = list.filter((x) => x.done).length
      this.setData({ bucketList: list, doneCount })
    }
  },

  onAddBucket() {
    wx.navigateTo({ url: '/pages/bucket-add/bucket-add' })
  },

  onAddReminder() {
    wx.navigateTo({
      url: '/pages/reminder-edit/reminder-edit'
    })
  }
})
