# Plan: เพื่อน (ฝั่ง Web)

> **สถานะ:** เสร็จแล้ว ขั้น 12–15 (2026-12-03) (อัปเดต 2026-12-03)
>
> ส่วนของ API อยู่ใน repo api ที่ `docs/plans/friends.md` และ `docs/friends/*.md` (9 endpoint ใช้งานได้แล้ว)

## ที่มา

API ส่งคำขอ ยกเลิก ยอมรับ ปฏิเสธ เลิกเป็นเพื่อน ดูสถานะ และดูรายการได้แล้ว แต่ใน web ยังไม่มีปุ่มหรือหน้าไหนใช้

เป้าหมาย:

- บนโปรไฟล์คนอื่นมีปุ่มตามสถานะ: เพิ่มเพื่อน / ยกเลิกคำขอ / ยืนยัน + ลบคำขอ / เพื่อน (เมนูมี "เลิกเป็นเพื่อน" ที่ต้องยืนยันก่อน)
- หน้า `/friends` มีเมนูซ้ายและ 3 หน้า: คำขอเป็นเพื่อน, คำขอที่ส่งไป, เพื่อนทั้งหมด
- header มีแท็บ "เพื่อน"
- (ขั้น 15) หน้าโปรไฟล์ของทุกคนมีการ์ด "เพื่อน"

## การตัดสินใจ

| เรื่อง | เลือก |
| --- | --- |
| เส้นทางข้อมูล | BFF เดิม: Client Component → Server Action → `features/friend/api` → NestJS |
| หลังกดปุ่ม | `router.refresh()` ทุกครั้งที่ action ตอบกลับ แม้จะล้มเหลว เพราะ 404/409 แปลว่าสถานะเปลี่ยนไปแล้ว (เช่นอีกฝ่ายยกเลิกไปก่อน) หน้าจะได้แสดงปุ่มที่ถูกต้อง |
| แสดง error | `toast.error` เพราะไม่ใช่ฟอร์ม (แบบเดียวกับปุ่มอัปโหลดรูป) ไม่มี toast ตอนสำเร็จ เพราะปุ่มเปลี่ยนเองให้เห็นอยู่แล้ว |
| เลิกเป็นเพื่อน | ปุ่ม "เพื่อน" เปิด `DropdownMenu` → "เลิกเป็นเพื่อน" → `AlertDialog` ยืนยัน |
| ตอบคำขอบนโปรไฟล์ | 2 ปุ่ม "ยืนยัน" (primary) + "ลบคำขอ" (secondary) |
| หน้า `/friends` | layout มีเมนูซ้าย + 3 route เนื้อหาเป็น grid การ์ดแบบ Facebook จอแคบเมนูเป็นแถวปุ่มแนวนอนด้านบน |
| ตัวเลขในเมนูซ้าย | **ไม่ใส่** เพราะ layout ไม่ render ใหม่ตอนเปลี่ยนหน้า ตัวเลขจะค้าง และต้องยิง API 3 ครั้งทุกหน้า แต่ละหน้าบอกจำนวนในหัวข้อของตัวเองแทน |
| ปุ่มเดียวกันทุกที่ | การ์ดในหน้า `/friends` ใช้ component ปุ่มตัวเดียวกับหน้าโปรไฟล์ ส่งสถานะเข้าไปตามหน้า (incoming → `INCOMING_REQUEST`, sent → `OUTGOING_REQUEST`, list → `FRIENDS`) |

## Wireframe

หน้าโปรไฟล์คนอื่น (ปุ่มอยู่แถวเดียวกับชื่อ ชิดขวาจาก md ขึ้นไป):

```
+--------------------------------------------------+
|                   [ รูปหน้าปก ]                    |
|  (รูป)  สมชาย                     [+ เพิ่มเพื่อน]     |
+--------------------------------------------------+
สถานะอื่น:  [ยกเลิกคำขอ]   |   [ยืนยัน] [ลบคำขอ]   |   [เพื่อน ▾] → เลิกเป็นเพื่อน → dialog
```

หน้า `/friends`:

