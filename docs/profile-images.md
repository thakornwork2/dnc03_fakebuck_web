# Plan: อัปโหลดรูปโปรไฟล์และรูปหน้าปก (ฝั่ง Web)

> **สถานะ:** กำลังทำ ขั้น 7–11 เสร็จแล้ว (อัปเดต 2026-12-03)
>
> ส่วนของ API อยู่ใน repo api ที่ `docs/plans/profile-image-upload.md` และ `docs/users/update-images.md` (endpoint `PUT /users/me/profile-image` และ `PUT /users/me/cover-image`)

## ที่มา

`/profile/[userId]` แสดงรูปโปรไฟล์และรูปหน้าปกได้แล้ว แต่ยังไม่มีทางตั้งค่ารูป

เป้าหมาย: เจ้าของโปรไฟล์กดปุ่มกล้องบนรูปโปรไฟล์หรือรูปหน้าปก → เลือกไฟล์ → อัปโหลด → หน้าโปรไฟล์และ avatar ใน header เปลี่ยนเป็นรูปใหม่

## การตัดสินใจ

| เรื่อง | เลือก |
|---|---|
| เส้นทางไฟล์ | Client Component → Server Action (`FormData`) → `features/profile/api` → NestJS → Cloudinary (BFF เดิม) |
| UX | **อัปโหลดทันที** หลังเลือกไฟล์ แสดง spinner ระหว่างรอ สำเร็จแล้ว `router.refresh()` (dialog preview ทำทีหลังได้) |
| แสดง error | toast ของ shadcn `sonner` เพราะไม่ใช่ฟอร์ม และปุ่มวางทับรูปจึงไม่มีที่วาง `Alert` |
| ใครเห็นปุ่ม | เฉพาะเจ้าของโปรไฟล์ (`isOwner`) |

ข้อจำกัดไฟล์ตาม API: `image/jpeg`, `image/png`, `image/webp` ไม่เกิน 5 MB

## โครงสร้างโค้ด

### API function: `src/features/profile/api/profile.api.ts`

- เพิ่ม `uploadProfileImage(file)` และ `uploadCoverImage(file)`
- สร้าง `FormData` ใส่ field **`file`** (ชื่อ field ของ API) แล้ว `api.put(...)` พร้อม unwrap `{ data }` คืน `PublicUser` (API คืนผู้ใช้ทั้งก้อน)
- ฝั่งเว็บ (schema, action, `fieldErrors`) ใช้ชื่อ `image` แปลงเป็น `file` ที่นี่ที่เดียว
- override `Content-Type: multipart/form-data` เฉพาะ request นี้ เพราะ default ของ `lib/api.ts` เป็น JSON ซึ่งทำให้ axios แปลง `FormData` เป็น JSON (ทดสอบแล้ว: ไม่ override ได้ `400 File is required`) ค่า multipart ทำให้ axios ใส่ boundary ให้เอง
- ตั้ง `timeout` ยาวขึ้น (เช่น 30 วินาที) เฉพาะ request นี้ เพราะ API ต้องส่งต่อไป Cloudinary อีกทอด

### Schema: `src/features/profile/schemas/upload-image.schema.ts`

```ts
// Mirrors the API rules; the API is the source of truth.
z.object({
  kind: z.enum(['profile', 'cover']),
  image: z.file().max(5 MB).mime(['image/jpeg', 'image/png', 'image/webp']),
})
```

ข้อความ error เป็นภาษาไทย

### Server Action: `src/features/profile/actions/upload-image.action.ts`

- `uploadImageAction(input: FormData)` แล้ว validate ซ้ำด้วย schema เดียวกัน
- เลือก `uploadProfileImage` หรือ `uploadCoverImage` ตาม `kind`
- คืน `{ ok: true } | { ok: false; fieldErrors: { image?: string }; formError?: string }`
- map error:

