'use client'

let cloudbase: any = null
let app: any = null
let authInstance: any = null
let dbInstance: any = null

const PUBLISHABLE_KEY = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjlkMWRjMzFlLWI0ZDAtNDQ4Yi1hNzZmLWIwY2M2M2Q4MTQ5OCJ9.eyJpc3MiOiJodHRwczovL3RlbmNlbnQtY2xvdWQtMmdrYTlhNnBiNjlkMDAwMC5hcC1zaGFuZ2hhaS50Y2ItYXBpLnRlbmNlbnRjbG91ZGFwaS5jb20iLCJzdWIiOiJhbm9uIiwiYXVkIjoidGVuY2VudC1jbG91ZC0yZ2thOWE2cGI2OWQwMDAwIiwiZXhwIjo0MDc3OTI5OTQ5LCJpYXQiOjE3NzQyNDY3NDksIm5vbmNlIjoiOE9DRzlTbVFUUkdFcW9XaHN5dUZOUSIsImF0X2hhc2giOiI4T0NHOVNtUVRSR0Vxb1doc3l1Rk5RIiwibmFtZSI6IkFub255bW91cyIsInNjb3BlIjoiYW5vbnltb3VzIiwicHJvamVjdF9pZCI6InRlbmNlbnQtY2xvdWQtMmdrYTlhNnBiNjlkMDAwMCIsInVzZXJfdHlwZSI6IiIsImNsaWVudF90eXBlIjoiY2xpZW50X3VzZXIiLCJpc19zeXN0ZW1fYWRtaW4iOmZhbHNlfQ.gqfFBv4JMifzL1iuaIj4U59wQPzyKui3_k2G_Z6eSmocp3rTVsGLCfa1PClOONDgNKUyWqeG0GG3OFC7crzKNn7Q-c1NphLd0Sy5_3u8oM6g8ixTKkNK1loQXxAJIhgbE1FrLHZxlBuUwzpc91P0IzFE2B8f0VMwpdpuiKija9NwLjH7MEN3YU96-a7H6P50c8vtR-DnTcf82xJXJGhE3luC6RmA_hhEGMgpNphgKb6YurBQIchPkIPkQq0aJxpHXhUPUUnMoi5jP3Sc15Rp_SrTYWEnXWKhcNrI6h4eiOwmFDFU1OTDmAsRN7u9VCjFBR-gy4RJEA1ZaOQKVa8pvA'

if (typeof window !== 'undefined') {
  const initCloudBase = async () => {
    if (!cloudbase) {
      const module = await import('@cloudbase/js-sdk')
      cloudbase = module.default
      
      app = cloudbase.init({
        env: 'tencent-cloud-2gka9a6pb69d0000',
        region: 'ap-shanghai',
        accessKey: PUBLISHABLE_KEY,
        auth: { detectSessionInUrl: true }
      })
      
      authInstance = app.auth
      dbInstance = app.database()
    }
  }
  
  initCloudBase()
}

export const getAuth = () => authInstance
export const getDb = () => dbInstance
export const getApp = () => app
export default { getAuth, getDb, getApp }
