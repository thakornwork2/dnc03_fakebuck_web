# Frontend conventions

แนวทางการเขียนโค้ดใน `web/` กฎในเอกสารนี้สรุปจากสิ่งที่โค้ดทำอยู่จริง ให้ใช้กับโค้ดใหม่ และอัปเดตไฟล์นี้เมื่อกฎเปลี่ยน

> **อัปเดตล่าสุด:** 2026-12-03

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, โฟลเดอร์ `src/`, Turbopack, `cacheComponents: true`) |
| UI | React 19, Tailwind CSS 4, shadcn/ui (style `radix-nova`, base Radix, ไอคอน lucide) |
| ฟอร์ม | react-hook-form + zod 4 + `@hookform/resolvers` |
| HTTP | axios **ใช้ฝั่ง server เท่านั้น** |
| Package manager | pnpm |

Next.js 16 ต่างจากเวอร์ชันเก่าหลายจุด ก่อนใช้ API ของ Next ให้อ่านคู่มือใน `node_modules/next/dist/docs/` ก่อน (ดู `AGENTS.md`)

## โครงสร้างโฟลเดอร์

```
src/
  app/                        # มีแค่ route: page, layout, route group
    (auth)/layout.tsx
    (auth)/register/page.tsx
  components/
    ui/                       # component ของ shadcn สร้างจาก CLI ห้ามแก้เอง
    logo.tsx                  # component ที่ใช้ร่วมกันทั้งแอป
  features/
    <feature>/
      actions/<name>.action.ts    # Server Action ("use server")
      api/<feature>.api.ts        # หนึ่งฟังก์ชันต่อหนึ่ง endpoint (server เท่านั้น)
      queries/<name>.query.ts     # ดึงข้อมูลให้ Server Component (ครอบ React cache(), จัดการ 401) เช่น getCurrentUser
      components/<name>.tsx       # component ของ feature นี้
      types.ts                    # type ของ feature (เมื่อไม่ได้มาจาก schema หรือ API)
      schemas/<name>.schema.ts    # zod schema และ type ของมัน
  lib/
    api.ts                    # axios client + ApiError (server เท่านั้น)
    session.ts                # cookie access_token (server เท่านั้น)
    session-cookie.ts         # ชื่อ cookie (ใช้ได้ทั้ง session.ts และ proxy.ts)
    redirect-if-unauthenticated.ts  # API ตอบ 401 → redirect ไป /api/session/expired (server เท่านั้น)
  proxy.ts                    # ป้องกันหน้า (เช็กว่ามี cookie)
    utils.ts                  # cn()
```

- **page ต้องบาง:** `page.tsx` ตั้ง `metadata` แล้ว render component ของ feature ตัวเดียว เช่น `RegisterPage` render `<RegisterCard />`
- **โค้ดของ feature อยู่ใน `features/<feature>/`** ไม่ใส่ไว้ใน `app/`
- **โค้ดที่ใช้ร่วมกัน** ถ้าเป็น UI ใส่ใน `components/` ถ้าไม่ใช่ UI ใส่ใน `lib/`

## การตั้งชื่อ

| สิ่งที่ตั้งชื่อ | กฎ | ตัวอย่าง |
|---|---|---|
| ไฟล์ | kebab-case | `register-form.tsx`, `password-input.tsx` |
| Suffix | `.action.ts`, `.api.ts`, `.query.ts`, `.schema.ts` | `register.action.ts` |
| Component | PascalCase และใช้ **named export** | `export function RegisterForm()` |
| Page / layout | `export default` (Next บังคับ) | `export default function RegisterPage()` |
| Server Action | `<verb>Action` | `registerAction` |
| ฟังก์ชันใน API layer | `<verb><Resource>` | `registerUser` |
| Schema | `<name>Schema` | `registerSchema` |

## Import

- import ของที่อยู่นอก feature ปัจจุบันด้วย alias `@/` เช่น `@/components/ui/button`, `@/lib/api`
- import ภายใน feature เดียวกันด้วย relative path เช่น `../schemas/register.schema`

## โค้ดฝั่ง server และ client