```
+--------------+-----------------------------------+
| เพื่อน        | คำขอเป็นเพื่อน (2)                   |
|              | +--------+ +--------+             |
| >คำขอเป็นเพื่อน | | [ รูป ] | | [ รูป ] |             |
|  คำขอที่ส่งไป  | | สมชาย  | | สมหญิง |             |
|  เพื่อนทั้งหมด  | |[ยืนยัน] | |[ยืนยัน] |             |
|              | |[ลบคำขอ]| |[ลบคำขอ]|             |
+--------------+-----------------------------------+
```

## โครงสร้างโค้ด

### Types: `src/features/friend/types.ts`

- `FriendshipStatus = 'NONE' | 'OUTGOING_REQUEST' | 'INCOMING_REQUEST' | 'FRIENDS'`
- `UserSummary { id, displayName, profileImageUrl }`
- `FriendRequestItem { user: UserSummary; requestedAt: string }`, `FriendItem { user: UserSummary; friendsSince: string }` (วันที่เป็น `string` ตาม conventions)

### API functions: `src/features/friend/api/friend.api.ts`

`import "server-only"` ทุกตัว unwrap `{ data }` และ `encodeURIComponent(userId)`:

| ฟังก์ชัน | Endpoint |
| --- | --- |
| `getFriendshipStatus(userId)` → `FriendshipStatus` | `GET /friends/status/:userId` |
| `sendFriendRequest(userId)` | `POST /friends/requests/:userId` |
| `cancelFriendRequest(userId)` | `DELETE /friends/requests/:userId` |
| `acceptFriendRequest(userId)` | `POST /friends/requests/:userId/accept` |
| `rejectFriendRequest(userId)` | `POST /friends/requests/:userId/reject` |
| `unfriend(userId)` | `DELETE /friends/:userId` |
| `getIncomingFriendRequests()` / `getOutgoingFriendRequests()` | `GET /friends/requests/incoming` / `outgoing` |
| `getFriends(userId)` | `GET /friends/of/:userId` |

### Queries: `src/features/friend/queries/friend.query.ts`

ตาม conventions (`queries/<name>.query.ts`): Server Component อ่านข้อมูลผ่านฟังก์ชันที่ห่อด้วย `cache()` แล้วจัดการ error ที่เดียว: 401 → `redirectIfUnauthenticated`, อื่นๆ `throw` (ให้ `error.tsx` จัดการ) แบบเดียวกับ `features/profile/queries/profile.query.ts`

- `getFriendshipStatusFor(userId)`, `getIncomingRequests()`, `getOutgoingRequests()`, `getFriendsOf(userId)`

### Schema: `src/features/friend/schemas/friend-user-id.schema.ts`

`z.object({ userId: z.uuid("รหัสผู้ใช้ไม่ถูกต้อง") })` ไว้ตรวจ input ของ action (API เป็นตัวจริง)

### Server Actions: `src/features/friend/actions/`

- หนึ่งไฟล์ต่อ action ตาม conventions: `send-friend-request.action.ts`, `cancel-friend-request.action.ts`, `accept-friend-request.action.ts`, `reject-friend-request.action.ts`, `unfriend.action.ts`
- ทุกตัวรับ `input: unknown` → `safeParse` → เรียก api → คืน `FriendActionResult`
- ส่วนที่ใช้ร่วมกันอยู่ใน `actions/friend-action-result.ts` (`import "server-only"` ไม่ใช่ `"use server"` เพราะไม่ใช่ action): type `FriendActionResult = { ok: true } | { ok: false; formError: string }` (ไม่มี `fieldErrors` เพราะไม่มี field ให้ผู้ใช้กรอก) และ `toFriendActionFailure(error, actionName)`
- map error:

| `error.code` | `formError` |
| --- | --- |
| `FRIEND_REQUEST_ALREADY_EXISTS` | มีคำขอเป็นเพื่อนระหว่างคุณสองคนอยู่แล้ว |
| `ALREADY_FRIENDS` | คุณเป็นเพื่อนกันอยู่แล้ว |
| `FRIEND_REQUEST_NOT_FOUND` | คำขอนี้ถูกยกเลิกหรือตอบไปแล้ว |
| `FRIENDSHIP_NOT_FOUND` | คุณไม่ได้เป็นเพื่อนกันแล้ว |
| `USER_NOT_FOUND` | ไม่พบผู้ใช้นี้ |
| `UNAUTHORIZED` | `clearAccessToken()` แล้ว: เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่ |
| อื่นๆ (`VALIDATION_ERROR`, `CANNOT_FRIEND_SELF`, network) | ทำรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง (log แค่ status + code) |

