# 06 — API & Integration

> **حقيقة محورية:** لا يوجد Postman / Swagger / OpenAPI / توثيق API في أي مصدر متاح [M]. كل ما يلي مرصود من تحليل الـ bundle في محادثات سابقة وموثّق في `S4` — **[P]** وليس مُتحقَّقًا في هذه الجلسة. لا تفترض schemas.

## 1) Base URLs
| الاسم | القيمة | المصدر |
|---|---|---|
| API base | `https://twenty.namiprotoflio.com/api` | [P S4] |
| Web app (staging) | `https://designforge-ui.com/DRS/ar/login` | [P S4] |
| Admin | `https://twenty.namiprotoflio.com/ar/dashboard` | [P S4] |

الويب والأدمن يستخدمان **نفس الـ backend** [P S4].

## 2) Endpoints المرصودة (مسار فقط)
| المسار | الغرض المُستنتج | الـ Method | Request / Response | التحقق |
|---|---|---|---|---|
| `/register` | إنشاء حساب | [M] | [M] | [P S4] مسار فقط |
| `/send-code` | إرسال OTP (واتساب/SMS) | [M] | [M] | [P S4] |
| `/confirm-code` | تأكيد OTP | [M] | [M] | [P S4] |
| `/update-type` | تحديد الدور (Role-Select) | [M] | [M] | [P S4] |
| `/{role}/approval-status` | حالة موافقة الأدمن لكل دور | [M] | [M] | [P S4] |
| `/course/*` | كورسات المدرب (trainer) | [M] | [M] | [P S4] |

> الغرض مستنتج من اسم المسار. لا تعتمد عليه قبل فحص Network فعلي (`read_network_requests` / DevTools).

## 3) صفحات الأدمن (UI، مرتبطة بالـ API)
| الصفحة | المحتوى |
|---|---|
| `/ar/teachers/pending` | طلبات المعلمين |
| `/ar/assistants/pending` | طلبات المساعدين |
| `/ar/courses/pending` | طلبات المدربين/الكورسات (المسار مسمّى courses رغم أنه للمدرب) ⚠️ تأكيد وقت التشغيل |
| `/ar/schools/pending` | طلبات المدارس |
| `/ar/students` · `/ar/parents` | قوائم فقط، بلا مراجعة |

## 4) Authentication
| البند | الحالة |
|---|---|
| مخطط المصادقة (Token / Cookie / JWT) | **[M]** |
| تخزين الجلسة | **[M]** |
| صلاحية الـ token / refresh | **[M]** |
| OTP | قناتان: `whatsapp` و`firebase` (SMS) — الأسماء من الكود [P S4/S5]؛ الطول/الصلاحية: تعارض (انظر `07`) |
| قفل المحاولات | 5 محاولات خاطئة → 15 دقيقة على مستوى رقم الموبايل [V S1 AU-10 — تناقض 4/5] |
| حسابات الاختبار | **[M]** |

## 5) التكاملات والاعتماديات
| التكامل | الحالة |
|---|---|
| Firebase (SMS OTP) | مذكور في الكود [P S4] — تفاصيل المشروع/الإعداد [M] |
| WhatsApp (OTP) | مذكور [P S4] — المزوّد [M] |
| بوابة دفع | **غير مصمَّمة** في الفيجما [V S6] — [M] |
| P2P في المحفظة | حدود/قواعد [M] |
| البث المباشر (Live) | المزوّد/التسجيل [M] |
| Push / إشعارات | [M] |
| تخزين الملفات / الرفع | حدود الحجم من S1 (مثلاً صور ≤2MB) فقط؛ الخدمة [M] |
| DRM / حماية الفيديو | [M] |

## 6) ما يجب فعله قبل أي أتمتة تعتمد على الـ API [M → اسأل المستخدم]
1. طلب Postman collection أو Swagger.
2. التقاط الـ requests الفعلية لمسار register→OTP→role→approval من المتصفح.
3. تحديد طريقة الحصول على OTP في الاختبار (مصدر الكود في staging؟ رقم ثابت؟ bypass؟) — **غير معروف [M]** (راجع قرارات S4).
4. بيانات حساب الأدمن لقبول/رفض الطلبات.

## 7) Undocumented (ملخص)
Request/response bodies · أكواد الأخطاء · Headers · Rate limits · الإصدار · بيئة dev/prod · الـ webhooks · الـ pagination.
