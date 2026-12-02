# Auth (register / login)

flow ของการสมัครและเข้าสู่ระบบฝั่ง web และการตัดสินใจที่เกี่ยวข้อง

> **อัปเดตล่าสุด:** 2026-12-02

## Flow

### สมัคร (`/register`)

```
RegisterForm → registerAction → registerUser → POST /auth/register
                                   ├─ สำเร็จ → redirect("/login")
                                   └─ ล้มเหลว → { fieldErrors, formError } กลับไปที่ฟอร์ม
```

### เข้าสู่ระบบ (`/login`)

```
LoginForm → loginAction → loginUser → POST /auth/login
                             ├─ สำเร็จ → ตั้ง cookie access_token → redirect("/")
                             └─ ล้มเหลว → { fieldErrors, formError } กลับไปที่ฟอร์ม
```

### ออกจากระบบ

```
AccountMenu (กดรูปโปรไฟล์ใน header → "ออกจากระบบ") → logoutAction → ลบ cookie access_token → redirect("/login")
```

- API ไม่มี endpoint logout เพราะ token เป็น JWT ที่ไม่ได้เก็บไว้ที่ server ดังนั้น token ที่ถูกลบออกจาก cookie **ยังใช้ได้จนหมดอายุ** แค่เบราว์เซอร์นี้ไม่มีมันแล้ว
- ระหว่างออกจากระบบ เมนูยังเปิดอยู่และแสดง spinner

| ไฟล์ | หน้าที่ |
|---|---|
| `src/app/(auth)/login/page.tsx` | หน้า login แสดง `LoginCard` |
| `src/features/auth/components/login-card.tsx` | การ์ด: ฟอร์ม + ปุ่ม "สร้างบัญชีใหม่" ไป `/register` |
| `src/features/auth/components/login-form.tsx` | ฟอร์ม อีเมล + รหัสผ่าน, loading, Alert, field errors |
| `src/features/auth/schemas/login.schema.ts` | กฎของฟอร์ม ตรงกับ `api/src/auth/dto/login.dto.ts` |
| `src/features/auth/actions/login.action.ts` | ตรวจ input, เรียก API, ตั้ง cookie, redirect |
| `src/features/auth/api/auth.api.ts` | `loginUser()` → `POST /auth/login` |
| `src/lib/session.ts` | `setAccessToken()` ตั้ง cookie `access_token`, `clearAccessToken()` ลบ cookie |
| `src/lib/session-cookie.ts` | ชื่อ cookie `ACCESS_TOKEN_COOKIE` แยกออกมาเพื่อให้ `proxy.ts` import ได้ |
| `src/proxy.ts` | ป้องกันหน้า: ไม่มี cookie → `/login`, มี cookie แต่เข้า `/login` `/register` → `/` |
| `src/features/auth/actions/logout.action.ts` | ลบ cookie แล้ว redirect ไป `/login` |
| `src/components/header/account-menu.tsx` | dropdown ที่รูปโปรไฟล์ใน header ตอนนี้มีแค่ "ออกจากระบบ" |

### ข้อความ error ของ login

| กรณี | แสดงที่ | ข้อความ |
|---|---|---|
| ไม่กรอกอีเมล / รหัสผ่าน | ใต้ช่อง | "กรุณากรอกอีเมล" / "กรุณากรอกรหัสผ่าน" |
| อีเมลผิดรูปแบบ | ใต้ช่อง | "กรุณากรอกอีเมลให้ถูกต้อง" |
| `401 INVALID_CREDENTIALS` (อีเมลไม่มีในระบบ หรือรหัสผ่านผิด) | Alert | "อีเมลหรือรหัสผ่านไม่ถูกต้อง" |
| `400 VALIDATION_ERROR` จาก API | ใต้ช่อง | "อีเมลไม่ถูกต้อง" / "รหัสผ่านไม่ถูกต้อง" |
| เชื่อมต่อ API ไม่ได้ | Alert | "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง" |
| Next server ล่ม | Alert | "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง" |
| error อื่นจาก API | Alert | "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง" |

## Session cookie

| | ค่า | เหตุผล |
|---|---|---|
| ชื่อ | `access_token` | |
| ค่า | JWT จาก `data.accessToken` | |
| `httpOnly` | `true` | JavaScript ในเบราว์เซอร์อ่านไม่ได้ กัน token หลุดจาก XSS ใช้ได้เฉพาะ Next server (BFF) |
| `secure` | `true` เฉพาะ production | บน `http://localhost` cookie แบบ secure จะไม่ถูกเก็บ |
| `sameSite` | `lax` | ส่ง cookie เมื่อกดลิงก์เข้ามาจากเว็บอื่น แต่ไม่ส่งกับ POST ข้ามเว็บ |
| `path` | `/` | ใช้ได้ทุกหน้า |
| `maxAge` | `expiresIn` จาก API (ตอนนี้ 3600 วินาที) | cookie หมดอายุพร้อม token |

## การตัดสินใจ

รายการที่ทำไปตอนสร้าง login flow โดยยังไม่ได้ถามก่อน ⚠️ = สำคัญ ควรทบทวน