### ชื่อที่แสดง: `src/features/profile/format.ts` (ใหม่)

- `profileName(user: { displayName: string | null })` → `displayName ?? "ผู้ใช้ Fakebuck"`
- ย้ายค่าคงที่ `FALLBACK_NAME` ออกจาก `features/profile/queries/profile.query.ts` มาไว้ที่นี่ แล้วให้ `toProfile` ใช้ `profileName()` ด้วย (ทำในขั้น 12) ชื่อในการ์ดเพื่อนกับหน้าโปรไฟล์จะได้ตรงกัน

### ปุ่มตามสถานะ: `src/features/friend/components/friendship-buttons.tsx`

- `"use client"` props `{ userId, name, status }` (`name` ใช้ในข้อความของ dialog)
- ปุ่มตามสถานะ (icon จาก lucide):
  - `NONE`: "เพิ่มเพื่อน" (`UserPlusIcon`, default)
  - `OUTGOING_REQUEST`: "ยกเลิกคำขอ" (`UserXIcon`, secondary)
  - `INCOMING_REQUEST`: "ยืนยัน" (default) + "ลบคำขอ" (secondary)
  - `FRIENDS`: "เพื่อน" (`UserCheckIcon`, secondary) เปิด `DropdownMenu` → "เลิกเป็นเพื่อน" → `AlertDialog` "เลิกเป็นเพื่อนกับ {name} ใช่ไหม" [ยกเลิก] [ยืนยัน]
- dialog เปิดด้วย state ของตัวเองและวางไว้นอก `DropdownMenuContent` (ถ้าวางไว้ในเมนู dialog จะปิดตามเมนู)
- `useTransition` ตัวเดียว ทุกปุ่ม `disabled` ระหว่างรอ และเก็บว่ากดปุ่มไหนอยู่ ปุ่มนั้นจึงแสดง `<Spinner data-icon="inline-start" />`
- ผล action: ไม่สำเร็จ → `toast.error(formError)` จากนั้นทั้งสองกรณี `startTransition(() => router.refresh())` ส่วน `catch` → `unstable_rethrow(error)` แล้ว `toast.error(CONNECTION_ERROR)` ไม่ต้อง refresh
- เซสชันหมดอายุ: action ลบ cookie แล้ว และ refresh ที่ทำทุกครั้งอยู่แล้วทำให้ proxy พาไป `/login` เอง

### ปุ่มบนโปรไฟล์: `src/features/friend/components/friendship-actions.tsx`

- Server Component `FriendshipActions({ userId, name })` โหลดสถานะด้วย `getFriendshipStatusFor` แล้ว render `FriendshipButtons`
- error: `redirectIfUnauthenticated` แล้ว `throw` (ตาม conventions อยู่ใน query แล้ว)
- `ProfileHeader` วาง `<Suspense fallback={<FriendshipActionsSkeleton />}>` ไว้ในแถวชื่อ (`md:ml-auto`) เฉพาะเมื่อ `!isOwner` ส่ง `profile.id` (id ที่ API คืน) และ `profile.name` (มาจาก `profileName()` แล้ว)
- โหลดใน Suspense ของตัวเอง เพราะต้องรู้ `isOwner` ก่อน (รู้หลังได้ profile และ current user) ถ้ารวมไว้ใน `Promise.all` เดิมจะทำให้ทั้งหน้ารอเพิ่มอีกรอบ
- `ProfileSkeleton` ไม่ต้องแก้ เพราะไม่รู้ว่าเป็นเจ้าของหรือไม่ จอแคบปุ่มอยู่ใต้ชื่อ หน้าจึงขยับลงเล็กน้อยตอนปุ่มโหลดเสร็จ (ยอมรับได้)

### หน้า `/friends`

