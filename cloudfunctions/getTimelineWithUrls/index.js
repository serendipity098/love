// 云函数：获取时光轴列表，并将云存储图片 fileID 转为临时链接（解决对方看不到图的问题）
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  try {
    const res = await db.collection('timeline').orderBy('time', 'desc').get()
    const list = (res.data || []).map(d => ({ ...d, id: d._id }))
    const fileIDs = list.map(d => d.image).filter(url => url && typeof url === 'string' && url.indexOf('cloud://') === 0)
    if (fileIDs.length === 0) return { err: null, list }
    const tempRes = await cloud.getTempFileURL({ fileList: fileIDs })
    const urlMap = {}
    ;(tempRes.fileList || []).forEach(item => {
      urlMap[item.fileID] = item.tempFileURL || item.fileID
    })
    list.forEach(item => {
      if (item.image && urlMap[item.image]) item.image = urlMap[item.image]
    })
    return { err: null, list }
  } catch (err) {
    return { err: err.message || 'getTimelineWithUrls fail', list: [] }
  }
}
