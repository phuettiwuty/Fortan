# Christmas Love (React)

เว็บเล็ก ๆ ไว้ให้แฟนวันคริสต์มาส 🎄❤️

## วิธีเปิด
1) ติดตั้ง Node.js (แนะนำ LTS)
2) เปิดโฟลเดอร์โปรเจกต์ แล้วรัน:

```bash
npm install
npm run dev
```

จากนั้นเปิดลิงก์ที่ขึ้นในเทอร์มินัล (ปกติ `http://localhost:5173`)

## ปรับให้เป็นของคุณ
เปิดไฟล์ `src/App.jsx` แล้วแก้ในตัวแปร `CONFIG`:
- `herName` = ชื่อแฟน
- `yourName` = ชื่อคุณ
- `targetDate` = วัน/เวลาเป้าหมาย (เช่น 2025-12-25)
- `photos` = รายการรูป + คำบรรยาย

รูปอยู่ใน `public/assets/`
- เปลี่ยน `photo1.jpg`, `photo2.jpg`, `photo3.jpg` เป็นรูปของคุณได้เลย
- ไอคอนแท็บเว็บ: `public/assets/icon.png`

(ตัวเลือก) ใส่เพลง:
- วางไฟล์ชื่อ `song.mp3` ไว้ที่ `public/assets/song.mp3`

## Build เป็นไฟล์สำหรับอัปขึ้นโฮสต์
```bash
npm run build
```
ไฟล์จะอยู่ในโฟลเดอร์ `dist/`