| ไฟล์ | หน้าที่ |
| --- | --- |
| `app/(main)/friends/layout.tsx` | เมนูซ้าย + พื้นที่เนื้อหา (`md:grid-cols-[280px_1fr]`) |
| `app/(main)/friends/page.tsx` | คำขอเป็นเพื่อน (incoming) metadata "คำขอเป็นเพื่อน \| Fakebuck" |
| `app/(main)/friends/sent/page.tsx` | คำขอที่ส่งไป (outgoing) |
| `app/(main)/friends/list/page.tsx` | เพื่อนทั้งหมด (`getFriendsOf(currentUser.id)`) |
| `features/friend/components/friends-nav.tsx` | `"use client"` ลิงก์ 3 หน้า active ตาม `usePathname()` อยู่ใน Suspense + fallback ไม่มีตัว active (แบบ `HeaderNav`) |
| `features/friend/components/incoming-requests-view.tsx` ฯลฯ | Server Component โหลดรายการผ่าน query (error จัดการใน query แล้ว) render หัวข้อพร้อมจำนวน + grid หรือข้อความว่าง |
| `features/friend/components/friend-card.tsx` | การ์ด: รูปสี่เหลี่ยม (`UserPhoto`) + ชื่อลิงก์ไป `/profile/{id}` + `FriendshipButtons` เต็มความกว้าง |
| `features/friend/components/user-photo.tsx` | รูปสี่เหลี่ยมจัตุรัส `next/image` แบบ `fill` + `sizes` (optimize ผ่าน `images.remotePatterns` แบบเดียวกับ `AvatarPhoto`) ถ้าไม่มีรูปแสดง `UserIcon` บนพื้น `bg-muted` |
| `features/friend/components/friend-grid-skeleton.tsx` | fallback ของแต่ละหน้า (`Skeleton` ของ shadcn ต้องติดตั้งในขั้น 14 ถามก่อน) |

- grid: `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2`
- ข้อความว่าง: "ยังไม่มีคำขอเป็นเพื่อน" / "ยังไม่มีคำขอที่ส่งไป" / "ยังไม่มีเพื่อน" (`text-muted-foreground`)
- ชื่อใช้ `profileName()` จาก `features/profile/format`
- `HeaderNav`: เพิ่ม `{ href: "/friends", label: "เพื่อน", icon: UsersIcon }` ซึ่งเงื่อนไข active เดิม (`pathname.startsWith(href)`) จับ `/friends/*` ได้อยู่แล้ว

### (ขั้น 15) การ์ด "เพื่อน" บนโปรไฟล์: `features/friend/components/profile-friends-card.tsx`

- Server Component `ProfileFriendsCard({ userId, isOwner })` โหลด `getFriendsOf(userId)` ใน Suspense ของตัวเอง
- `Card` หัวข้อ "เพื่อน" + "{n} คน" แล้ว grid 3 คอลัมน์ ไม่เกิน 9 คน (`UserPhoto` + ชื่อ ลิงก์ไปโปรไฟล์) ถ้าไม่มีเพื่อนแสดง "ยังไม่มีเพื่อน"
- เจ้าของเห็นลิงก์ "ดูเพื่อนทั้งหมด" → `/friends/list` (โปรไฟล์คนอื่นยังไม่มีหน้ารายการเต็ม)
- วางใต้ `ProfileIntro` ในคอลัมน์ซ้ายของ `ProfileView` และเพิ่ม skeleton การ์ดใน `ProfileSkeleton`

### Conventions

อัปเดต `docs/conventions.md` ในขั้นที่มีแนวทางใหม่:

- action ที่ไม่มี field คืน `{ ok: false; formError }` ไม่มี `fieldErrors`
- refresh หลัง action ที่ล้มเหลวเพราะสถานะเปลี่ยน
- เปิด `AlertDialog` จาก `DropdownMenuItem` ด้วย state ที่อยู่นอกเมนู
- โครงสร้างโฟลเดอร์ (`friends/` route, `features/friend/`)

## ลำดับการ implement

ทำทีละขั้น: ทำเฉพาะขั้นนั้น → ตรวจ (`pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`) → ผู้ใช้ทดสอบ → commit → push เมื่อสั่ง