- component เป็น **Server Component เป็นค่าเริ่มต้น** ใส่ `"use client"` เฉพาะเมื่อต้องใช้ state, effect, event handler หรือ API ของเบราว์เซอร์ (เช่น `register-form.tsx`, `password-input.tsx`)
- ไฟล์ที่ห้ามหลุดไปถึงเบราว์เซอร์ต้องขึ้นต้นด้วย `import "server-only"` (`lib/api.ts`, `lib/session.ts`, `features/*/api/*.api.ts`) ถ้า client component ไป import ไฟล์เหล่านี้ build จะ fail
- อ่าน env ด้วย `process.env` ตัวแปรที่ใช้เฉพาะ server ไม่ต้องมี prefix (`API_URL`) ใช้ `NEXT_PUBLIC_` เฉพาะค่าที่เปิดให้เบราว์เซอร์เห็นได้
- ไฟล์ env: `.env.local` (git ignore) และ `.env.example` (commit ไว้ และต้องอัปเดตให้ตรงกัน)

## การเรียก API (BFF)

เบราว์เซอร์ไม่เรียก NestJS API โดยตรง ทุก request ต้องผ่าน Next server:

```
ฟอร์มในเบราว์เซอร์ → Server Action → API layer → lib/api.ts (axios) → NestJS API
```

| Layer | ไฟล์ | หน้าที่ |
|---|---|---|
| Transport | `lib/api.ts` | axios instance (`baseURL = API_URL`, timeout 10 วินาที) แนบ token จาก cookie ให้ทุก request (request interceptor) และแปลงทุก error เป็น `ApiError` |
| API layer | `features/<f>/api/<f>.api.ts` | หนึ่งฟังก์ชันต่อหนึ่ง endpoint มี type ของ request และ response คืนค่า `res.data.data` ไม่จับ error |
| Server Action | `features/<f>/actions/<name>.action.ts` | ตรวจ input เรียก API layer แล้วแปลง `ApiError` เป็นผลลัพธ์ที่ฟอร์มนำไปแสดงได้ |

**การแนบ token:** request interceptor ใน `lib/api.ts` อ่าน cookie `access_token` ด้วย `getAccessToken()` (`lib/session.ts`) แล้วใส่ `Authorization: Bearer <token>` ให้เอง ฟังก์ชันใน API layer **ไม่ต้องรับ token เป็น parameter**
- ไม่มี cookie (ยังไม่ login หรือตอน login/register) → ส่งไปโดยไม่มี header ถ้า endpoint ต้อง login API จะตอบ 401
- request ที่ตั้ง `Authorization` มาเองแล้ว interceptor จะไม่ทับ
- interceptor เรียก `cookies()` จึงต้องเรียก API ระหว่าง request (Server Component, Server Action, Route Handler) ห้ามเรียกใน `"use cache"`

**ส่งไฟล์ (multipart):** สร้าง `FormData` ใน API layer แล้วส่งพร้อม `headers: { "Content-Type": "multipart/form-data" }` เฉพาะ request นั้น เพราะ default ของ instance เป็น JSON ทำให้ axios แปลง `FormData` เป็น JSON (API จะไม่เห็นไฟล์) ค่า multipart ทำให้ axios ใส่ boundary ให้เอง request ที่ส่งต่อไปบริการอื่น (เช่น Cloudinary) ตั้ง `timeout` ยาวขึ้นเฉพาะ request นั้น ตัวอย่าง: `uploadImage` ใน `features/profile/api/profile.api.ts`
- Server Action รับ body ได้ไม่เกิน `experimental.serverActions.bodySizeLimit` ใน `next.config.ts` (ตอนนี้ `6mb` เผื่อ overhead ของ multipart จากขีดจำกัดของ API 5 MB) ถ้า API ขยายขีดจำกัด ต้องขยายค่านี้ด้วย

**ไม่มี service layer** จะเพิ่มก็ต่อเมื่อ action ต้องมี logic มากกว่า "เรียก endpoint เดียว"

### Type ของ API

รูปแบบ response ตรงกับ API (ประกาศใน `lib/api.ts`):

