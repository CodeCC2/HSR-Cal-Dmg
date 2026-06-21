# HSR-Cal-Dmg

เว็บคำนวณดาเมจสำหรับเกม **Honkai: Star Rail**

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

## วิธีใช้งาน

```bash
npm install
npm run dev
```

เปิดเบราว์เซอร์ที่ `http://localhost:5173`

## Build สำหรับ production

```bash
npm run build
npm run preview
```

ไฟล์จะอยู่ในโฟลเดอร์ `dist/`