- [x] **12. types + api functions + queries + schema + 5 actions + `profileName()`** (2026-12-03) ยังไม่มี UI ตรวจแล้ว: tsc, lint, build ผ่าน
  - `friend-action-result.ts` มี `runFriendAction(input, actionName, call)` ที่ทุก action ใช้ (ตรวจ schema → เรียก API → `toFriendActionFailure`) แต่ละไฟล์ action จึงเหลือบรรทัดเดียว
  - `friend.query.ts` ใช้ helper `withSession()` (= `cache()` + `redirectIfUnauthenticated` + throw) ห่อ api 4 ตัว
  - action จะถูกเรียกจริงครั้งแรกในขั้น 13 (ยังไม่มีที่ไหน import)
- [x] **13. ปุ่มเพื่อนบนโปรไฟล์** (2026-12-03) รอผู้ใช้ทดสอบในเบราว์เซอร์ ตรวจแล้ว: tsc, lint, build ผ่าน, เปิดหน้าโปรไฟล์ด้วย cookie ของบัญชีทดสอบได้ปุ่มถูกทั้ง 4 สถานะ และโปรไฟล์ตัวเองไม่มีปุ่ม (การกดปุ่มจริงยังไม่ได้ทดสอบ ต้องใช้เบราว์เซอร์)
  - `DropdownMenu modal={false}` กัน bug ที่ menu แบบ modal เปิด dialog แล้วหน้าค้างกดอะไรไม่ได้หลังปิด
  - skeleton ของปุ่มใช้ `animate-pulse` แบบ `ProfileSkeleton` (shadcn `skeleton` ติดตั้งในขั้น 14)
  `pnpm dlx shadcn@latest add alert-dialog` (ถามก่อน, ตอบ no ถ้าถามทับไฟล์) + `FriendshipButtons` + `FriendshipActions` + วางใน `ProfileHeader`
  - ทดสอบในเบราว์เซอร์ด้วย 2 บัญชี: ครบทั้ง 4 สถานะ, เลิกเป็นเพื่อนต้องผ่าน dialog, เปิดสองแท็บแล้วยกเลิกจากอีกแท็บ → กดในแท็บเก่าได้ toast และปุ่มเปลี่ยนตามจริง, โปรไฟล์ตัวเองไม่มีปุ่ม
- [x] **14. หน้า `/friends` + แท็บ "เพื่อน" ใน header** (2026-12-03) ทดสอบในเบราว์เซอร์แล้ว (Playwright, บัญชี friend-a/b/c): แท็บ header และเมนูซ้าย active ถูกหน้า, คำขอเรียงใหม่สุดก่อน, ยืนยัน/ลบคำขอ/ยกเลิกคำขอ/เลิกเป็นเพื่อน (dialog) จากการ์ดแล้วการ์ดหายและจำนวนเปลี่ยน, ข้อความว่าง, ชื่อลิงก์ไปโปรไฟล์, มือถือเมนูเป็นแถวด้านบน, ไม่มี console error
  - เพิ่มจากแผน: `friend-grid.tsx` (หัวข้อ + จำนวน + grid หรือข้อความว่าง ใช้ร่วม 3 หน้า), view ชื่อ `incoming-requests-view.tsx`, `outgoing-requests-view.tsx`, `friend-list-view.tsx`
  - แก้บั๊กที่เจอในเบราว์เซอร์: ปุ่มในการ์ดถูกบีบเตี้ย เพราะ `flex-1` (basis 0) ในแนวตั้ง เปลี่ยนเป็น `grow`
  - อัปเดต `docs/conventions.md` (หัวข้อ "Action ของปุ่ม (ไม่มีฟอร์ม)")
  `pnpm dlx shadcn@latest add skeleton` (ถามก่อน) + layout + เมนูซ้าย + 3 หน้า + การ์ด + skeleton
  - ทดสอบ: แต่ละหน้าเห็นรายการถูกทิศ เรียงใหม่สุดก่อน, กดปุ่มในการ์ดแล้วการ์ดหายหรือเปลี่ยน, เมนูและแท็บ header active ถูกหน้า, จอแคบเมนูอยู่ด้านบน
