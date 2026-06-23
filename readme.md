# HSR-Cal-Dmg

เว็บคำนวณดาเมจสำหรับเกม **Honkai: Star Rail**

## วิธีใช้งาน

**ดับเบิลคลิกเปิด `index.html` ในเบราว์เซอร์ได้เลย** — ไม่ต้องติดตั้งอะไร ไม่ต้องเปิด server

หรือลากไฟล์ `index.html` ไปวางใน Chrome / Firefox / Edge ก็ใช้ได้

## ฟีเจอร์

- คำนวณดาเมจแบบ real-time ตามสูตรมาตรฐาน
- รองรับสเกล ATK / DEF / HP
- แสดงดาเมจไม่ CRIT, CRIT และค่าเฉลี่ย
- แสดง breakdown ของ multiplier แต่ละตัว
- รองรับธาตุทั้ง 7 ประเภท
- UI ภาษาไทย พร้อมธีมสไตล์เกม

## สูตรที่ใช้

```
DMG = Base × CRIT × DMG% × DEF × RES × Vulnerability × Mitigation × Broken
```

อ้างอิงจาก [KQM SRL Damage Formula](https://srl.keqingmains.com/combat-mechanics/damage/damage-formula)

## โครงสร้างไฟล์

```
index.html          ← เปิดไฟล์นี้
css/styles.css
js/calculator.js    ← logic คำนวณ
js/app.js           ← UI
```

## Deploy ออนไลน์ (ถ้าต้องการ)

อัปโหลดไฟล์ทั้งหมดไป GitHub Pages, Netlify หรือ hosting ใดก็ได้ — เป็น static files ล้วน ๆ ไม่ต้องมี backend
