# Estimated Cost Dashboard

React/Vite rewrite ของไฟล์ `Estimated_Cost_Dashboard_v5.html` เพื่อให้แก้ไขง่าย, review บน GitHub ได้, และ deploy เป็น static web app ได้

ไฟล์อ้างอิงหลักสำหรับเทียบพฤติกรรมเดิมคือ `legacy/Estimated_Cost_Dashboard_v5.html`

## โครงสร้างโปรเจกต์

```text
src/
  App.jsx
  components/
  data/
    estimations.js
    users.js
    approvalRules.js
  features/
    approvals/workflow.js
    approvals/estimationCopies.js
    sla/slaStatus.js
    anomaly/anomalyDetection.js
    filters/filterEstimations.js
  utils/format.js
legacy/
  Estimated_Cost_Dashboard_v5.html
```

## รันในเครื่อง

ติดตั้ง Node.js LTS ก่อน แล้วรัน:

```bash
npm install
npm run dev
```

เปิด URL ที่ Vite แสดง เช่น:

```text
http://127.0.0.1:5173/
```

หรือดับเบิลคลิก:

```text
scripts/Start_Dev_Server.bat
```

ถ้าเครื่องนี้ไม่มี `npm` ใน PATH สามารถใช้ npm ที่ดาวน์โหลดไว้ใน `.tools` ได้:

```powershell
scripts\Npm_Local.bat install
scripts\Npm_Local.bat run dev
```

## Build

```bash
npm run build
```

หรือ:

```powershell
scripts\Build.bat
```

ไฟล์ static จะออกที่:

```text
dist/
```

## Test

```bash
npm test
```

มี test สำคัญสำหรับ workflow:

- เมื่อ Management กด Return เอกสารต้องย้อนกลับไป Manager
- สถานะเอกสารต้องเป็น `pending`
- Icon/step ของ Manager ต้องเป็น `pending`
- เมื่อ Revise เอกสารที่ Approved ต้องสร้าง EST ใหม่และคงเอกสาร Approved เดิมไว้

## Upload ขึ้น GitHub

```bash
git init
git add .
git commit -m "Create editable estimated cost dashboard"
git branch -M main
git remote add origin https://github.com/<your-org-or-user>/<repo-name>.git
git push -u origin main
```

## Deploy GitHub Pages

โปรเจกต์นี้มี workflow ที่ `.github/workflows/deploy-pages.yml` แล้ว

หลัง push ขึ้น GitHub:

1. ไปที่ repository settings
2. เลือก Pages
3. Source เลือก GitHub Actions
4. Workflow จะ build และ publish `dist/`

## หมายเหตุ

ไฟล์ HTML เดิมถูกเก็บใน `legacy/` เพื่อใช้อ้างอิงเท่านั้น ไม่ควรแก้ production ต่อจากไฟล์ minified เดิมแล้ว