| `error.code` | ผลลัพธ์ |
|---|---|
| status `413` (ตอนนี้ API ตอบ code `BAD_REQUEST`) | `image`: ไฟล์ต้องมีขนาดไม่เกิน 5 MB |
| `VALIDATION_ERROR` ที่ `field: "file"` | `image`: `too_big` → ไฟล์ใหญ่เกิน, อื่นๆ → รองรับเฉพาะ JPEG/PNG/WebP (ไม่มี helper `toFieldErrors` จึงแปลงใน action) |
| `INVALID_IMAGE` (หลัง API ขั้น 4) | `image`: ไฟล์นี้ไม่ใช่รูปภาพที่ใช้ได้ |
| `IMAGE_UPLOAD_FAILED` | `formError`: อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่ |
| `UNAUTHORIZED` (401) | เรียก `clearAccessToken()` แล้วคืน `formError`: เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่ (ปุ่มแสดง toast แล้ว `router.refresh()` เพื่อให้ proxy พาไป `/login`) |
| `NETWORK_ERROR` | `formError`: เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ |
| อื่นๆ | `formError` ทั่วไป |

- log แค่ `status` และ `code` ไม่ log ไฟล์หรือ error object
- ไม่เรียก `redirect()` ใน action

### Config: `next.config.ts`

- ตั้ง `experimental.serverActions.bodySizeLimit` เป็น `"6mb"` (ค่า default 1 MB และต้องเผื่อ overhead ของ multipart) ตำแหน่ง key ตรวจจาก `node_modules/next/dist/docs/.../serverActions.md` แล้ว

### Toast

- `pnpm dlx shadcn@latest add sonner` (เพิ่ม `components/ui/sonner.tsx`, package `sonner` และ `next-themes`)
- วาง `<Toaster theme="light" />` ใน root layout (`light` เพราะแอปยังไม่มี dark mode และไม่มี ThemeProvider)

### ตรวจว่าเป็นเจ้าของ: `src/features/profile/components/profile-view.tsx`

- เรียก `getCurrentUser()` คู่กับ `getUserProfile(userId)` (`getCurrentUser` ใช้ `cache()` และ header เรียกอยู่แล้ว จึงไม่ยิง API ซ้ำ)
- `isOwner = currentUser.id === profile.id` เทียบกับ `profile.id` ที่ API คืน ไม่ใช่ `userId` จาก URL เพราะ API รับ UUID ได้ทั้งตัวพิมพ์เล็กและใหญ่
- ส่งแค่ `isOwner` ลงไป ไม่ส่ง object user (มี email)

### ปุ่มอัปโหลด: `src/features/profile/components/profile-image-upload-button.tsx`

- `'use client'` รับ prop `kind: 'profile' | 'cover'`
- ปุ่ม + `<input type="file" hidden accept="image/jpeg,image/png,image/webp">`
- เมื่อเลือกไฟล์: ตรวจด้วย schema ฝั่ง client ก่อน → สร้าง `FormData` → เรียก action ใน `useTransition`
- ระหว่างรอ: `disabled={isPending}` + `<Spinner data-icon="inline-start" />`
- สำเร็จ: `router.refresh()` ใน transition เดียวกัน spinner จึงหมุนจนรูปใหม่แสดง ทั้งหน้าและ header โหลดรูปใหม่
- ล้มเหลวเพราะเซสชันหมดอายุ: action ลบ cookie แล้วคืน `signedOut: true` ปุ่มแสดง toast แล้ว `router.refresh()` proxy จะเห็นว่าไม่มี cookie แล้วพาไป `/login`
- ล้มเหลว: toast ข้อความจาก `fieldErrors.image` หรือ `formError`
- `try/catch` รอบการเรียก action ถ้าเข้า `catch` แสดง `CONNECTION_ERROR`
- reset ค่า input หลังเลือก เพื่อให้เลือกไฟล์เดิมซ้ำได้

### วางปุ่ม: `src/features/profile/components/profile-header.tsx`

- รับ prop `isOwner`
- รูปโปรไฟล์: ห่อ `Avatar` ด้วย wrapper `relative` (ย้าย `-mt-*` มาไว้ที่ wrapper) แล้ววางปุ่มกล้องที่มุมล่างขวา ปุ่มใช้ `variant="secondary" size="icon-lg"` + `rounded-full` เพราะ `Button` ไม่มี size แบบกลม (ไม่แก้ `components/ui`)
- รูปหน้าปก: ปุ่ม "แก้ไขรูปหน้าปก" (`withLabel`: ไอคอน + ข้อความ จอเล็กกว่า `sm` เหลือแค่ไอคอน) ที่มุมล่างขวา วางใน wrapper `relative` เป็นพี่น้องของกล่อง cover ไม่ใช่ลูก เพราะกล่อง cover มี `role="img"` ซึ่งซ่อนลูกจาก screen reader
- `className` ใช้เฉพาะ layout ถ้าต้องการหน้าตาใหม่ให้เพิ่ม variant
- ปุ่มวางทับรูป ไม่ทำให้ layout เปลี่ยน จึงไม่ต้องแก้ `profile-skeleton.tsx`

