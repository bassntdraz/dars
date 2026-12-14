# Books — Web build inspection (2026-11-17)

Read-only inspection of the staging web build with the three provided test accounts. Nothing was submitted, bought, approved or deleted. Credentials are kept only in the local `.env` (never in docs, logs or source).

## Accounts verified

| Role | App area | Verified |
|---|---|---|
| Teacher (name "ali") | `/ar/teacher` | Approved; teaches **مادة الرياضيات** (material 115) and **الكيمياء**; the Mathematics page has grades الصف الأول / الثاني / الثالث |
| Student | `/ar/student` | Type: school student; grade **الصف الثالث** (classroom 3); wallet 800 (balance at inspection); id 944 |
| Guardian | `/ar/parent` | Has **two** linked children, ids 943 and 944. **The provided student is the second child (944).** The guardian's home opens with child **943** selected, so tests must select child 944 explicitly. |

Naming note: the app calls the grade "الصف الثالث" (the documents say "الثالث الثانوي").

## Real screens and routes

### Teacher
- Navigation buttons: الرئيسية · **الدروس** · المواعيد · الإحصائيات · المساعدون · البثوث العامة · معلمو الشهر · التحديات · لوحة الأوائل · الإعدادات.
- `/ar/teacher/lessons` → subject (مادة الرياضيات, الكيمياء) → grade card (الصف الثالث) → `/ar/teacher/lessons/3/lectures?subject=115&academicYearId=6&classroomName=…&materialName=…&termId=11` with tabs **المحاضرات | الكتب | الامتحانات الشاملة**.
- Books tab: `/ar/teacher/lessons/3/books?subject=115&academicYearId=6&…&termId=11`. Button **إضافة كتاب**; empty state "لا توجد كتب بعد. انشر أول كتاب لهذا الصف." API: `GET teacher/books?classroom_id=3&material_id=115&academic_year_id=6`.
- Add dialog **"نشر كتاب"** (URL adds `&createBook=true`): عنوان الكتاب (`#book-title`), وصف مختصر (`#book-description`), **الترم** (select: الفصل الدراسي الأول / الثاني), سعر الكتاب (`#book-price`, number, placeholder 0.00, "ج.م"), غلاف الكتاب (`#book-cover`, accepts .jpeg .jpg .png .webp), ملفات PDF للكتاب (`#book-pdfs`, PDF, one or more), **من يمكنه شراء هذا الكتاب؟** (buttons **جميع الطلاب** / **المشتركون فقط**), buttons **نشر** and **إغلاق**.
- Differences from the documents: the dialog **has** the purchase-access control and a **term** field; it has **no** printed-copy option.

### Student
- Navigation: الرئيسية · المعلمين · **المتجر** · معلمو الشهر · التحديات · لوحة الأوائل · الإرشاد المهني · الكورسات · اشتراكاتي · **حقيبتي** · الإعدادات.
- Store `/ar/student/store`: tabs **الكل | كتب المنصة | كتب المدرس**, subject filter (المادة), sort (ترتيب: وصل حديثًا), search "ابحث باسم المادة أو الكتاب أو المؤلف", cards with **تفاصيل**; details `/ar/student/store/<id>`. API `GET user/books?source=all&order_by=latest&pagination=on&limit_per_page=12&page=1`.
- Bag: `/ar/student/my-bag` with **الامتحانات السابقة**, **الشهادات**, **كتبي**; My Books `/ar/student/my-bag/books` (tabs الكل / كتب المنصة / كتب المواد; empty: "لا توجد كتب بعد"). API `GET user/my-books`.

### Guardian
- Navigation: الرئيسية · الأبناء · المعلمين · الإحصائيات · الإرشاد المهني · الكورسات · **المتجر** · اشتراكاتي · الشهادات · الإعدادات.
- Store `/ar/parent/store` with a **child chip** (button showing the selected child's name); details `/ar/parent/store/<id>?student_id=<child>`. API `GET parent/books?student_id=<child>&source=all&order_by=latest&…`.

## Data present at inspection
- The teacher's Mathematics / Third-grade books list was empty.
- The store already lists 5 books (3 teacher books by another teacher account named "ali" in Chemistry, 2 platform books). One teacher book has a description that is leftover text from earlier work; it is not part of these tests.
- The student's "كتبي" was empty.
