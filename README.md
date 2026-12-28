# Remote Lucky Wheel

เว็บวงล้อสุ่มแบบแยกอุปกรณ์:
- `/admin` เปิดบนมือถือเพื่อควบคุม
- `/display` เปิดบนคอมพิวเตอร์/โปรเจกเตอร์เพื่อแสดงผล
- ทั้งสองเครื่องใส่รหัสห้องเดียวกัน
- ผู้ควบคุมใช้ PIN เดียวกับ `ADMIN_PIN` บนเซิร์ฟเวอร์
- ค่าเริ่มต้นสำหรับทดสอบในเครื่อง: `246810`

## Run locally
1. ติดตั้ง Node.js 18 ขึ้นไป
2. รัน `npm install`
3. รัน `npm start`
4. เปิด `http://localhost:3000/admin` และ `http://localhost:3000/display`

## Deploy on Render
สร้าง Web Service จาก GitHub repository นี้:
- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`
- Environment Variable: `ADMIN_PIN` = รหัสลับที่คุณกำหนดเอง

หลัง deploy:
- มือถือ: `https://YOUR-SERVICE.onrender.com/admin`
- คอมพิวเตอร์: `https://YOUR-SERVICE.onrender.com/display`
- ใช้รหัสห้องเดียวกันทั้งสองเครื่อง

## Important
เวอร์ชันเริ่มต้นเก็บข้อมูลห้องไว้ในหน่วยความจำของเซิร์ฟเวอร์ (ไม่ใช่ฐานข้อมูลถาวร) หาก Render รีสตาร์ตหรือเซิร์ฟเวอร์พัก ข้อมูลห้อง/ประวัติอาจหาย ควรเพิ่มฐานข้อมูลถาวรก่อนใช้งานงานใหญ่หรือมีหลายห้องพร้อมกัน