- สำเร็จ: `ApiSuccess<T>` = `{ data: T }`
- ผิดพลาด: `ApiErrorBody` = `{ error: { code, message, details?: ApiErrorDetail[] } }`
- `ApiError` มี `code`, `message`, `status?` และ `details` ส่วน code ที่แอปสร้างเองอยู่ใน `ClientErrorCode`:
  - `NETWORK_ERROR`: เชื่อมต่อ API ไม่ได้
  - `UNKNOWN_ERROR`: API ตอบกลับมาในรูปแบบที่ไม่รู้จัก

## Server Actions

- ขึ้นต้นไฟล์ด้วย `"use server"`
- รับ `values: unknown` แล้ว **ตรวจซ้ำ** ด้วย zod schema ตัวเดียวกับฟอร์ม เพราะ Server Action ถูกเรียกด้วย POST ตรงๆ ได้ จึงห้ามเชื่อ input
- กรณีผิดพลาดที่คาดไว้ **ให้คืนผลลัพธ์ ไม่ throw**:

  ```ts
  type RegisterActionResult = {
    ok: false;
    fieldErrors: Partial<Record<Field, string>>;
    formError?: string;
  };
  ```

  - `fieldErrors`: ข้อความใต้ช่องกรอก เช่น `EMAIL_ALREADY_EXISTS` → ช่องอีเมลขึ้น "อีเมลนี้ถูกใช้แล้ว"
  - `formError`: ข้อความของทั้งฟอร์ม เช่น เชื่อมต่อ API ไม่ได้
- กรณีสำเร็จให้ `redirect()` จาก action เช่น สมัครเสร็จแล้วไป `/login` และต้องเรียก `redirect()` **นอก** `try` เพราะ `redirect()` ทำงานด้วยการ throw
- จับเฉพาะ `ApiError` error อื่นให้ throw ต่อ
- ข้อความที่แสดงผู้ใช้เป็นภาษาไทย error ที่ไม่คาดคิดให้ `console.error` ไว้ฝั่ง server และห้ามส่งข้อความดิบจาก API ไปให้ผู้ใช้

### Action ของปุ่ม (ไม่มีฟอร์ม)

ตัวอย่าง: ปุ่มเพื่อน (`features/friend/`) และปุ่มอัปโหลดรูป

- คืน `{ ok: true } | { ok: false; formError: string }` ไม่มี `fieldErrors` เพราะไม่มีช่องให้กรอก และไม่ `redirect()` ปุ่มแสดง `formError` ด้วย `toast.error`
- action ที่มีขั้นตอนเหมือนกันหลายตัว ให้รวมส่วนกลางไว้ในไฟล์ที่ไม่ใช่ `"use server"` (`import "server-only"`) เช่น `runFriendAction()` แต่ละไฟล์ action เหลือแค่เรียกฟังก์ชันนั้น
- 401: action เรียก `clearAccessToken()` เอง (Server Action ลบ cookie ได้) แล้วฝั่ง client `router.refresh()` → proxy พาไป `/login`
- **refresh หลังทุกคำตอบของ action แม้จะล้มเหลว** เมื่อ 404/409 แปลว่าข้อมูลบนหน้าล้าสมัย (อีกฝ่ายทำอะไรไปก่อน) หน้าจะได้แสดงสถานะจริง เรียก `router.refresh()` ใน transition เดียวกับ action เพื่อให้ spinner อยู่จนหน้าใหม่แสดง ส่วน `catch` (Next ล่ม) แสดง toast ไม่ต้อง refresh
- ปุ่มหลายปุ่มที่ใช้ `useTransition` ตัวเดียว: disable ทุกปุ่มระหว่างรอ และเก็บว่ากดปุ่มไหน ปุ่มนั้นจึงแสดง spinner
- **เปิด `AlertDialog` จากเมนู `DropdownMenu`:** เก็บสถานะเปิดของ dialog ไว้นอก `DropdownMenuContent` (ถ้าวาง dialog ในเมนูจะปิดตามเมนู) และใช้ `<DropdownMenu modal={false}>` (เมนูแบบ modal ที่เปิด dialog ทำให้หน้าค้างกดไม่ได้หลังปิด)
- ปุ่มที่เรียงในแนวตั้งได้ (เช่นในการ์ด) ใช้ `grow` ไม่ใช้ `flex-1` เพราะ `flex-basis: 0` ทำให้ความสูงของปุ่มถูกบีบเมื่อเรียงเป็นคอลัมน์

