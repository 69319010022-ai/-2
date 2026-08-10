// ที่อยู่ของ API (backend ที่ deploy ไว้แล้วบน Vercel) — ทุกไฟล์ฟีเจอร์เรียกใช้ตัวแปรนี้
const API_BASE = 'https://back-end-five-phi.vercel.app/api';

// วันที่ปัจจุบัน รูปแบบ YYYY-MM-DD ให้ตรงกับที่ backend ต้องการ
function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

// ฟังก์ชันกลางสำหรับยิง request ไปที่ API — ทุกไฟล์ฟีเจอร์เรียกใช้ตัวนี้แทนการเขียน fetch() ซ้ำๆ
async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'เกิดข้อผิดพลาดจากเซิร์ฟเวอร์');
  return data;
}