- [x] **15. การ์ด "เพื่อน" บนโปรไฟล์** (2026-12-03) `profile-friends-card.tsx` (การ์ด + skeleton) วางใต้ `ProfileIntro` ใน `<Suspense>` ของตัวเอง และใส่ skeleton ใน `ProfileSkeleton` ทดสอบในเบราว์เซอร์แล้ว (Playwright): จำนวน "n คน", เรียงเพื่อนใหม่สุดก่อน, รูปผ่าน `next/image`, ลิงก์ "ดูเพื่อนทั้งหมด" เฉพาะเจ้าของและไป `/friends/list`, กดเพื่อนแล้วไปโปรไฟล์, ไม่มีเพื่อน → "ยังไม่มีเพื่อน", เลิกเป็นเพื่อนจากปุ่มบนโปรไฟล์แล้วจำนวนลดลง, มือถือการ์ดอยู่ใต้แนะนำตัว
  - ไม่ได้ทดสอบกรณีเกิน 9 คน (ต้องสร้างบัญชีทดสอบเพิ่ม 7 บัญชี) โค้ดตัดด้วย `slice(0, 9)`
  - hydration warning `caret-color` ที่เห็นในบางรอบมาจาก Playwright ใส่ style ให้ `<input>` ตอนถ่าย screenshot ระหว่าง hydrate ไม่ใช่โค้ดของเรา
  - ทดสอบ: โปรไฟล์ตัวเองและคนอื่นเห็นเพื่อนชุดเดียวกับ API, ไม่เกิน 9 คน, ลิงก์ "ดูเพื่อนทั้งหมด" เฉพาะเจ้าของ

(เลขขั้นต่อจากฝั่ง API ซึ่งเป็นขั้น 1–11)

## การทดสอบ

- `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build` ผ่านทุกขั้น
- ในเบราว์เซอร์ใช้ 2 บัญชี (A, B) คนละ browser profile (มีบัญชีทดสอบ `friend-a@example.com`, `friend-b@example.com`, `friend-c@example.com` รหัสผ่าน `Passw0rd!123`):
  1. A เปิดโปรไฟล์ B → เพิ่มเพื่อน → ปุ่มเป็น "ยกเลิกคำขอ"
  2. B เปิด `/friends` เห็น A → ยืนยัน → A อยู่ใน "เพื่อนทั้งหมด"
  3. A เปิดโปรไฟล์ B ปุ่มเป็น "เพื่อน" → เลิกเป็นเพื่อน → dialog → ยืนยัน → ปุ่มเป็น "เพิ่มเพื่อน"
  4. A ส่งใหม่ → B "ลบคำขอ" จากโปรไฟล์ A → ทั้งคู่กลับเป็น "เพิ่มเพื่อน"
  5. cookie เสีย (แก้ค่าใน devtools) แล้วกดปุ่ม → ไป `/login`

## ปรับจากต้นฉบับให้ตรงกับ repo นี้

แผนนี้ใช้แบบจากไฟล์ `friends.md` ที่ได้มา แก้เฉพาะจุดที่อ้างถึงสิ่งที่ไม่ตรงกับ repo:

| ต้นฉบับ | ในแผนนี้ | เหตุผล |
| --- | --- | --- |
| `UNAUTHENTICATED` | `UNAUTHORIZED` | API ของเราตอบ 401 ด้วย code นี้ |
| `profileName()` จาก `features/profile/format` (มีอยู่แล้ว) | สร้างใหม่ในขั้น 12 แล้วย้าย `FALLBACK_NAME` มา | ยังไม่มีไฟล์นี้ |
| Server Component เรียก api ตรงแล้ว "จัดการ error แบบ `ProfileView`" | ผ่าน `queries/friend.query.ts` | conventions ของเรา (error จัดการใน query) |
| `UserPhoto` ใช้ `next/image` `unoptimized` แบบรูปหน้าปก | `next/image` แบบ optimize (`remotePatterns`) | รูปหน้าปกเป็น CSS background และ `AvatarPhoto` optimize อยู่แล้ว |
| `Skeleton` | ติดตั้ง shadcn `skeleton` ในขั้น 14 | ยังไม่ได้ติดตั้ง |
| `pnpm format` | ตัดออก | web ไม่มี script `format` |
| `isActive` ของ `HeaderNav` | เงื่อนไข `startsWith` ใน `NavLinks` | ชื่อในโค้ดจริง |