## ฟอร์ม

- ใช้ `useForm<FormValues, unknown, Input>` คู่กับ `zodResolver(schema)` และ `mode: "onTouched"`
- ทุกช่องใช้ `Controller` + `Field` ของ shadcn:
  - `<Field data-invalid={fieldState.invalid}>`
  - `<FieldLabel>` (ใส่ `sr-only` ถ้าใช้ placeholder เป็น label ที่มองเห็น)
  - ช่องกรอกใส่ `aria-invalid={fieldState.invalid}`
  - แสดง `<FieldError errors={[fieldState.error]} />` เมื่อไม่ผ่าน
- ใส่ `<form noValidate>` เพื่อให้แสดงข้อความจาก schema แทนข้อความของเบราว์เซอร์
- ใส่ `autoComplete` ให้ช่องกรอก (`name`, `email`, `new-password`, …)

### การ submit

```tsx
const [isPending, startTransition] = useTransition();

function onSubmit(values: Input) {
  setFormError(undefined);
  startTransition(async () => {
    let result;
    try {
      result = await someAction(values);
    } catch (error) {
      // สำเร็จแล้ว action จะ redirect() ซึ่งมาถึง client เป็น error ต้องปล่อยให้ Next จัดการ
      unstable_rethrow(error);
      // Next server ล่ม หรือเกิด error ที่ไม่คาดคิด
      console.error(error);
      setFormError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง");
      return;
    }
    // ถึงตรงนี้แปลว่าล้มเหลว ถ้าสำเร็จ action จะ redirect ไปแล้ว
    setFormError(result.formError);
  });
}
```

- **ต้องเรียก `unstable_rethrow(error)` (จาก `next/navigation`) เป็นบรรทัดแรกใน `catch`** ถ้าไม่เรียก ฟอร์มจะจับ redirect ไว้แล้วแสดง Alert ผิดๆ
- **Field errors จาก action:** วนลูป `result.fieldErrors` แล้ว `form.setError(field, { message })`
- **Loading state:** ใช้ `isPending` จาก `useTransition` ไม่ใช้ `formState.isSubmitting`
  - ครอบช่องกรอกด้วย `<fieldset disabled={isPending}>` เพื่อล็อกไว้ระหว่างส่ง
  - ปุ่ม submit ใส่ `disabled={isPending}` และแสดง `<Spinner data-icon="inline-start" />` พร้อมข้อความ "กำลัง…"
- **Error ของฟอร์ม:** แสดง `formError` ด้วย `<Alert variant="destructive">` มีไอคอน `AlertTitle` และ `AlertDescription` วางไว้เหนือปุ่ม submit

## Session

- ส่วนที่อ่าน cookie ตอน request (เช่น ดึง user ปัจจุบัน) **ต้องอยู่ใน `<Suspense>`** เพราะเปิด `cacheComponents` อยู่ ถ้าไม่ครอบ build จะ error และอย่า `await` ที่ระดับบนสุดของ layout

- เก็บ access token ใน cookie `access_token` แบบ `httpOnly` ตั้งด้วย `setAccessToken()` ใน `lib/session.ts` เรียกได้เฉพาะใน Server Action หรือ Route Handler
- ห้ามส่ง token ไปให้ client component หรือเก็บใน localStorage
- `src/proxy.ts` ป้องกันทุกหน้า ยกเว้น `AUTH_ROUTES` (`/login`, `/register`) หน้าใหม่ที่คนยังไม่ login ต้องเข้าได้ ให้เพิ่มใน `AUTH_ROUTES` (หรือแยกเป็นรายการหน้าสาธารณะ) Proxy เป็นแค่ด่านแรก Server Action ต้องไม่พึ่ง Proxy
- รายละเอียดและการตัดสินใจเรื่อง auth อยู่ใน [`auth.md`](auth.md)

## Schemas

