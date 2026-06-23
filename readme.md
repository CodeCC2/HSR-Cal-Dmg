# HSR-Cal-Dmg

เว็บคำนวณดาเมจสำหรับเกม **Honkai: Star Rail**

## 🌐 เปิดใช้งานออนไลน์

**[https://codecc2.github.io/HSR-Cal-Dmg/](https://codecc2.github.io/HSR-Cal-Dmg/)**

> ฟีเจอร์ดึง UID ต้องใช้ API proxy — deploy บน Vercel เพื่อใช้งานครบ หรือรัน `npm run dev` ในเครื่อง

## วิธีใช้งาน

### แบบเปิดไฟล์ตรง ๆ
ดับเบิลคลิกเปิด `index.html` — คำนวณดาเมจด้วยตนเองได้ทันที

### แบบดึง UID (แนะนำ)
```bash
npm run dev
```
เปิด `http://localhost:8787` → ใส่ UID → เลือกตัวละคร → คำนวณอัตโนมัติ

### Deploy บน Vercel (UID import ออนไลน์)
```bash
npx vercel --prod
```
ได้ทั้งเว็บ + API proxy ในที่เดียว

## ฟีเจอร์

- คำนวณดาเมจแบบ real-time ตามสูตรมาตรฐาน
- **ดึงสเตตัสจาก UID** (MiHomo API ผ่าน proxy)
- เลือกตัวละครจาก Showcase → เติม ATK/CRIT/DMG% อัตโนมัติ
- รองรับสเกล ATK / DEF / HP
- แสดงดาเมจไม่ CRIT, CRIT และค่าเฉลี่ย
- UI ภาษาไทย

## ดึง UID — ข้อกำหนด

- ต้องใส่ตัวละครใน **Showcase** ในเกม (ช่องโชว์ตัวละคร)
- Skill MV บางสกิลซับซ้อน — ระบบพยายาม parse จากคำอธิบาย แต่อาจต้องแก้เอง
- GitHub Pages เรียก API ผ่าน Vercel proxy (`hsr-cal-dmg.vercel.app`)

## สูตรที่ใช้

```
DMG = Base × CRIT × DMG% × DEF × RES × Vulnerability × Mitigation × Broken
```

อ้างอิงจาก [KQM SRL Damage Formula](https://srl.keqingmains.com/combat-mechanics/damage/damage-formula)

## โครงสร้างไฟล์

```
index.html
css/styles.css
js/calculator.js    ← สูตรคำนวณ
js/api.js           ← ดึงข้อมูล UID
js/uid-import.js    ← UI นำเข้าตัวละคร
js/app.js
api/mihomo.js       ← Vercel API proxy
scripts/dev-server.js ← dev server + proxy
```