### Conventions

อัปเดต `docs/conventions.md` ในการเปลี่ยนแปลงเดียวกัน: วิธีส่ง multipart ผ่าน `lib/api`, การใช้ toast, `bodySizeLimit`

## ลำดับการ implement

เริ่มหลังฝั่ง API เสร็จ ทำทีละขั้น: ทำเฉพาะขั้นนั้น → ตรวจ → ผู้ใช้ทดสอบ → commit → push เมื่อสั่ง

- [x] **7. API function + schema + `uploadImageAction` + `bodySizeLimit`** ยังไม่มี UI ตรวจด้วย tsc, lint, build
- [x] **8. shadcn `sonner` + `<Toaster />`**
- [x] **9. `isOwner` + ปุ่มกล้องบนรูปโปรไฟล์** ผู้ใช้ทดสอบ end-to-end ในเบราว์เซอร์ avatar ใน header ต้องเปลี่ยนด้วย
- [x] **10. ปุ่มรูปหน้าปก** ใช้ component เดิมกับ `kind="cover"`
- [x] **11. Avatar ใช้ `next/image`** (อัปเดต 2026-12-03)
  - `components/avatar-photo.tsx` (`AvatarPhoto`): `next/image` แบบ `fill` + `sizes` วางใน `<Avatar>` ของ shadcn แทน `<AvatarImage>` (ไม่แก้ `components/ui`)
  - ใช้ที่ avatar ใน header/เมนูบัญชี (`sizes="40px"`) และรูปโปรไฟล์ในหน้าโปรไฟล์ (`sizes="168px"`, `loading="eager"`)
  - แสดง `<AvatarFallback>` เฉพาะเมื่อไม่มี URL เพราะถ้าไม่มี `<AvatarImage>` Avatar จะไม่รู้ว่ารูปโหลดแล้ว fallback จะแสดงตลอด
  - เหตุผลที่ไม่ใช้ `<AvatarImage>`: เป็น `<img>` ธรรมดา และ Radix โหลดรูปต้นฉบับขนาดเต็มอีกรอบเพื่อเช็กสถานะ
  - `next.config.ts`: `images.remotePatterns` อนุญาตเฉพาะ `https://res.cloudinary.com/*/image/upload/**` ไม่มี query string host อื่นได้ 400
  - ผลที่ตรวจ: รูป 400×400 JPEG 18.8 KB → WebP 9.4 KB ที่ `w=384` และ browser เลือกไฟล์เล็กกว่านั้นตาม `sizes`
- [ ] **12. (ทางเลือก)** รูปหน้าปกยังเป็น CSS `background-image` (ไม่ผ่าน optimizer) เปลี่ยนเป็น `next/image` แบบ `fill` + `preload` (น่าจะเป็น LCP ของหน้า)
- [ ] **13. (ทางเลือก)** จำกัด `remotePatterns` ให้เฉพาะ cloud ของเรา (ตอนนี้ `*` รับทุก cloud name) เช่น อ่าน cloud name จาก env

(เลขขั้นต่อจากฝั่ง API ซึ่งเป็นขั้น 1–6)

## การทดสอบ

- `pnpm format`, `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build` ผ่าน
- ในเบราว์เซอร์:
  - เปิดโปรไฟล์ตัวเองเห็นปุ่ม เปิดโปรไฟล์คนอื่นไม่เห็นปุ่ม
  - อัปรูปโปรไฟล์แล้วรูปเปลี่ยนทั้งในหน้าและใน header
  - อัปรูปหน้าปกแล้วรูปหน้าปกเปลี่ยน
  - ไฟล์ผิดชนิดหรือใหญ่เกิน 5 MB ได้ toast ภาษาไทย และไม่มี request ไปถึง API
  - ระหว่างอัปโหลดปุ่มถูก disable และมี spinner