- หนึ่งไฟล์ต่อหนึ่งฟอร์ม เก็บใน `features/<f>/schemas/`
- **กฎต้องตรงกับ zod DTO ของ API** และเขียน path ของ DTO นั้นไว้ใน comment
- ค่า output ของ schema ต้อง parse ซ้ำด้วย schema เดิมได้ เพราะ action ตรวจ input ซ้ำด้วยค่าที่ฟอร์มแปลงแล้ว เช่น ช่องที่แปลง `""` เป็น `undefined` ต้องมี `.optional()`
- แปลงค่าแบบเดียวกับ API เช่น อีเมลใช้ `trim()` และ `toLowerCase()` ส่วนรหัสผ่านไม่ trim
- ข้อความ error เป็นภาษาไทย ใช้รูปแบบ `{ error: "..." }` ของ zod 4
- export type ทั้งสองแบบ:
  - `XFormValues = z.input<typeof schema>`: ค่าระหว่างกรอก
  - `XInput = z.output<typeof schema>`: ค่าหลังผ่านการตรวจ ใช้ส่งไป API

## UI และ styling

- **ใช้ component ของ shadcn ก่อนเสมอ** เพิ่มด้วย `pnpm dlx shadcn@latest add <name>` ห้ามแก้ไฟล์ใน `components/ui/` ถ้าจะปรับหน้าตาให้ใส่ `className` ตรงที่เรียกใช้
- ทำตามกฎของ shadcn skill ใน `.claude/skills/shadcn/` เช่น ข้อความแจ้งเตือนใช้ `Alert`, loading ใช้ `Spinner`, ฟอร์มใช้ `Field`
- **รูปผู้ใช้ใน Avatar:** ใช้ `AvatarPhoto` (`components/avatar-photo.tsx`, `next/image`) แทน `AvatarImage` ใส่ `sizes` ตามขนาดที่แสดง และแสดง `AvatarFallback` เฉพาะเมื่อไม่มี URL รูปจาก host ภายนอกต้องเพิ่มใน `images.remotePatterns` ของ `next.config.ts`
- **Toast:** ใช้ `toast()` จาก `sonner` เฉพาะผลของการกระทำที่ไม่ได้อยู่ในฟอร์มและไม่มีที่วาง `Alert` (เช่น ปุ่มอัปโหลดรูปที่วางทับรูป) ข้อผิดพลาดของฟอร์มยังใช้ `Alert` และ field error `<Toaster theme="light" />` วางไว้ใน `app/layout.tsx` ที่เดียว ตั้ง `light` เพราะแอปยังไม่มี dark mode (ไม่มีอะไรใส่ `.dark`) ถ้าเพิ่ม dark mode ให้ใส่ ThemeProvider ของ `next-themes` แล้วเอา `theme` ออก
- **สีต้องมาจาก theme token** ใน `app/globals.css` (ธีม Facebook ค่าเป็น OKLCH และมี hex เขียนไว้ใน comment) เช่น `bg-primary`, `text-muted-foreground`, `bg-success` ห้ามใส่ hex ใน component ถ้าต้องการสีใหม่ให้เพิ่ม token ใน `:root` และ `.dark`
- รวม class ด้วย `cn()` จาก `@/lib/utils`
- ฟอนต์: IBM Plex Sans ผ่าน `next/font` เป็น `--font-sans`
- ไอคอน: `lucide-react` ปุ่มที่มีแต่ไอคอนต้องมี `aria-label` เป็นภาษาไทย
- layout ต้องใช้งานได้บนหน้าจอโทรศัพท์

## Comment

- เขียน comment เป็นภาษาอังกฤษ
- อธิบายว่า **ทำไม** ไม่ใช่อธิบายว่าโค้ดทำอะไร เช่น ทำไม action ต้องตรวจ input ซ้ำ
- ใส่ JSDoc สั้นๆ ให้ฟังก์ชันและ type ที่ export

## Formatting และการตรวจโค้ด

- รูปแบบโค้ด: double quote, มี semicolon, ย่อหน้า 2 space, มี trailing comma (ตามโค้ดปัจจุบัน) Prettier **ยังไม่ได้ตั้งค่า**
- ก่อน commit ให้รัน:

  ```bash
  pnpm exec tsc --noEmit
  pnpm lint
  ```

## Git

- ใช้ Conventional Commits พร้อม scope เช่น `feat(auth): …`, `chore(ui): …`, `feat(api): …`
- หนึ่ง commit ต่อหนึ่งเรื่อง