| | การตัดสินใจ | ทางเลือกอื่น |
|---|---|---|
| ⚠️ | **เก็บ access token ใน httpOnly cookie ที่ Next ตั้งเอง** (ไม่เก็บใน localStorage และไม่ให้เบราว์เซอร์เห็น token) | ให้ API ตั้ง cookie เอง (เป็น open decision ใน `api/docs/api/auth-login.md`) หรือใช้ library เช่น Auth.js |
| ⚠️ | **ใช้ `unstable_rethrow` ใน `catch` ของฟอร์ม** เพราะเมื่อ action เรียก `redirect()` Next จะ reject promise ฝั่ง client ด้วย redirect error ถ้าไม่ rethrow ฟอร์มจะจับไว้แล้วตั้ง Alert "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้" (หน้าเปลี่ยนแล้ว แต่ Alert ค้างในหน้าเดิมที่ Next ซ่อนไว้) ใช้กับ **register-form ด้วย** ซึ่งมี bug นี้อยู่ก่อนแล้ว | ให้ action คืน `{ ok: true }` แล้วใช้ `router.push()` ฝั่ง client แทน `redirect()` (ไม่ต้องใช้ API ที่ขึ้นต้นด้วย `unstable_`) |
| ⚠️ | **ป้องกันหน้าด้วย Proxy แบบ optimistic** เช็กแค่ว่ามี cookie `access_token` ไม่ได้ตรวจลายเซ็น (web ไม่มี `JWT_SECRET`) cookie ปลอมผ่าน Proxy ได้แต่เรียก API ไม่ได้ เพราะ `AuthGuard` ตรวจจริง ทุกหน้ายกเว้น `/login` `/register` ต้อง login | เช็กใน layout ด้วย `cookies()` (ต้องใช้ `<Suspense>` เพราะเปิด `cacheComponents`) |
| | Proxy redirect เฉพาะ `GET`/`HEAD` ไม่ redirect POST เพราะ Server Action เป็น POST ไปที่ route ของหน้านั้น action และ API ต้องเช็ก user เอง | |
| ⚠️ | **ไม่มี refresh token** cookie หมดอายุใน 1 ชั่วโมง แล้วต้อง login ใหม่ | refresh token ฝั่ง API |
| ⚠️ | **logout ลบแค่ cookie** token เดิมยังใช้กับ API ได้จนหมดอายุ (สูงสุด 1 ชั่วโมง) | เก็บรายการ token ที่ถูกยกเลิกไว้ฝั่ง API หรือใช้ access token อายุสั้น + refresh token |
| | header และเมนูบัญชีแสดงเฉพาะสิ่งที่มีหน้าหรือทำงานได้จริง (หน้าหลัก, การ์ด "โปรไฟล์ของคุณ" ไป `/profile`, ออกจากระบบ) ยังไม่แสดงชื่อและรูปจริงเพราะยังไม่ได้เรียก `GET /auth/me` | |
| | ไม่เก็บข้อมูล user ไว้ฝั่ง web (ใช้แค่ token) เพราะยังไม่มี `GET /auth/me` | เก็บ `user` จาก response ใน cookie อีกตัว |
| | กฎรหัสผ่านตอน login เช็กแค่ "ต้องกรอก" และไม่เกิน 128 ตัว ตาม API ไม่เช็กกฎของตอนสมัคร | |
| | `INVALID_CREDENTIALS` แสดงเป็น Alert ข้อความเดียว ไม่ชี้ว่าอีเมลหรือรหัสผ่านผิด ตาม API ที่ไม่บอกว่าอีเมลไหนมีในระบบ | |
| | ฟอร์ม login แสดง `fieldErrors` จาก action ใต้ช่องด้วย `form.setError` (register-form ยังไม่ได้ทำ) | |
| | UI แบบหน้า login ของ Facebook: การ์ดกว้าง 396px ไม่มีหัวการ์ด, ปุ่ม "เข้าสู่ระบบ" สีน้ำเงินเต็มความกว้าง, เส้นคั่น, ปุ่มเขียว "สร้างบัญชีใหม่" ไป `/register` และช่องอีเมล `autoFocus` | |
| | redirect หลัง login ใช้แบบ push (ค่าเริ่มต้นของ Server Action) กดย้อนกลับจะกลับมาหน้า login | `redirect("/", RedirectType.replace)` |

## ยังไม่ได้ทำ

- แสดงชื่อและรูปผู้ใช้ในเมนูบัญชีและหน้า `/profile` (เรียก `GET /auth/me`) ตอนนี้หน้า `/profile` ใช้ข้อมูลตัวอย่าง
- จัดการ token ที่ใช้ไม่ได้แล้ว (API ตอบ 401 เช่น user ถูกลบ) ให้ลบ cookie แล้วไป `/login` ตอนนี้ Proxy ยังปล่อยผ่านเพราะ cookie ยังอยู่
- หน้า home ยังเป็นแค่ "HomePage" ไม่ได้แสดงว่าใคร login อยู่
- register-form ยังไม่แสดง `fieldErrors` เช่น "อีเมลนี้ถูกใช้แล้ว"
- ส่ง token ไปกับ request ที่ต้อง login (`Authorization: Bearer`) ฝั่ง API ยังไม่มี endpoint ที่ใช้ token
